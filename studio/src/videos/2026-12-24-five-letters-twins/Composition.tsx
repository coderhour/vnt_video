import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';
import { AMB, CHIME, Card, Chime, ERR, Eq, GRN, MarkIcon, OK, Row, SLUG, Say, SlotRow, TICK, Tag, Tile, VALS, VIO, Vis } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const GREY = '#8a91a0';

// ---------- answer-choice row, centred; `hi` = index lit green at `hiStart` ----------
const ChRow: React.FC<{ x?: number; y: number; start: (i: number) => number; size?: number; centre?: boolean; pulse?: (i: number) => number; hi?: number; hiStart?: number }> = ({ x = 0, y, start, size = 56, centre = true, pulse, hi, hiStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: centre ? 1920 : undefined, display: 'flex', justifyContent: centre ? 'center' : 'flex-start', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const q = pulse ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 16)))) : 0;
        const lit = hi === i ? ease(f, hiStart, 10) : 0;
        return (
          <div key={v} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.12 * q + 0.1 * lit})`, background: lit > 0.5 ? 'rgba(33,196,93,0.18)' : C.card, outline: lit > 0.5 ? `5px solid ${OK}` : q > 0.05 ? `4px solid rgba(124,92,255,${q})` : undefined, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
            {lit > 0.5 && <span style={{ color: OK, marginLeft: 12 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const Prompt: React.FC = () => <>How many ways can the letters <span style={{ whiteSpace: 'nowrap' }}>A, A, B, B, C</span> be arranged in a row so that no two identical letters are next to each other?</>;

// ---------- glued pieces: a row of blocks, "AA" etc. stay glued ----------
const GAP = 4;
const pieceW = (p: string, s: number) => p.length * s + (p.length - 1) * GAP + (p.length > 1 ? 24 : 0);
const Pieces: React.FC<{ y: number; s?: number; items: string[]; start: number; stag?: number; o?: number }> = ({ y, s = 100, items, start, stag = 6, o = 1 }) => {
  const f = useCurrentFrame();
  const total = items.reduce((a, p) => a + pieceW(p, s), 0) + 28 * (items.length - 1);
  let x = 960 - total / 2;
  return (
    <>
      {items.map((p, i) => {
        const w = pieceW(p, s);
        const ap = ease(f, start + i * stag, 10) * o;
        const x0 = x;
        x += w + 28;
        const glued = p.length > 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x0, top: y + (1 - ap) * 16, width: w, height: s + 24, opacity: ap }}>
            {glued && <div style={{ position: 'absolute', inset: 0, borderRadius: 26, border: `5px dashed ${VIO}`, background: 'rgba(123,97,255,0.08)' }} />}
            {p.split('').map((ch, j) => <Tile key={j} x={(glued ? 12 : 0) + j * (s + GAP)} y={12} s={s} l={ch} />)}
          </div>
        );
      })}
    </>
  );
};

// ---------- two overlapping circles: "A's touch" / "B's touch" ----------
const Venn: React.FC<{ id: string; cx: number; cy: number; r: number; d: number; start: number; lens?: number; lensColor?: string; fill?: string; fs?: number; labA?: boolean; lensDash?: boolean }> = ({ id, cx, cy, r, d, start, lens = 0, lensColor = AMB, fill = 'rgba(123,97,255,0.10)', fs = 44, labA = true, lensDash }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const ax = cx - d / 2;
  const bx = cx + d / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs><clipPath id={id}><circle cx={bx} cy={cy} r={r} /></clipPath></defs>
        <circle cx={ax} cy={cy} r={r} fill={fill} stroke={GRN} strokeWidth={6} />
        <circle cx={bx} cy={cy} r={r} fill={fill} stroke={VIO} strokeWidth={6} />
        <circle cx={ax} cy={cy} r={r} clipPath={`url(#${id})`} fill={lens > 0 ? lensColor : 'rgba(255,255,255,0.9)'} fillOpacity={lens > 0 ? 0.55 * lens : 1} stroke={lensDash ? GREY : 'none'} strokeWidth={4} strokeDasharray="10 8" />
      </svg>
      {labA && (
        <>
          <Say x={ax - r + d / 2} y={cy - 28} center start={start} size={fs} color="#087a54">A&apos;s touch</Say>
          <Say x={bx + r - d / 2} y={cy - 28} center start={start} size={fs} color="#5238e0">B&apos;s touch</Say>
        </>
      )}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const bars = ease(f, Math.round(L * 0.55), 12);
  return (
    <Bg>
      <Row x={595} y={330} s={130} gap={20} l="AABBC" start={4} stag={5} bars={bars} />
      <Tag x={960} y={640} center start={Math.round(L * 0.7)} color={ERR} size={50}>matching letters can&apos;t touch</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      How many ways can the letters <Mark on={at(scene, 1, 0.45)}><span style={{ whiteSpace: 'nowrap' }}>A, A, B, B, C</span></Mark> be arranged in a row so that <Mark on={at(scene, 2, 0.5)}>no two identical letters are next to each other</Mark>?
    </Card>
    <Row x={653} y={400} s={110} gap={16} l="AABBC" start={at(scene, 1, 0.3)} stag={9} />
    <ChRow y={620} start={(i) => 15 + 5 * i} pulse={(i) => at(scene, 3, 0.3 + 0.12 * i)} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, T(1, 0.2), 22);
  const arc = Math.sin(Math.PI * sw) * 60;
  const ringOn = f < T(1, 0.62);
  const X0 = 780;
  const X1 = 940;
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>
        <Prompt />
      </Card>
      <Vis b={T(1, 0)}>
        <Row x={380} y={380} s={120} gap={16} l="AA" start={T(0, 0.2)} stag={6} bars={ease(f, T(0, 0.45), 12)} />
        <Row x={1000} y={380} s={120} gap={16} l="BB" start={T(0, 0.55)} stag={6} bars={ease(f, T(0, 0.8), 12)} />
        <Tag x={960} y={650} center start={T(0, 0.88)} color={ERR}>not allowed</Tag>
      </Vis>
      <Vis a={T(1, 0.02)}>
        <Tile x={X0 + (X1 - X0) * sw} y={400 - arc} s={130} l="A" ring={ringOn ? VIO : undefined} />
        <Tile x={X1 - (X1 - X0) * sw} y={400 + arc} s={130} l="A" ring={ringOn ? AMB : undefined} />
        <Say x={960} y={620} center start={T(1, 0.18)} end={T(1, 0.55)} size={48} color={GREY}>swap the two A&apos;s</Say>
        <Check x={700} y={640} start={T(1, 0.68)}>same row, so it counts once</Check>
      </Vis>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>
      <Prompt />
    </Card>
    <Row x={130} y={450} s={90} gap={12} l="AABBC" />
    <ChRow x={130} y={650} centre={false} size={50} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      How many ways can the letters A, A, B, B, C, D be arranged so that no two identical letters are next to each other?
    </Card>
    <Row x={130} y={560} s={90} gap={12} l="AABBCD" />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- six rows of A A B B, in two columns ----------
const COLA = ['AABB', 'ABAB', 'ABBA'];
const COLB = ['BBAA', 'BABA', 'BAAB'];
const CX = [330, 1080];
const RY = [325, 460, 595];

// ---------- aside ----------
const Aside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const lift = ease(f, T(0, 0.42), 24);
  const x0 = 702;
  const cx = x0 + 4 * 114 + (1700 - (x0 + 4 * 114)) * lift;
  const cy = 330 + (110 - 330) * lift;
  const row1Out = 1 - ease(f, T(1, 0.08), 10);
  return (
    <Bg>
      {'AABB'.split('').map((ch, j) => (
        <Tile key={j} x={x0 + j * 114} y={330} s={100} l={ch} o={row1Out} />
      ))}
      <Tile x={cx} y={cy} s={100} l="C" />
      <Say x={1520} y={125} start={T(0, 0.55)} size={38} color={AMB}>C, parked</Say>
      <Vis b={T(1, 0)}>
        <Tag x={480} y={560} center start={T(0, 0.4)} color={AMB}>set C aside</Tag>
        <Say x={720} y={548} center start={T(0, 0.52)} size={56} color={GREY}>→</Say>
        <Tag x={960} y={560} center start={T(0, 0.62)} color={GRN}>line up the rest</Tag>
        <Say x={1200} y={548} center start={T(0, 0.72)} size={56} color={GREY}>→</Say>
        <Tag x={1440} y={560} center start={T(0, 0.82)} color={VIO}>put C back</Tag>
      </Vis>
      <Tag x={CX[0] + 175} y={235} center start={T(1, 0.1)} color={GRN} size={46}>A first</Tag>
      {COLA.map((l, i) => <Row key={l} x={CX[0]} y={RY[i]} s={80} gap={10} l={l} start={T(1, 0.42 + 0.17 * i)} stag={3} bars={ease(f, T(1, 0.5 + 0.17 * i), 10)} />)}
      <Tag x={CX[1] + 175} y={235} center start={T(2, 0.05)} color={VIO} size={46}>B first</Tag>
      {COLB.map((l, i) => <Row key={l} x={CX[1]} y={RY[i]} s={80} gap={10} l={l} start={T(2, 0.3 + 0.15 * i)} stag={3} bars={ease(f, T(2, 0.38 + 0.15 * i), 10)} />)}
      <Say x={960} y={745} center start={T(2, 0.8)} size={60} color={VIO}>6 rows</Say>
    </Bg>
  );
};

