import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, CChip, Chime, Eq, F, GRN, Mk, NEUTRAL, PLACES, PX4, PY, PlaceChart, Rw, SLATE, Say, TICK, Tag, VIO, cue, pulse, tA, tD, tN, tS } from './parts';

const fall = (f: number, a: number) => 1 - ease(f, a, 10);

// ---------- shared: question card + choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; children: React.ReactNode }> = ({ x = 1000, y = 140, w = 850, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: 46, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

type ChipSt = { label: string; start: number; right?: number; dim?: number };
const Chips: React.FC<{ x: number; y: number; items: ChipSt[]; out?: number; size?: number; gap?: number; tags?: Record<number, { text: string; start: number; dy: number; color?: string }> }> = ({ x, y, items, out, size = 48, gap = 22, tags }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: fo }}>
      {items.map((c, i) => {
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * pulse(f, c.right ?? 99999, (c.right ?? 99999) + 24)})` }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tags?.[i] && (
              <div style={{ position: 'absolute', left: -10, top: 74 + tags[i].dy, width: 'max-content', fontSize: 40, fontWeight: 800, color: tags[i].color ?? C.muted, whiteSpace: 'nowrap', opacity: ease(f, tags[i].start, 8) }}>{tags[i].text}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** One wrong-choice row: the grey (or green) choice chip, then why it is tempting. */
const WR: React.FC<{ y: number; l: string; n: string; text: string; start: number; right?: boolean; x?: number }> = ({ y, l, n, text, start, right, x = 1000 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ width: 170, textAlign: 'center', background: right ? C.green : '#d9dce4', color: right ? '#fff' : '#8a91a0', borderRadius: 18, padding: '8px 0', fontSize: 50, fontWeight: 800 }}>
        <span style={{ opacity: 0.7, fontSize: 34, marginRight: 10 }}>{l}</span>
        {n}
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, color: right ? C.green : C.ink }}>{text}</div>
    </div>
  );
};

const choiceStarts = (scene: Scene, i: number, words: string[]) => words.map((w) => cue(scene, i, w));

// =====================================================================================
// Example 1
// =====================================================================================
const E1X = [225, 375, 525, 675, 825];
const E1Y = 330;
const E1D = ['9', '2', '6', '3', '1'];
const E1CELL = { w: 130, h: 150, dsize: 100 };

export const Ex1: SceneComponent = ({ scene }) => {
  const t = (p: string) => cue(scene, 0, p);
  return (
    <>
      <Say x={150} y={125} w={1500} size={54} start={0}>
        Which of <span style={{ color: VIO }}>3</span>, <span style={{ color: VIO }}>9</span> and <span style={{ color: VIO }}>11</span> divide <span style={{ color: BLU }}>92,631</span>?
      </Say>
      <PlaceChart cx={E1X} cy={E1Y} {...E1CELL} labels={[]} cellAt={0} digits={E1D} dAt={E1D.map((_, i) => t('ninety-two') + i * 6)} />
      {[['3 ?', 300], ['9 ?', 520], ['11 ?', 760]].map(([l, cx], i) => (
        <CChip key={l as string} cx={cx as number} cy={620} start={t('three, nine') + i * 6} size={72} w={140}>
          {l as string}
        </CChip>
      ))}
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const okAt = [t(1, 'so three'), t(1, 'and nine'), t(3, 'so eleven')];
  const signAt = [t(2, 'start at the ones'), t(2, 'minus three'), t(2, 'plus six'), t(2, 'minus two'), t(2, 'plus nine')];
  const signs = ['+', '−', '+', '−', '+']; // left to right: 9 2 6 3 1 -> plus at 9, 6, 1
  // cell i (left to right) gets sign signs[i]; the chips appear right to left
  const sAt = [signAt[4], signAt[3], signAt[2], signAt[1], signAt[0]];
  const ul = [undefined, sAt[1], undefined, sAt[3], undefined];
  const chip = (cx: number, label: string, k: number, ok: boolean) => {
    const a = okAt[k];
    const done = f >= a;
    return (
      <CChip key={label} cx={cx} cy={620} start={0} size={72} w={140} bg={done ? (ok ? C.green : '#b8bdc9') : VIO}>
        {label} {done ? (ok ? '✓' : '✗') : '?'}
      </CChip>
    );
  };
  return (
    <>
      <Say x={150} y={125} w={1500} size={54} start={-20}>
        Which of <span style={{ color: VIO }}>3</span>, <span style={{ color: VIO }}>9</span> and <span style={{ color: VIO }}>11</span> divide <span style={{ color: BLU }}>92,631</span>?
      </Say>
      <PlaceChart cx={E1X} cy={E1Y} {...E1CELL} labels={[]} cellAt={-99} digits={E1D} dAt={E1D.map(() => -99)} ul={ul} />
      {signs.map((s, i) => (
        <CChip key={i} cx={E1X[i]} cy={455} start={sAt[i]} bg={s === '+' ? GRN : AMB} size={52} w={80}>
          {s}
        </CChip>
      ))}
      {chip(300, '3', 0, true)}
      {chip(520, '9', 1, false)}
      {chip(760, '11', 2, true)}
      <Chime at={okAt[2]} />
      <Rw y={200} size={60} toks={[
        { tex: '9 + 2 + 6 + 3 + 1 =', at: t(0, 'nine plus two') },
        { tex: tS('21'), at: t(0, 'twenty-one') },
      ]} x={950} />
      <Rw y={300} x={950} size={56} toks={[{ tex: `21 = ${tD('3')} \\times 7`, at: t(1, 'three divides') }]} />
      <Rw y={390} x={950} size={56} toks={[{ tex: `21 = ${tD('9')} \\times 2 + 3`, at: t(1, "but nine") }]} />
      <Rw y={500} x={950} size={56} toks={[
        { tex: '1', at: t(2, 'one minus three') },
        { tex: '-', at: t(2, 'one minus three') + 2 },
        { tex: '3', at: t(2, 'one minus three') + 8, ul: AMB },
        { tex: '+', at: t(2, 'plus six') },
        { tex: '6', at: t(2, 'plus six') + 4 },
        { tex: '-', at: t(2, 'minus two') },
        { tex: '2', at: t(2, 'minus two') + 6, ul: AMB },
        { tex: '+', at: t(2, 'plus nine') },
        { tex: '9 =', at: t(2, 'plus nine') + 4 },
        { tex: tS('11'), at: t(2, 'is eleven') },
      ]} />
      <Rw y={630} x={950} size={60} toks={[{ tex: `${tN('92631')} = ${tD('33')} \\times 2807`, at: t(3, "it's thirty-three") }]} />
    </>
  );
};

// =====================================================================================
// Example 2
// =====================================================================================
const CH2 = ['2', '4', '6', '8', '12'];

const Tiles: React.FC<{ cx: number[]; cy: number; size: number; start: number[] }> = ({ cx, cy, size, start }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {cx.map((x, i) => {
        const p = ease(f, start[i], 10);
        return (
          <g key={i} opacity={p}>
            <rect x={x - size / 2} y={cy - size / 2 + (1 - p) * 20} width={size} height={size} rx={size * 0.18} fill={C.violetSoft} stroke={BLU} strokeWidth={5} />
            <text x={x} y={cy + size * 0.3 + (1 - p) * 20} fontSize={size * 0.7} fontWeight={900} fill={BLU} textAnchor="middle">
              {i + 1}
            </text>
          </g>
        );
      })}
    </Stage>
  );
};

const Q2 = 'How many four-digit numbers use each of the digits 1, 2, 3, 4 once, and are divisible by 11?';

export const Ex2: SceneComponent = ({ scene }) => {
  const s = choiceStarts(scene, 2, ['two,', 'four,', 'six,', 'eight,', 'twelve']);
  return (
    <>
      <QCard start={cue(scene, 1, 'how many')}>
        How many four-digit numbers use each of the digits <b style={{ color: BLU }}>1, 2, 3, 4</b> once, and are divisible by <b style={{ color: VIO }}>11</b>?
      </QCard>
      <PlaceChart cellAt={0} labAt={4} />
      <Tiles cx={[330, 460, 590, 720].map((x) => x)} cy={680} size={110} start={[cue(scene, 1, 'one,'), cue(scene, 1, 'two,'), cue(scene, 1, 'three'), cue(scene, 1, 'four ')]} />
      <Chips x={1000} y={560} items={CH2.map((l, i) => ({ label: l, start: s[i] }))} />
    </>
  );
};

const TryLayout: React.FC<{ scene: Scene; card: React.ReactNode; fig: React.ReactNode; chips: string[]; chipSize?: number; chipX?: number; chipY?: number }> = ({ scene, card, fig, chips, chipSize = 48, chipX = 1000, chipY = 700 }) => (
  <>
    <Countdown scene={scene} seconds={5} x={480} y={560} tick={TICK} />
    <QCard>{card}</QCard>
    {fig}
    <Chips x={chipX} y={chipY} items={chips.map((l) => ({ label: l, start: -20 }))} size={chipSize} gap={chips[0].length > 1 ? 10 : 22} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <TryLayout
    scene={scene}
    card={<>How many four-digit numbers use each of the digits <b style={{ color: BLU }}>1, 2, 3, 4</b> once, and are divisible by <b style={{ color: VIO }}>11</b>?</>}
    fig={<PlaceChart cx={[1120, 1270, 1420, 1570]} cy={510} w={120} h={140} dsize={70} cellAt={-99} labAt={-99} labSize={34} />}
    chips={CH2}
  />
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const o2 = at(scene, 3, 0.0);
  const o3 = at(scene, 4, 0.0);
  const o4 = at(scene, 5, 0.0);
  const o5 = at(scene, 7, 0.0);
  const o6 = at(scene, 8, 0.0);
  const o7 = at(scene, 10, 0.0);
  // L1: signs under the slots, right to left
  const sg = (i: number, plus: boolean, s: number) => (
    <CChip key={i} cx={PX4[i]} cy={545} start={s} bg={plus ? GRN : AMB} size={64} w={90}>
      {plus ? '+' : '−'}
    </CChip>
  );
  // number line −4..4
  const NX = (v: number) => 520 + v * 75;
  const NY = 740;
  const nl = F(f, t(3, 'minus four to four') - 40, 12) * fall(f, o3);
  const zero = F(f, t(3, 'is zero'), 8);
  // tree
  const treeAt = [t(5, 'choose which'), t(5, 'order that'), t(6, 'order the other')];
  const tx = [1060, 1310, 1560, 1800];
  const ty0 = [470];
  const ty1 = [330, 610];
  const ty2 = [250, 400, 550, 700];
  const ty3 = [210, 290, 360, 440, 510, 590, 660, 740];
  const gridAt = t(7, 'eight numbers');
  const treeO = fall(f, gridAt + 10) * F(f, treeAt[0], 10) * fall(f, o6 + 400);
  const nums = ['1243', '1342', '2134', '2431', '3124', '3421', '4213', '4312'];
  const place = (x: number, y: number, k: number, lbl: string, c = VIO) => (
    <Tag key={lbl} x={x} y={y} start={treeAt[k]} color={c} size={38}>
      {lbl}
    </Tag>
  );
  void ty0; void ty3;
  const leafY = ty3;
  return (
    <>
      <PlaceChart cellAt={-99} labAt={-99} />
      {sg(3, true, t(0, 'the ones'))}
      {sg(1, true, t(0, 'and hundreds') - 0)}
      {sg(2, false, t(1, 'the tens'))}
      {sg(0, false, t(1, 'and thousands'))}
      {/* L2 */}
      <Rw x={1000} y={190} size={60} out={o2} toks={[{ tex: '1 + 2 + 3 + 4 =', at: t(2, 'all four') }, { tex: tS('10'), at: t(2, 'add to ten') }]} />
      <CChip cx={1330} cy={330} start={t(2, 'any two')} bg={BLU} size={50} out={o2}>
        any two: 3 … 7
      </CChip>
      <Rw x={1000} y={400} size={50} out={o2} toks={[{ tex: '1 + 2 = 3', at: t(2, 'between three') }]} />
      <Rw x={1000} y={490} size={50} out={o2} toks={[{ tex: '3 + 4 = 7', at: t(2, 'seven,') }]} />
      {/* L3 */}
      <Rw x={1000} y={190} size={50} out={o3} toks={[{ tex: `\\text{alt. sum} = (\\text{+ pair}) - (\\text{− pair})`, at: t(3, 'so the alternating') }]} />
      <Rw x={1000} y={300} size={56} out={o3} toks={[
        { tex: '3 - 7 = -4', at: t(3, 'three minus seven') },
        { tex: '\\dots', at: t(3, 'and seven minus') },
        { tex: '7 - 3 = 4', at: t(3, 'and seven minus') + 4 },
      ]} />
      <Stage>
        <g opacity={nl}>
          <line x1={NX(-4) - 30} x2={NX(4) + 30} y1={NY} y2={NY} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
            <g key={v}>
              <line x1={NX(v)} x2={NX(v)} y1={NY - 14} y2={NY + 14} stroke={C.ink} strokeWidth={4} />
              <text x={NX(v)} y={NY + 62} fontSize={46} fontWeight={800} fill={v === 0 && zero > 0 ? C.green : C.muted} textAnchor="middle">
                {v}
              </text>
            </g>
          ))}
          <circle cx={NX(0)} cy={NY} r={10 + 14 * zero} fill={C.green} opacity={zero} />
        </g>
      </Stage>
      {/* L4 */}
      <Rw x={1000} y={190} size={60} out={o4} toks={[{ tex: '10 = 5 + 5', at: t(4, 'both add') }]} />
      {[['1', '4', 1050], ['2', '3', 1420]].map(([a, b, x], i) => {
        const s = i === 0 ? t(4, 'one and four') : t(4, 'two and three');
        const o = F(f, s, 10) * fall(f, o4);
        return (
          <div key={a} style={{ position: 'absolute', left: x as number, top: 320, width: 330, height: 140, borderRadius: 30, background: C.card, border: `5px solid ${BLU}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: BLU, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
            {a as string}, {b as string}
          </div>
        );
      })}
      <Say x={1000} y={500} w={800} size={48} color={C.muted} start={t(4, 'one and four')} out={o4}>
        plus pair, minus pair
      </Say>
      {/* L5: the 2 x 2 x 2 tree */}
      <div style={{ opacity: treeO }}>
        {place(1000, 135, 0, 'which pair gets +')}
        {place(1380, 135, 1, 'order +')}
        {place(1590, 135, 2, 'order −')}
        <Stage>
          <g stroke={SLATE} strokeWidth={4} fill="none">
            {ty1.map((y, k) => (
              <line key={`a${k}`} x1={tx[0]} y1={470} x2={tx[1]} y2={y} opacity={F(f, treeAt[0] + 4, 10)} />
            ))}
            {ty2.map((y, k) => (
              <line key={`b${k}`} x1={tx[1]} y1={ty1[k >> 1]} x2={tx[2]} y2={y} opacity={F(f, treeAt[1] + 4, 10)} />
            ))}
            {leafY.map((y, k) => (
              <line key={`c${k}`} x1={tx[2]} y1={ty2[k >> 1]} x2={tx[3]} y2={y} opacity={F(f, treeAt[2] + 4, 10)} />
            ))}
          </g>
          <circle cx={tx[0]} cy={470} r={20} fill={VIO} />
          {ty1.map((y, k) => <circle key={k} cx={tx[1]} cy={y} r={20} fill={VIO} opacity={F(f, treeAt[0] + 4, 10)} />)}
          {ty2.map((y, k) => <circle key={k} cx={tx[2]} cy={y} r={20} fill={BLU} opacity={F(f, treeAt[1] + 4, 10)} />)}
          {leafY.map((y, k) => <circle key={k} cx={tx[3]} cy={y} r={20} fill={GRN} opacity={F(f, treeAt[2] + 4 + k * 2, 10)} />)}
        </Stage>
      </div>
      {/* L6: the answer */}
      <Rw x={150} y={640} size={80} toks={[{ tex: '2 \\times 2 \\times 2 =', at: t(7, 'two times two') }]} />
      <CChip cx={745} cy={690} start={gridAt} bg={C.green} size={96} w={120}>
        8
      </CChip>
      <Chime at={at(scene, 7, 0.96)} />
      <Confetti x={745} y={690} start={gridAt + 4} seed={5} />
      <div style={{ opacity: F(f, gridAt + 12, 10) * fall(f, o6) }}>
        {nums.map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 1010 + (i % 4) * 210, top: 250 + (i >> 2) * 100, fontSize: 60, fontWeight: 900, color: n === '1243' ? C.green : BLU, opacity: F(f, gridAt + 14 + i * 3, 8) }}>
            {n}
          </div>
        ))}
        <Rw x={1000} y={470} size={56} toks={[{ tex: `${tN('1243')} = ${tD('11')} \\times 113`, at: t(7, 'one of them') }]} />
        <Mk x={1560} y={480} ok start={t(7, 'eleven times')} />
      </div>
      {/* wrong choices */}
      <WR y={190} l="D" n="8" text="2 × 2 × 2" start={o6} right />
      <WR y={300} l="B" n="4" text="1 × 2 × 2: never swapped" start={t(8, 'if you never')} />
      <WR y={410} l="A" n="2" text="2 × 1 × 1: no orders" start={t(9, 'forget the orders')} />
      <WR y={520} l="C" n="6" text="any 2 of 4, sums unchecked" start={t(10, 'six picks')} />
      <WR y={630} l="E" n="12" text="24 ÷ 2 orders" start={t(11, 'twelve is')} />
    </>
  );
};

