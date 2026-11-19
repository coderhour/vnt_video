import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, Badge, Card, Chain, Chime, Chip, D8, DARKG, DC, Die, ERR, GRN, MarkIcon, NLine, Say, SHELF_X, Shelf, SLUG, Tag, TICK, VIO, Vis, seqv } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// A row of Tex at (x, y); `start`/`end` fade it in and out.
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const FR = ['1/9', '5/36', '1/6', '7/36', '2/9'];
const FT = ['\\dfrac{1}{9}', '\\dfrac{5}{36}', '\\dfrac{1}{6}', '\\dfrac{7}{36}', '\\dfrac{2}{9}'];
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; bad?: Record<number, number>; read?: Record<number, number>; good?: number }> = ({ x, y, start, size = 56, bad = {}, read = {}, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center' }}>
      {FT.map((v, i) => {
        const p = ease(f, start(i), 10);
        const isBad = bad[i] !== undefined && f >= bad[i];
        const isGood = good !== undefined && i === 3 && f >= good;
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={v} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: isBad ? 'rgba(239,67,67,0.14)' : isGood ? 'rgba(33,196,93,0.18)' : C.card, color: isBad ? ERR : C.ink, border: `5px solid ${isBad ? ERR : isGood ? C.green : rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
            {isBad && <div style={{ position: 'absolute', right: -16, top: -22 }}><MarkIcon ok={false} size={44} start={bad[i]} /></div>}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; children?: React.ReactNode; start?: number }> = ({ x, y, w, size, children, start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>
    {children ?? (
      <>
        Three fair six-sided dice are rolled. What is the probability that the three numbers can be put in an order where each step from one to the next adds the same amount? (Adding <Tex tex="0" size={size} /> is allowed.)
      </>
    )}
  </Card>
);

// A button like the intro's "better than 1/6" / "worse than 1/6".
const Btn: React.FC<{ x: number; y: number; w: number; start: number; color: string; word: string; size?: number; on?: number; off?: number }> = ({ x, y, w, start, color, word, size = 56, on, off }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (off === undefined ? 1 : 1 - 0.55 * ease(f, off, 10));
  const lit = on !== undefined ? ease(f, on, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, background: lit > 0.5 ? '#d9f5e3' : C.card, border: `7px solid ${lit > 0.5 ? C.green : color}`, borderRadius: 28, padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {word} <Tex tex="\dfrac{1}{6}" size={size + 4} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const sc = (i: number) => 1 + 0.04 * Math.sin((f - i * 8) / 10);
  return (
    <Bg>
      <Stage>
        <Die x={650} y={400} s={210} v={4} color={DC[0]} sc={sc(0)} />
        <Die x={960} y={400} s={210} v={2} color={DC[1]} sc={sc(1)} />
        <Die x={1270} y={400} s={210} v={6} color={DC[2]} sc={sc(2)} />
      </Stage>
      <Tag x={960} y={170} center start={4} color={VIO} size={52}>evenly spaced?</Tag>
      <Btn x={160} y={640} w={640} start={Math.round(L * 0.55)} color={GRN} word="better than" />
      <Btn x={1120} y={640} w={640} start={Math.round(L * 0.7)} color={VIO} word="worse than" />
      <Say x={960} y={645} center start={Math.round(L * 0.8)} size={90} color={C.muted}>?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      <Mark on={at(scene, 1, 0.55)}>Three fair six-sided dice</Mark> are rolled. What is the probability that the three numbers can be <Mark on={at(scene, 2, 0.55)}>put in an order</Mark> where each step from one to the next{' '}
      <Mark on={at(scene, 3, 0.2)}>adds the same amount</Mark>? <Mark on={at(scene, 3, 0.7)}>(Adding <Tex tex="0" size={50} /> is allowed.)</Mark>
    </Card>
    <ChRow x={170} y={520} start={() => 2} read={{ 0: at(scene, 4, 0.25), 1: at(scene, 4, 0.37), 2: at(scene, 4, 0.5), 3: at(scene, 4, 0.63), 4: at(scene, 4, 0.8) }} />
    <Stage>
      <Die x={300} y={760} s={110} v={4} color={DC[0]} start={6} />
      <Die x={450} y={760} s={110} v={2} color={DC[1]} start={10} />
      <Die x={600} y={760} s={110} v={6} color={DC[2]} start={14} />
    </Stage>
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, at(scene, 0, 0.42), 20);
  const flip = at(scene, 1, 0.02);
  const same = f >= flip;
  const xA = 560 + 400 * 0;
  // die0 (green) stays; die1 (purple, 6) goes right; die2 (amber, 4) goes middle
  const x1 = 960 + 400 * sw;
  const x2 = 1360 - 400 * sw;
  return (
    <Bg>
      <Stage>
        <Die x={xA} y={350} s={170} v={same ? 5 : 2} color={DC[0]} />
        <Die x={x1} y={350} s={170} v={same ? 5 : 6} color={DC[1]} />
        <Die x={x2} y={350} s={170} v={same ? 5 : 4} color={DC[2]} />
      </Stage>
      <Tag x={960} y={150} center start={at(scene, 0, 0.35)} end={flip} color={VIO}>reorder allowed</Tag>
      <Chain seq={[[at(scene, 0, 0.62), [2, 4, 6]], [flip + 6, [5, 5, 5]]]} y={620} fixed={[660, 960, 1260]} />
      <Card x={420} y={720} w={1080} start={at(scene, 1, 0.55)} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '10px 20px' }}>
        What fraction of all rolls can do this?
      </Card>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={42} />
    <ChRow x={125} y={560} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={46}>
      Roll three fair eight-sided dice, numbered <Tex tex="1" size={46} /> to <Tex tex="8" size={46} />. What is the probability that the three numbers can be put in an order with equal steps?
    </QCard>
    <Stage>
      {DC.map((c, i) => <D8 key={i} x={260 + i * 300} y={650} s={190} label="8" color={c} />)}
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1 ----------
const SolTotal: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      {DC.map((c, i) => <Die key={i} x={560 + i * 400} y={340} s={170} v={6} color={c} start={at(scene, 1, 0.05 + 0.08 * i)} />)}
    </Stage>
    <Tag x={150} y={160} start={at(scene, 0, 0.55)} color={VIO}>make a list</Tag>
    {DC.map((_, i) => <Say key={i} x={560 + i * 400} y={455} center start={at(scene, 1, 0.3 + 0.06 * i)} size={46} color={C.muted}>6 faces</Say>)}
    <Eq x={960} y={560} center start={at(scene, 1, 0.55)} tex="6 \times 6 \times 6 = 216" size={92} />
    <Card x={660} y={720} w={600} start={at(scene, 1, 0.8)} color={GRN} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', padding: '8px 20px' }}>216 rolls</Card>
  </Bg>
);

const XS6 = (n: number) => 150 + (n - 1) * 170;
const SolSets: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  return (
    <Bg>
      <NLine x0={150} y={650} dx={170} max={6} ghost={[a(2, 0.2), a(3, 0)]} />
      <Chain y={500} xs={XS6} end={a(5, 0)} seq={[[a(0, 0.35), [1, 2, 3]], [a(1, 0.12), [2, 3, 4]], [a(1, 0.36), [3, 4, 5]], [a(1, 0.6), [4, 5, 6]], [a(2, 0.15), [5, 6, 7]], [a(3, 0.1), [1, 3, 5]], [a(3, 0.36), [2, 4, 6]], [a(3, 0.62), [3, 5, 7]], [a(4, 0.2), [1, 4, 7]]]} />
      <Tag x={150} y={160} start={a(0, 0.05)} color={VIO}>sort small → big</Tag>
      <Tag x={150} y={770} start={a(2, 0.5)} end={a(3, 0)} color={ERR}>no 7 on a die</Tag>
      <Tag x={150} y={770} start={a(3, 0.72)} end={a(4, 0)} color={ERR}>no 7 on a die</Tag>
      <Vis a={a(4, 0.1)} b={a(5, 0)}>
        <Tag x={150} y={770} start={a(4, 0.45)} color={ERR}>no 7 on a die</Tag>
        <Say x={150} y={235} start={a(4, 0.6)} size={46} color={C.ink}>bigger steps, bigger top number</Say>
        <Say x={720} y={162} start={a(4, 0.85)} size={50} color={ERR}>step 3: 0 sets</Say>
      </Vis>
      <Vis a={a(5, 0.1)} b={a(6, 0)}>
        <Chain seq={[[a(5, 0.3), [3, 3, 5]]]} y={500} fixed={[330, 560, 790]} max={6} />
        <Tag x={150} y={770} start={a(5, 0.75)} color={ERR}>never equal</Tag>
      </Vis>
      <Shelf
        r1={[a(0, 0.55), a(1, 0.25), a(1, 0.5), a(1, 0.75)]}
        r2={[a(3, 0.25), a(3, 0.5)]}
        r0={[0.3, 0.38, 0.46, 0.54, 0.62, 0.7].map((t) => a(6, t))}
        h={[a(0, 0.5), a(3, 0.05), a(6, 0.05)]}
        c1={a(2, 0.75)} c2={a(3, 0.85)} c0={a(6, 0.8)}
      />
    </Bg>
  );
};

const SolOrders: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L4 = a(3, 0);
  const slotY = [250, 400, 550];
  const slotX = 800;
  const arrow = (fromY: number, toY: number, s: number, c: string, key: string) => {
    const p = ease(f, s, 12);
    if (p < 0.01) return null;
    return <line key={key} x1={280} y1={fromY} x2={280 + (slotX - 90 - 280) * p} y2={fromY + (toY - fromY) * p} stroke={c} strokeWidth={7} strokeLinecap="round" opacity={0.9} />;
  };
  const orders = [[2, 4, 6], [2, 6, 4], [4, 2, 6], [4, 6, 2], [6, 2, 4], [6, 4, 2]];
  return (
    <Bg>
      <Vis b={L4}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Chip x={200} y={250} n={2} ring={C.ink} o={ease(f, a(0, 0.05), 10)} />
          <Chip x={200} y={400} n={4} ring={C.ink} o={ease(f, a(0, 0.1), 10)} />
          <Chip x={200} y={550} n={6} ring={C.ink} o={ease(f, a(0, 0.15), 10)} />
        </div>
        <Stage>
          {[0, 1, 2].map((i) => arrow(250, slotY[i], a(0, 0.35 + 0.1 * i), DC[i], 'a' + i))}
          {[1, 2].map((i) => arrow(400, slotY[i], a(1, 0.1 + 0.1 * (i - 1)), DC[i], 'b' + i))}
          {arrow(550, slotY[2], a(1, 0.6), DC[2], 'c')}
          <Die x={slotX} y={slotY[0]} s={120} v={f >= a(1, 0.0) ? 2 : 0} color={DC[0]} />
          <Die x={slotX} y={slotY[1]} s={120} v={f >= a(1, 0.4) ? 4 : 0} color={DC[1]} />
          <Die x={slotX} y={slotY[2]} s={120} v={f >= a(1, 0.8) ? 6 : 0} color={DC[2]} />
        </Stage>
        <Tag x={900} y={225} start={a(0, 0.6)} end={a(1, 0.0)} color={VIO}>3 choices</Tag>
        <Tag x={900} y={375} start={a(1, 0.25)} end={a(1, 0.55)} color={VIO}>2 choices</Tag>
        <Tag x={900} y={525} start={a(1, 0.62)} end={a(2, 0)} color={VIO}>1 choice</Tag>
        <Eq x={150} y={650} start={a(2, 0.05)} tex="3 \times 2 \times 1 = 6 \text{ orders}" size={72} />
        <div style={{ position: 'absolute', inset: 0 }}>
          {orders.map((o, k) => {
            const s = a(2, 0.25 + 0.06 * k);
            const p = ease(f, s, 10);
            return (
              <div key={k} style={{ position: 'absolute', left: 1130 + (k % 2) * 380, top: 200 + Math.floor(k / 2) * 125, opacity: p, display: 'flex', gap: 10 }}>
                {o.map((n, i) => <Chip key={i} x={46 + i * 104} y={46} n={n} size={92} color="#fff" bg={DC[i]} ring={DC[i]} />)}
              </div>
            );
          })}
        </div>
        <Say x={1130} y={600} start={a(2, 0.7)} size={46} color={C.ink}>3 different numbers → 6 rolls</Say>
      </Vis>
      <Vis a={L4 + 4}>
        <Stage>
          {DC.map((c, i) => <Die key={i} x={560 + i * 400} y={340} s={190} v={5} color={c} />)}
        </Stage>
        <Tag x={960} y={560} center start={a(3, 0.5)} color={GRN} size={56}>1 way</Tag>
      </Vis>
    </Bg>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L4 = a(3, 0);
  const end3 = a(2, 0.97);
  const cells = (n: number, y: number, s: number) => (
    <div style={{ position: 'absolute', left: 560, top: y, display: 'flex', gap: 2, opacity: ease(f, s, 12) }}>
      {Array.from({ length: 36 }, (_, i) => <div key={i} style={{ width: 18, height: 56, borderRadius: 4, background: i < n && f >= s + 4 + i * 2 ? (n === 7 ? C.green : VIO) : '#e6e9f1' }} />)}
    </div>
  );
  return (
    <Bg>
      <Shelf end={L4} pulse={{ 1: [a(0, 0.05), a(0, 0.3)], 2: [a(0, 0.12), a(0, 0.35)], 0: [a(1, 0.15), a(1, 0.5)] }} />
      <Vis b={a(1, 0)}>
        <Eq x={150} y={190} start={a(0, 0.1)} tex="4 \text{ sets} + 2 \text{ sets} = 6 \text{ sets}" size={60} />
        <Eq x={150} y={310} start={a(0, 0.5)} tex="6 \text{ sets} \times 6 \text{ orders} = 36 \text{ rolls}" size={60} />
      </Vis>
      <Vis a={a(1, 0.05)} b={a(2, 0)}>
        <Eq x={150} y={190} start={a(1, 0.1)} tex="36 + 6 = 42" size={84} />
        <Say x={150} y={330} start={a(1, 0.55)} size={58} color={C.ink}>rolls: <span style={{ color: GRN }}>42</span> / 216</Say>
      </Vis>
      <Vis a={a(2, 0.02)} b={L4}>
        <Eq x={150} y={190} start={a(2, 0.05)} tex="\dfrac{42}{216} = \dfrac{42 \div 6}{216 \div 6}" size={72} />
        <Say x={150} y={372} start={a(2, 0.3)} size={52} color={C.muted}>divide top and bottom by 6</Say>
      </Vis>
      <Confetti x={820} y={560} start={end3 - 24} seed={5} />
      <Vis a={a(2, 0.5)} b={L4}>
        <Card x={150} y={470} w={640} start={a(2, 0.5)} color={C.green} style={{ fontSize: 80, fontWeight: 900, textAlign: 'center', padding: '6px 20px', display: 'flex', gap: 20, justifyContent: 'center', alignItems: 'center', background: f >= a(2, 0.55) ? '#e3f7ea' : C.card }}>
          <span style={{ fontSize: 56, color: C.muted }}>D</span>
          <Tex tex="\dfrac{7}{36}" size={92} />
          <MarkIcon ok size={60} start={a(2, 0.55)} />
        </Card>
      </Vis>
      <Chime at={end3} />
      <Vis a={L4}>
        <Eq x={150} y={190} start={a(3, 0.35)} tex="\dfrac{1}{6} = \dfrac{6}{36}" size={64} />
        {cells(6, 218, a(3, 0.35))}
        <Eq x={150} y={410} start={a(3, 0.6)} tex="\dfrac{7}{36}" size={64} />
        {cells(7, 438, a(3, 0.6))}
        <Btn x={150} y={570} w={540} start={a(3, 0.15)} color={GRN} word="better than" size={42} on={a(3, 0.75)} />
        <Btn x={730} y={570} w={540} start={a(3, 0.15)} color={VIO} word="worse than" size={42} off={a(3, 0.75)} />
        <Tag x={150} y={720} start={a(3, 0.88)} color={C.green} size={44}>just barely!</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- solution 2 ----------
const X6 = (n: number) => 150 + (n - 1) * 170;
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L6 = a(5, 0);
  const LY = 600;
  const arc = (n1: number, n2: number, s: number, c: string, o = 1, key = '', dotAt?: number, end?: number) => {
    const p = ease(f, s, 16) * (end === undefined ? 1 : 1 - ease(f, end, 10));
    if (p < 0.01) return null;
    const x1 = X6(n1);
    const x2 = X6(n2);
    const h = Math.min(190, Math.abs(x2 - x1) * 0.38);
    const mx = (x1 + x2) / 2;
    return (
      <g key={key} opacity={o * p}>
        <path d={`M ${x1} ${LY - 20} Q ${mx} ${LY - 20 - h * 2} ${x2} ${LY - 20}`} fill="none" stroke={c} strokeWidth={6} strokeDasharray="1 0" />
        <circle cx={dotAt === undefined ? mx : X6(dotAt)} cy={LY} r={13} fill={c} opacity={ease(f, s + 12, 8)} />
      </g>
    );
  };
  const odd = (n: number) => n % 2 === 1;
  return (
    <Bg>
      <Vis b={L6}>
        <NLine x0={150} y={LY} dx={170} max={6} tint={(n, fr) => (fr >= a(2, 0.35) ? (odd(n) ? VIO : DARKG) : undefined)} />
        <Tag x={150} y={160} start={a(0, 0.3)} end={a(2, 0)} color={VIO}>sets of different numbers</Tag>
        {/* the ends */}
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a(0, 0.5), 10) * (1 - ease(f, a(3, 0), 10)) }}>
          <Chip x={X6(2)} y={410} n={2} ring={GRN} />
          <Chip x={X6(4)} y={410} n="?" ring={C.muted} color={C.muted} />
          <Chip x={X6(6)} y={410} n={6} ring={GRN} />
        </div>
        <Stage>
          {arc(2, 4, a(1, 0.2), GRN, 0.9, 'h1', 4, a(2, 0.9))}
          {arc(6, 4, a(1, 0.45), GRN, 0.9, 'h2', 4, a(2, 0.9))}
        </Stage>
        <Tag x={150} y={770} start={a(1, 0.6)} end={a(2, 0)} color={GRN}>same distance each side</Tag>
        <Say x={150} y={770} start={a(2, 0.55)} end={a(3, 0)} size={46} color={C.ink}>both odd, or both even: a whole-number halfway</Say>
        <Stage>
          <g opacity={f >= a(4, 0) ? 0.3 : 1}>
            {arc(1, 3, a(3, 0.35), VIO, 1, 'o1')}
            {arc(3, 5, a(3, 0.55), VIO, 1, 'o2')}
            {arc(1, 5, a(3, 0.75), VIO, 1, 'o3')}
          </g>
          {arc(2, 4, a(4, 0.3), DARKG, 1, 'e1')}
          {arc(4, 6, a(4, 0.5), DARKG, 1, 'e2')}
          {arc(2, 6, a(4, 0.7), DARKG, 1, 'e3')}
        </Stage>
        <Tag x={150} y={160} start={a(3, 0.85)} end={a(4, 0)} color={VIO}>3 pairs</Tag>
        <Tag x={150} y={160} start={a(4, 0.8)} color={DARKG}>3 more: 6 sets</Tag>
      </Vis>
      <Vis a={L6}>
        <Eq x={150} y={190} start={a(5, 0.1)} tex="6 \times 6 + 6 = 42" size={92} />
        <MarkIcon ok size={80} x={900} y={205} start={a(5, 0.2)} />
        <Card x={150} y={420} w={1000} start={a(5, 0.6)} color={VIO} style={{ fontSize: 52, fontWeight: 800, padding: '12px 28px' }}>
          pick this one when the dice have lots of faces
        </Card>
      </Vis>
      <Shelf tick={[a(3, 0.45), a(4, 0.35), a(3, 0.65), a(4, 0.55), a(3, 0.85), a(4, 0.75)]} pulse={{ 1: [a(4, 0.9), a(5, 0.1)], 2: [a(4, 0.9), a(5, 0.1)] }} />
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const bad = { 2: a(0, 0.1), 0: a(2, 0.1), 1: a(4, 0.1), 4: a(6, 0.1) };
  const rowT = (i: number, tex: string, w: number, end: number) => (
    <>
      <Eq x={150} y={330} start={a(i, 0.25)} end={end} tex={tex} size={76} />
    </>
  );
  return (
    <Bg>
      <ChRow x={120} y={150} start={() => -100} size={44} bad={bad} />
      <Shelf dim={{ 0: [a(0, 0.15), a(4, 0.1)], 2: [a(2, 0.15), a(6, 0.1)] }} h={[-1000, -1000, -1000]} c1={-1000} c2={-1000} c0={-1000} fake={a(6, 0.25)} end={undefined} />
      <Tag x={150} y={300} start={a(0, 0.5)} end={a(1, 0)} color={ERR}>adding 0 counts!</Tag>
      <MarkIcon ok={false} size={0} />
      {rowT(1, '\\dfrac{36}{216} \\xrightarrow{\\div 36} \\dfrac{1}{6}', 700, a(2, 0))}
      <Eq x={150} y={330} start={a(2, 0.4)} end={a(3, 0)} tex="4 \text{ sets} \times 6 = 24 \text{ rolls}" size={64} />
      {rowT(3, '\\dfrac{24}{216} \\xrightarrow{\\div 24} \\dfrac{1}{9}', 700, a(4, 0))}
      <Eq x={150} y={330} start={a(4, 0.35)} end={a(5, 0)} tex="24 + 6 = 30" size={76} />
      {rowT(5, '\\dfrac{30}{216} \\xrightarrow{\\div 6} \\dfrac{5}{36}', 700, a(6, 0))}
      <Tag x={150} y={300} start={a(6, 0.55)} end={a(7, 0)} color={ERR}>no 7 on a die!</Tag>
      <Tag x={150} y={300} start={a(7, 0.05)} end={a(7, 0.5)} color={ERR}>1 extra set: + 6 rolls</Tag>
      {rowT(7, '\\dfrac{48}{216} \\xrightarrow{\\div 24} \\dfrac{2}{9}', 700, 1e9)}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1680} size={52}>
      Roll <Mark on={at(scene, 0, 0.25)}>three fair eight-sided dice</Mark>, numbered <Tex tex="1" size={52} /> to <Tex tex="8" size={52} />. What is the probability now?
    </QCard>
    <Stage>
      {DC.map((c, i) => <D8 key={i} x={560 + i * 400} y={510} s={200} label="8" color={c} start={at(scene, 0, 0.35 + 0.08 * i)} />)}
    </Stage>
    <Card x={360} y={680} w={1200} start={at(scene, 0, 0.6)} color={VIO} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '10px 20px' }}>
      same rule: equal steps in some order
    </Card>
  </Bg>
);

const X8 = (n: number) => 200 + (n - 1) * 200;
const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L4 = a(3, 0);
  const s1 = [0.05, 0.12, 0.19, 0.26, 0.33, 0.4].map((t) => a(1, t));
  const s2 = [0.5, 0.57, 0.64, 0.71].map((t) => a(1, t));
  const seq: [number, number[]][] = [
    ...s1.map((fr, i): [number, number[]] => [fr, [i + 1, i + 2, i + 3]]),
    ...s2.map((fr, i): [number, number[]] => [fr, [i + 1, i + 3, i + 5]]),
    [a(2, 0.2), [1, 4, 7]], [a(2, 0.42), [2, 5, 8]], [a(2, 0.68), [1, 5, 9]],
  ];
  const end5 = a(4, 0.97);
  return (
    <Bg>
      <Vis b={a(1, 0)}>
        <Eq x={960} y={420} center start={a(0, 0.1)} tex="8 \times 8 \times 8 = 512 \text{ rolls}" size={100} />
      </Vis>
      <NLine x0={200} y={760} dx={200} max={8} start={a(1, 0)} end={L4} ghost={[a(2, 0.7), L4]} ghostLabel="9" />
      <Chain seq={seq} y={610} xs={X8} max={8} end={L4} />
      <Say x={150} y={165} start={a(1, 0.42)} size={50} color={C.ink}>step 1: <span style={{ color: GRN }}>6 sets</span></Say>
      <Say x={150} y={230} start={a(1, 0.78)} size={50} color={C.ink}>step 2: <span style={{ color: GRN }}>4 sets</span></Say>
      <Say x={150} y={295} start={a(2, 0.5)} size={50} color={C.ink}>step 3: <span style={{ color: GRN }}>2 sets</span></Say>
      <Say x={150} y={360} start={a(2, 0.62)} size={50} color={C.ink}>step 4: <span style={{ color: ERR }}>needs a 9</span></Say>
      <Vis a={L4}>
        <Eq x={150} y={440} start={a(3, 0.1)} tex="6 + 4 + 2 = 12 \text{ sets}" size={64} />
        <Eq x={150} y={560} start={a(3, 0.5)} tex="12 \times 6 = 72 \text{ rolls}" size={64} />
      </Vis>
      <Confetti x={1590} y={420} start={end5 - 24} seed={9} />
      <Vis a={a(4, 0.02)}>
        <Eq x={950} y={440} start={a(4, 0.1)} tex="72 + 8 = 80" size={72} />
        <Say x={950} y={560} start={a(4, 0.22)} size={44} color={C.muted}>1 1 1 … 8 8 8</Say>
        <Eq x={950} y={640} start={a(4, 0.45)} tex="\dfrac{80}{512} = \dfrac{80 \div 16}{512 \div 16}" size={56} />
        <Card x={1380} y={150} w={420} start={a(4, 0.8)} color={C.green} style={{ fontSize: 80, fontWeight: 900, textAlign: 'center', padding: '18px 10px 10px', background: '#e3f7ea' }}>
          <Tex tex="\dfrac{5}{32}" size={96} />
        </Card>
      </Vis>
      <Chime at={end5} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = ['sort the dice', 'check every step size', "don't forget step 0"];
  return (
    <Bg>
      {steps.map((s, i) => (
        <Card key={i} x={160} y={170 + i * 112} w={1600} start={at(scene, 0, 0.1 + 0.25 * i)} style={{ fontSize: 54, fontWeight: 800, padding: '8px 30px', display: 'flex', gap: 24, alignItems: 'center' }}>
          <span style={{ width: 28, height: 28, borderRadius: '50%', background: [GRN, VIO, AMB][i], flex: '0 0 auto' }} />
          {s}
        </Card>
      ))}
      <Card x={160} y={560} w={780} start={at(scene, 1, 0.1)} color={GRN} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '14px 10px', height: 200 }}>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginBottom: 14 }}>
          {[2, 4, 6].map((n, i) => <span key={i} style={{ background: DC[i], color: '#fff', borderRadius: 14, width: 64, height: 64, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>{n}</span>)}
        </div>
        3 different numbers: <span style={{ color: DARKG }}>6 ways</span>
      </Card>
      <Card x={980} y={560} w={780} start={at(scene, 1, 0.55)} color={VIO} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '14px 10px', height: 200 }}>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginBottom: 14 }}>
          {[5, 5, 5].map((n, i) => <span key={i} style={{ background: DC[i], color: '#fff', borderRadius: 14, width: 64, height: 64, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>{n}</span>)}
        </div>
        3 of a kind: <span style={{ color: VIO }}>1 way</span>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Grab three dice and try it!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-sets': SolSets,
  'sol1-orders': SolOrders,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: three dice and the sorted step chain ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Better than', <span key="a">1 in <span style={{ color: ERR }}>6</span>?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {[[4, 130], [2, 340], [6, 550]].map(([v, x], i) => <Die key={i} x={x} y={170} s={190} v={v} color={DC[i]} />)}
      {[2, 4, 6].map((n, i) => (
        <g key={i}>
          <rect x={[130, 340, 550][i] - 54} y={400} width={108} height={108} rx={28} fill="#fff" stroke={DARKG} strokeWidth={8} />
          <text x={[130, 340, 550][i]} y={456} fill={C.ink} fontSize={78} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{n}</text>
        </g>
      ))}
      {[235, 445].map((x, i) => <text key={i} x={x} y={454} fill={DARKG} fontSize={44} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">+2</text>)}
    </svg>
  </ThumbFrame>
);