// ---------- zero ----------
const Zero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const dim = 1 - 0.75 * ease(f, T(0, 0.2), 12);
  const board = 1 - ease(f, T(1, 0), 10);
  const slotW = 12 + 18 * ease(f, T(2, 0), 18);
  const row2 = 1 - ease(f, T(2, 0), 10);
  const pitch = 76 + slotW;
  const L2 = scene.lines[2].frames;
  let kk = -1;
  for (let k = 0; k < 5; k++) if (f >= T(2, 0.2 + 0.13 * k)) kk = k;
  const cOn = ease(f, T(1, 0.25), 10);
  const cX = kk < 0 ? 730 + 2 * pitch + slotW / 2 - 38 : 730 + kk * pitch + slotW / 2 - 38;
  void L2;
  const bob = f < T(2, 0) ? Math.abs(Math.sin((f - T(1, 0.25)) / 6)) * 14 : 0;
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: board }}>
        <Tag x={CX[0] + 175} y={235} center start={-20} color={GRN} size={46}>A first</Tag>
        <Tag x={CX[1] + 175} y={235} center start={-20} color={VIO} size={46}>B first</Tag>
        {COLA.map((l, i) => <Row key={l} x={CX[0]} y={RY[i]} s={80} gap={10} l={l} bars={1} o={i === 1 ? 1 : dim} />)}
        {COLB.map((l, i) => <Row key={l} x={CX[1]} y={RY[i]} s={80} gap={10} l={l} bars={1} o={i === 1 ? 1 : dim} />)}
        <MarkIcon ok x={CX[0] + 380} y={472} size={56} start={T(0, 0.3)} />
        <MarkIcon ok x={CX[1] + 380} y={472} size={56} start={T(0, 0.4)} />
        <Say x={960} y={745} center start={T(0, 0.45)} size={50} color={OK}>0 touching pairs</Say>
      </div>
      <Tile x={cX} y={150 - bob} s={76} l="C" o={cOn} glow={kk < 0 ? cOn * 0.6 : 0} />
      <SlotRow x={730} y={250} s={76} slotW={slotW} l="ABAB" start={T(1, 0.05)} slots={ease(f, T(2, 0.1), 12)} nums={(k) => ease(f, T(2, 0.2 + 0.13 * k), 8)} />
      <SlotRow x={730} y={350} s={76} slotW={12} l="BABA" start={T(1, 0.2)} o={row2} />
      <Say x={960} y={470} center start={T(1, 0.6)} end={T(2, 0)} size={48} color={AMB}>C can go anywhere</Say>
      <Eq x={960} y={450} center start={T(2, 0.78)} end={T(3, 0)} tex="3 + 2 = 5 \text{ spots}" size={64} />
      <div style={{ position: 'absolute', left: 0, top: 430, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 22 }}>
        <div style={{ opacity: ease(f, T(3, 0.02), 12) }}><Tex tex="2 \times 5 =" size={84} /></div>
        <div style={{ opacity: ease(f, T(3, 0.4), 10) }}><Tex tex="10" size={84} color={GRN} /></div>
      </div>
      <Tag x={800} y={580} center start={T(3, 0.62)} color={VIO}>Done?</Tag>
      <Tag x={1100} y={580} center start={T(3, 0.82)} color={ERR}>not yet</Tag>
    </Bg>
  );
};