// =====================================================================================
// Example 3
// =====================================================================================
const PCX = [200, 330, 460, 590, 720, 850];
const PCY = 400;
const DIG = ['2', '3', '5', '5', '3', '2'];
const LET = ['a', 'b', 'c', 'c', 'b', 'a'];

const Pal: React.FC<{ letters?: number; split?: number; tint?: number; o?: number; arcs?: number; dsize?: number; cy?: number }> = ({ letters = 0, split = 0, tint = 0, o = 1, arcs = 0, dsize = 96, cy = PCY }) => (
  <Stage>
    <g opacity={o}>
      {PCX.map((x0, i) => {
        const left = i < 3;
        const x = x0 + (left ? -22 : 22) * split;
        const col = left ? AMB : GRN;
        return (
          <g key={i}>
            <rect x={x - 55} y={cy - 80} width={110} height={160} rx={18} fill={tint > 0 ? (left ? 'rgba(245,159,10,0.12)' : 'rgba(12,194,129,0.12)') : C.card} stroke={tint > 0 ? col : C.line} strokeWidth={tint > 0 ? 6 : 4} />
            <text x={x} y={cy + dsize * 0.36} fontSize={dsize} fontWeight={900} fill={BLU} textAnchor="middle" opacity={1 - letters}>
              {DIG[i]}
            </text>
            <text x={x} y={cy + dsize * 0.36} fontSize={dsize} fontWeight={900} fill={BLU} textAnchor="middle" opacity={letters}>
              {LET[i]}
            </text>
          </g>
        );
      })}
      {[[0, 5, 150], [1, 4, 105], [2, 3, 60]].map(([a, b, h]) => (
        <path key={a} d={`M ${PCX[a]} ${cy - 90} Q ${(PCX[a] + PCX[b]) / 2} ${cy - 90 - 2 * h} ${PCX[b]} ${cy - 90}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" opacity={arcs} />
      ))}
    </g>
  </Stage>
);

const CH3 = ['90', '126', '128', '140', '150'];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const s = choiceStarts(scene, 1, ['ninety,', 'one hundred twenty-six', 'one hundred twenty-eight', 'one hundred forty,', 'one hundred fifty.']);
  return (
    <>
      <Pal arcs={F(f, cue(scene, 0, 'reads the same'), 14)} o={F(f, cue(scene, 0, 'a palindrome'), 12)} cy={420} />
      <QCard start={cue(scene, 1, 'how many')}>
        How many six-digit <b style={{ color: BLU }}>palindromes</b> are divisible by <b style={{ color: VIO }}>7</b>?
      </QCard>
      <Chips x={940} y={380} items={CH3.map((l, i) => ({ label: l, start: s[i] }))} size={48} gap={10} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <TryLayout
    scene={scene}
    card={<>How many six-digit <b style={{ color: BLU }}>palindromes</b> are divisible by <b style={{ color: VIO }}>7</b>?</>}
    fig={null}
    chips={CH3}
    chipSize={48}
    chipX={930}
    chipY={380}
  />
);

// Figure G: 9 x 10 grid, rows a = 1..9, columns c = 0..9
const GX0 = 160;
const GY0 = 250;
const GS = 56;

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const o1 = at(scene, 1, 0.0);
  const o4 = at(scene, 5, 0.0);
  const o5 = at(scene, 6, 0.0);
  const o7 = at(scene, 8, 0.0);
  const letters = F(f, t(0, 'write the palindrome'), 12);
  const split = F(f, t(1, 'use blocks'), 14);
  const tint = F(f, t(1, 'use blocks') + 10, 12);
  const pal = fall(f, o4);
  const rev = t(7, 'one hundred forty');
  const diag = F(f, t(6, 'nine ways'), 8);
  const p7a = F(f, t(6, 'one or two'), 8);
  const p7b = F(f, t(6, 'seven, eight or nine'), 8);
  const gridO = F(f, o5, 10);
  const gridOut = 1;
  const cell = (a: number, c: number) => {
    let fill = C.card;
    let stroke = C.line;
    let sw = 2;
    if (a === c && a >= 1 && diag > 0) { fill = `rgba(12,194,129,${0.55 * diag})`; stroke = GRN; sw = 3; }
    if ((a === 1 && c === 8) || (a === 2 && c === 9)) { if (p7a > 0) { fill = `rgba(60,131,246,${0.55 * p7a})`; stroke = BLU; sw = 3; } }
    if ((a === 7 && c === 0) || (a === 8 && c === 1) || (a === 9 && c === 2)) { if (p7b > 0) { fill = `rgba(60,131,246,${0.55 * p7b})`; stroke = BLU; sw = 3; } }
    return <rect key={`${a}-${c}`} x={GX0 + c * GS} y={GY0 + (a - 1) * GS} width={GS - 4} height={GS - 4} rx={6} fill={fill} stroke={stroke} strokeWidth={sw} />;
  };
  // number line −9..8
  const NX = (v: number) => 260 + (v + 9) * 80;
  const NY = 470;
  const nlO = F(f, o4, 10) * fall(f, o5);
  const dots: [number, number][] = [[-7, t(5, 'minus seven')], [0, t(5, 'zero')], [7, t(5, 'or seven')]];
  const gp = pulse(f, rev, rev + 40);
  return (
    <>
      <div style={{ opacity: pal }}>
        <Pal letters={letters} split={split} tint={tint} arcs={1 - F(f, t(0, 'seven? think') + 400, 6)} cy={400} />
        <CChip cx={PCX[0] - 22 * split} cy={520} start={t(0, "can't be zero")} bg={BLU} size={48} out={at(scene, 1, 0.0)}>
          a ≠ 0
        </CChip>
        <CChip cx={1330} cy={190} start={t(0, 'think')} size={56}>
          7 → 1001
        </CChip>
        <CChip cx={PCX[1] - 22} cy={560} start={t(2, 'the left block')} bg={AMB} size={52} out={o4}>
          abc −
        </CChip>
        <CChip cx={PCX[4] + 22} cy={560} start={t(2, 'the right block')} bg={GRN} size={52} out={o4}>
          cba +
        </CChip>
        <Rw x={1000} y={260} size={52} toks={[
          { tex: `${tN('N')} \\equiv`, at: t(2, 'the number acts') },
          { tex: `${tS('cba')} - ${tA('abc')}`, at: t(2, 'c b a') },
          { tex: `\\pmod{${tD('1001')}}`, at: t(2, 'mod one thousand one') },
        ]} />
        <Tag x={1000} y={350} start={t(2, 'and so mod')} color={VIO} size={40}>
          and mod 7
        </Tag>
        <Rw x={1000} y={450} size={46} toks={[
          { tex: `(100c + `, at: t(3, 'c b a minus') },
          { tex: '10b', at: t(3, 'c b a minus'), strike: t(3, "the b's") },
          { tex: '+ a) - (100a +', at: t(3, 'a b c') },
          { tex: '10b', at: t(3, 'a b c'), strike: t(3, "the b's") },
          { tex: '+ c)', at: t(3, 'a b c') + 4 },
        ]} />
        <Rw x={1000} y={540} size={52} toks={[{ tex: '= 99c - 99a', at: t(3, 'that leaves') }]} />
        <Rw x={1000} y={630} size={52} toks={[{ tex: `= 99 ${tS('(c - a)')}`, at: t(3, 'ninety-nine times') }]} />
        <Rw x={1000} y={730} size={52} toks={[{ tex: `${tD('7')} \\nmid 99 \\Rightarrow ${tD('7')} \\mid ${tS('(c - a)')}`, at: t(4, 'seven is prime') }]} />
      </div>
      {/* L5: number line */}
      <Stage>
        <g opacity={nlO}>
          <line x1={NX(-9) - 30} x2={NX(8) + 30} y1={NY} y2={NY} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {Array.from({ length: 18 }, (_, k) => k - 9).map((v) => (
            <line key={v} x1={NX(v)} x2={NX(v)} y1={NY - 14} y2={NY + 14} stroke={C.ink} strokeWidth={4} />
          ))}
          {dots.map(([v, s]) => (
            <g key={v} opacity={F(f, s, 8)}>
              <circle cx={NX(v)} cy={NY} r={22} fill={GRN} />
              <text x={NX(v)} y={NY + 90} fontSize={56} fontWeight={900} fill={GRN} textAnchor="middle">
                {v}
              </text>
            </g>
          ))}
          <text x={NX(-9)} y={NY - 40} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">−9</text>
          <text x={NX(8)} y={NY - 40} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle">8</text>
        </g>
      </Stage>
      <Say x={260} y={200} w={1300} size={52} color={GRN} start={t(5, 'c minus a')} out={o5}>
        c − a: from −9 to 8
      </Say>
      {/* L6: grid */}
      <div style={{ position: 'absolute', inset: 0, opacity: gridO * gridOut, transform: `scale(${1 + 0.04 * gp})`, transformOrigin: `${GX0 + 280}px ${GY0 + 250}px` }}>
        <Stage>
          {Array.from({ length: 9 }, (_, i) => i + 1).flatMap((a) => Array.from({ length: 10 }, (_, c) => cell(a, c)))}
          {Array.from({ length: 10 }, (_, c) => (
            <text key={c} x={GX0 + c * GS + GS / 2 - 2} y={GY0 - 14} fontSize={36} fontWeight={800} fill={C.muted} textAnchor="middle">
              {c}
            </text>
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <text key={i} x={GX0 - 16} y={GY0 + i * GS + GS / 2 + 10} fontSize={36} fontWeight={800} fill={C.muted} textAnchor="end">
              {i + 1}
            </text>
          ))}
          <text x={GX0 + 5 * GS} y={GY0 - 62} fontSize={48} fontWeight={900} fill={GRN} textAnchor="middle">c</text>
          <text x={GX0 - 76} y={GY0 + 4.5 * GS} fontSize={48} fontWeight={900} fill={BLU} textAnchor="middle">a</text>
        </Stage>
      </div>
      <div style={{ opacity: F(f, o5, 10) * fall(f, o7) }}>
        <Rw x={1000} y={200} size={52} toks={[{ tex: `${tS('c = a')}`, at: t(6, 'c equals') }, { tex: '\\to 9', at: t(6, 'nine ways') }]} />
        <Rw x={1000} y={290} size={52} toks={[{ tex: `c = a + 7`, at: t(6, 'c is a plus') }, { tex: '\\to a = 1, 2', at: t(6, 'one or two') }]} />
        <Rw x={1000} y={380} size={52} toks={[{ tex: `c = a - 7`, at: t(6, 'c is a minus') }, { tex: '\\to a = 7, 8, 9', at: t(6, 'seven, eight or nine') }]} />
        <Rw x={1000} y={490} size={60} toks={[
          { tex: `9 + 2 + 3 = ${tS('14')}`, at: t(7, 'nine plus two') },
        ]} />
        <CChip cx={1300} cy={620} start={t(7, 'b is free')} bg={VIO} size={46}>
          b: 0–9 → × 10
        </CChip>
        <Rw x={1000} y={670} size={64} toks={[{ tex: `${tS('14')} \\times 10 =`, at: t(7, 'fourteen times') }]} />
        <CChip cx={1560} cy={705} start={rev} bg={C.green} size={90} w={150}>
          140
        </CChip>
      </div>
      <Chime at={at(scene, 7, 0.96)} />
      <Confetti x={1560} y={705} start={rev + 4} seed={11} />
      {/* wrong choices */}
      <WR y={190} l="D" n="140" text="14 × 10" start={o7} right x={940} />
      <WR y={300} l="A" n="90" text="c = a only" start={t(8, 'ninety keeps')} x={940} />
      <WR y={410} l="B" n="126" text="14 × 9: forgot b = 0" start={t(8, 'one hundred twenty-six')} x={940} />
      <WR y={520} l="C" n="128" text="900 ÷ 7 ≈ 128, rounded" start={t(9, 'one hundred twenty-eight')} x={940} />
      <WR y={630} l="E" n="150" text="needs 15 pairs, not 14 ✗" start={t(9, 'one hundred fifty')} x={940} />
    </>
  );
};

void [NEUTRAL, PLACES, PY, pop, Eq, Mk];