// ---------- onepair ----------
const OneP: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Vis b={T(3, 0)}>
        <Row x={480} y={180} s={80} gap={10} l="ABBA" start={T(0, 0.08)} stag={3} bars={ease(f, T(0, 0.35), 12)} drop={{ idx: 2, at: T(1, 0.3) }} />
        <Row x={480} y={330} s={80} gap={10} l="BAAB" start={T(0, 0.15)} stag={3} bars={ease(f, T(0, 0.45), 12)} drop={{ idx: 2, at: T(1, 0.45) }} />
        <Say x={1000} y={160} start={T(0, 0.5)} end={T(1, 0)} size={44} color={ERR}>one touching pair</Say>
        <MarkIcon ok x={1040} y={198} size={56} start={T(1, 0.6)} />
        <MarkIcon ok x={1040} y={348} size={56} start={T(1, 0.7)} />
        <Tag x={1270} y={270} center start={T(1, 0.75)} color={AMB} size={50}>2 more</Tag>
        <Row x={480} y={540} s={80} gap={10} l="AABB" start={T(2, 0.05)} stag={3} bars={ease(f, T(2, 0.2), 12)} />
        <Row x={480} y={690} s={80} gap={10} l="BBAA" start={T(2, 0.15)} stag={3} bars={ease(f, T(2, 0.3), 12)} />
        <MarkIcon ok={false} x={1000} y={558} size={56} start={T(2, 0.55)} />
        <MarkIcon ok={false} x={1000} y={708} size={56} start={T(2, 0.65)} />
        <Tag x={1450} y={635} center start={T(2, 0.7)} color={ERR} size={44}>two pairs: C can&apos;t fix both</Tag>
      </Vis>
      <div style={{ position: 'absolute', left: 0, top: 230, width: 1500, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26 }}>
        <div style={{ opacity: ease(f, T(3, 0.02), 12) }}><Tex tex="10 + 2 =" size={120} /></div>
        <div style={{ opacity: ease(f, T(3, 0.35), 10) * (1 - ease(f, T(4, 0), 6)) }}><Tex tex="?" size={120} color={VIO} /></div>
      </div>
      <ChRow y={680} start={() => T(3, 0.5)} hi={1} hiStart={T(4, 0.8)} />
      <Confetti x={1560} y={300} start={T(4, 0.8)} seed={7} />
      <Answer x={1560} y={300} value="12" start={T(4, 0.8)} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      {/* L0 */}
      <Vis b={T(1, 0)}>
        <Eq x={960} y={330} center start={T(0, 0.3)} tex="\text{all rows} - \text{bad rows}" size={84} />
      </Vis>
      {/* L1: 5 x 6 = 30 */}
      <Vis a={T(1, 0.02)} b={T(2, 0)}>
        <Tag x={960} y={210} center start={T(1, 0.3)} color={AMB} size={46}>C: 5 spots</Tag>
        <Tag x={960} y={310} center start={T(1, 0.5)} color={VIO} size={46}>A&apos;s and B&apos;s: 6 ways</Tag>
        <Eq x={960} y={430} center start={T(1, 0.75)} tex="5 \times 6 = 30" size={110} />
      </Vis>
      {/* L2-L3: glue the A's */}
      <Vis a={T(2, 0.02)} b={T(4, 0)}>
        <Say x={960} y={190} center start={T(2, 0.15)} size={44} color={VIO}>glue the A&apos;s</Say>
        <Pieces y={260} s={100} items={['AA', 'C', 'B', 'B']} start={T(2, 0.3)} />
        <Tag x={960} y={430} center start={T(2, 0.78)} color={VIO} size={46}>4 pieces</Tag>
        <Eq x={960} y={540} center start={T(3, 0.4)} tex="4 \times 3 = 12" size={110} color={ERR} />
      </Vis>
      {/* L4: glue the B's */}
      <Vis a={T(4, 0.02)} b={T(5, 0)}>
        <Say x={960} y={190} center start={T(4, 0.1)} size={44} color={VIO}>glue the B&apos;s</Say>
        <Pieces y={260} s={100} items={['BB', 'C', 'A', 'A']} start={T(4, 0.15)} />
        <Eq x={960} y={470} center start={T(4, 0.5)} tex="4 \times 3 = 12" size={110} color={ERR} />
      </Vis>
      {/* L5: overlap */}
      <Vis a={T(5, 0.02)} b={T(6, 0)}>
        <Venn id="v-sol2" cx={960} cy={440} r={230} d={300} start={T(5, 0.05)} lens={ease(f, T(5, 0.45), 14)} />
        <Tag x={960} y={730} center start={T(5, 0.5)} color={AMB} size={46}>taken away twice</Tag>
      </Vis>
      {/* L6: glue both */}
      <Vis a={T(6, 0.02)} b={T(7, 0)}>
        <Say x={960} y={190} center start={T(6, 0.08)} size={44} color={VIO}>glue both pairs</Say>
        <Pieces y={260} s={100} items={['AA', 'BB', 'C']} start={T(6, 0.1)} />
        <Tag x={960} y={430} center start={T(6, 0.28)} color={VIO} size={46}>3 pieces</Tag>
        <Eq x={960} y={520} center start={T(6, 0.4)} tex="3 \times 2 \times 1 = 6" size={110} color={AMB} />
        <Say x={960} y={700} center start={T(6, 0.78)} size={48} color={AMB}>add them back once</Say>
      </Vis>
      {/* L7-L8: the sum */}
      <Vis a={T(7, 0.02)}>
        <div style={{ position: 'absolute', left: 0, top: 260, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26 }}>
          <div style={{ opacity: ease(f, T(7, 0.05), 12) }}><Tex tex="30 - 12 - 12 + 6 =" size={96} /></div>
          <div style={{ opacity: ease(f, T(7, 0.78), 10) }}><Tex tex="12" size={110} color={GRN} /></div>
        </div>
        <Check x={760} y={450} start={T(7, 0.88)}>12 again</Check>
        <Card x={300} y={600} w={1320} start={T(8, 0.3)} color={VIO} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', padding: '14px 30px' }}>
          use it when there are too many rows to sort by hand
        </Card>
      </Vis>
      <Chime at={T(7, 0.96)} volume={0.25} />
    </Bg>
  );
};

// ---------- traps ----------
const MiniRow: React.FC<{ x: number; y: number; l: string; s?: number; o?: number; bars?: number }> = ({ x, y, l, s = 52, o = 1, bars = 0 }) => <Row x={x} y={y} s={s} gap={6} l={l} o={o} bars={bars} />;
const MiniVenn: React.FC<{ x: number; y: number; id: string; a: number; b: number; lens?: boolean }> = ({ x, y, id, a, b, lens }) => (
  <svg width={300} height={150} style={{ position: 'absolute', left: x, top: y }}>
    <defs><clipPath id={id}><circle cx={190} cy={75} r={65} /></clipPath></defs>
    <circle cx={110} cy={75} r={65} fill={`rgba(239,67,67,${a})`} stroke={GRN} strokeWidth={5} />
    <circle cx={190} cy={75} r={65} fill={`rgba(239,67,67,${b})`} stroke={VIO} strokeWidth={5} />
    {lens && <circle cx={110} cy={75} r={65} clipPath={`url(#${id})`} fill="rgba(239,67,67,0.6)" stroke={GREY} strokeWidth={4} strokeDasharray="8 6" />}
  </svg>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const W = 840;
  const H = 330;
  const X0 = 100;
  const X1 = 980;
  const Y0 = 150;
  const Y1 = 500;
  const head = (txt: string) => <div style={{ fontSize: 60, fontWeight: 900, color: ERR }}>{txt}</div>;
  return (
    <Bg>
      <Card x={X0} y={Y0} w={W} start={T(0, 0.02)} color={ERR} style={{ height: H }}>
        {head('30')}
        <MiniRow x={30} y={110} l="AABBC" bars={ease(f, T(0, 0.4), 12)} />
        <Say x={30} y={250} start={T(0, 0.6)} size={40} color={ERR}>counts every row, even the bad ones</Say>
      </Card>
      <Card x={X1} y={Y0} w={W} start={T(1, 0.02)} color={ERR} style={{ height: H }}>
        {head('18')}
        <MiniVenn x={20} y={100} id="tv18" a={0.35} b={0} />
        <div style={{ position: 'absolute', left: 340, top: 100, opacity: ease(f, T(1, 0.3), 12) }}><Tex tex="30 - 12 = 18" size={60} /></div>
        <Say x={340} y={200} start={T(1, 0.55)} size={40} color={ERR}>forgot the B&apos;s</Say>
      </Card>
      <Card x={X0} y={Y1} w={W} start={T(2, 0.02)} color={ERR} style={{ height: H }}>
        {head('24')}
        <div style={{ position: 'absolute', left: 340, top: 18, opacity: ease(f, T(2, 0.3), 12) }}><Tex tex="30 - 6 = 24" size={60} /></div>
        <MiniRow x={30} y={110} l="AABCB" bars={ease(f, T(2, 0.55), 12)} />
        <MarkIcon ok={false} x={380} y={118} size={44} start={T(2, 0.7)} />
        <Say x={30} y={250} start={T(2, 0.75)} size={38} color={ERR}>one touching pair is still bad</Say>
      </Card>
      <Card x={X1} y={Y1} w={W} start={T(3, 0.02)} color={ERR} style={{ height: H }}>
        {head('6')}
        <MiniVenn x={20} y={100} id="tv6" a={0.35} b={0.35} lens />
        <div style={{ position: 'absolute', left: 340, top: 100, opacity: ease(f, T(3, 0.3), 12) }}><Tex tex="30 - 12 - 12 = 6" size={52} /></div>
        <Say x={340} y={200} start={T(3, 0.6)} size={38} color={ERR}>overlap never added back</Say>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Row x={590} y={240} s={110} gap={16} l="AABBCD" start={T(0, 0.3)} stag={8} />
      <Card x={210} y={520} w={1500} start={T(1, 0.25)} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
        How many ways can the letters A, A, B, B, C, D be arranged so that no two identical letters are next to each other?
      </Card>
    </Bg>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const sw = T(2, 0.32);
  return (
    <Bg>
      <Vis b={T(1, 0)}>
        <Tag x={560} y={200} center start={T(0, 0.2)} color={AMB} size={46}>C: 6 spots</Tag>
        <Tag x={960} y={200} center start={T(0, 0.4)} color="#2563eb" size={46}>D: 5 spots</Tag>
        <Tag x={1370} y={200} center start={T(0, 0.6)} color={VIO} size={46}>A, B: 6 ways</Tag>
        <Eq x={960} y={330} center start={T(0, 0.75)} tex="6 \times 5 \times 6 = 180" size={110} />
      </Vis>
      <Vis a={T(1, 0.02)} b={sw}>
        <Say x={960} y={170} center start={T(1, 0.05)} size={44} color={VIO}>glue the A&apos;s</Say>
        <Pieces y={240} s={100} items={['AA', 'B', 'B', 'C', 'D']} start={T(1, 0.1)} />
        <Tag x={960} y={410} center start={T(1, 0.45)} color={VIO} size={46}>5 pieces</Tag>
        <Eq x={960} y={500} center start={T(1, 0.7)} tex="5 \times 4 \times 3 = 60" size={100} color={ERR} />
      </Vis>
      <Vis a={sw} b={T(2, 0.62)}>
        <Say x={960} y={170} center start={sw} size={44} color={VIO}>glue the B&apos;s</Say>
        <Pieces y={240} s={100} items={['BB', 'A', 'A', 'C', 'D']} start={sw} />
        <Eq x={960} y={500} center start={sw + 8} tex="60" size={100} color={ERR} />
      </Vis>
      <Vis a={T(2, 0.62)} b={T(3, 0)}>
        <Say x={960} y={170} center start={T(2, 0.62)} size={44} color={VIO}>glue both pairs</Say>
        <Pieces y={240} s={100} items={['AA', 'BB', 'C', 'D']} start={T(2, 0.62)} />
        <Eq x={960} y={500} center start={T(2, 0.75)} tex="4 \times 3 \times 2 \times 1 = 24" size={100} color={AMB} />
      </Vis>
      <div style={{ position: 'absolute', left: 0, top: 300, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, opacity: ease(f, T(3, 0.02), 10) }}>
        <Tex tex="180 - 60 - 60 + 24 =" size={100} />
        <div style={{ opacity: 1 - ease(f, T(4, 0), 6) }}><Tex tex="?" size={100} color={VIO} /></div>
      </div>
      <Confetti x={960} y={600} start={T(4, 0.9)} seed={11} />
      <Answer x={960} y={600} value="84" start={T(4, 0.9)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Vis b={T(1, 0)}>
        <Card x={260} y={330} w={1400} start={T(0, 0.15)} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '26px 30px' }}>
          count everything, then take away the rows where a matching pair touches
        </Card>
      </Vis>
      <Vis a={T(1, 0.02)}>
        <Venn id="v-recap" cx={960} cy={420} r={220} d={290} start={T(1, 0.05)} lens={ease(f, T(1, 0.3), 14)} />
        <Tag x={960} y={700} center start={T(1, 0.5)} color={AMB} size={48}>add them back once</Tag>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  aside: Aside,
  zero: Zero,
  onepair: OneP,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: loose tiles, the two A's pushing apart ----------
const TILE: Record<string, [string, string, string]> = {
  A: ['rgba(12,194,129,0.22)', '#0cc281', '#087a54'],
  B: ['rgba(123,97,255,0.2)', '#7b61ff', '#5238e0'],
  C: ['rgba(245,159,10,0.3)', '#f59f0a', '#a35f00'],
};
export const Thumb: React.FC = () => {
  const s = 110;
  const T = (ch: string, x: number, y: number, rot: number) => {
    const [bg, bd, fg] = TILE[ch];
    return (
      <g key={ch + x} transform={`rotate(${rot} ${x + s / 2} ${y + s / 2})`}>
        <rect x={x} y={y} width={s} height={s} rx={24} fill={bg} stroke={bd} strokeWidth={6} />
        <text x={x + s / 2} y={y + s / 2 + 3} textAnchor="middle" dominantBaseline="central" fontSize={70} fontWeight={900} fill={fg}>{ch}</text>
      </g>
    );
  };
  const arrow = (x1: number, x2: number) => (
    <g stroke={ERR} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M ${x1} 355 H ${x2}`} />
      <path d={`M ${x2 + (x2 < x1 ? 22 : -22)} 333 L ${x2} 355 L ${x2 + (x2 < x1 ? 22 : -22)} 377`} />
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Don&apos;t Touch</span>, <span key="b">Your <span style={{ color: ERR }}>Twin</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {T('B', 90, 70, -10)}
        {T('B', 420, 50, 9)}
        {T('A', 30, 300, -6)}
        {T('A', 540, 310, 7)}
        {arrow(250, 180)}
        {arrow(420, 490)}
        {T('C', 270, 440, 5)}
      </svg>
    </ThumbFrame>
  );
};
