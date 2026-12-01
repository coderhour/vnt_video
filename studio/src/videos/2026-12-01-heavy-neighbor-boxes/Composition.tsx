import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { CHIME, CHOICES, Card, Chime, Chip, Cross, type BoxS, type EdgeS, Figure, GREY, POS4, POS5, Say, SLUG, Tag, TICK, TRow, TexAt, gr, rd, vi } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const PX = 1000; // right panel left edge
const TINT = '#e6e1ff';
const TINTG = '#d6f5e7';
const Q_TEXT = 'Five boxes numbered 1, 2, 3, 4, 5 are arranged in a circle in that order, so box 5 is next to box 1. In how many ways can 10 identical balls be placed into the boxes so that every two neighboring boxes together contain at most 6 balls?';

/** Edge states: map of edge index -> state. */
const E = (n: number, m: Partial<Record<number, EdgeS>>): EdgeS[] => range(n).map((i) => m[i] ?? {});
const B = (n: number, m: Record<number, BoxS>): BoxS[] => range(n).map((i) => m[i] ?? { n: null });
const red = (o: number, tag = '7+', tagO = o): EdgeS => ({ c: C.red, o, tag, tagO });
const hingeEdges = (k: number, o: number, n = 5, tag = '7+') => ({ [(k + n - 1) % n]: red(o, tag), [k]: red(o, tag) });

const Balls: React.FC<{ start: number; n?: number }> = ({ start, n = 10 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {range(n).map((i) => {
        const p = pop(f, start + i * 3);
        if (p <= 0.02) return null;
        return <circle key={i} cx={520 + ((i % 5) - 2) * 56} cy={410 + Math.floor(i / 5) * 62} r={24 * Math.min(p, 1.1)} fill={C.primary} />;
      })}
    </g>
  );
};

const Hull: React.FC<{ o: number }> = ({ o }) => (
  <polygon points="195,280 355,280 785,570 785,745 255,745 195,440" fill={C.violetSoft} stroke={C.violet} strokeWidth={6} strokeDasharray="16 12" strokeLinejoin="round" opacity={o} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.55);
  const t2 = at(scene, 1, 0.1);
  const o1 = ease(f, t1, 12);
  const ring = ease(f, t2, 12);
  return (
    <Bg>
      <Stage>
        <Figure
          edges={E(5, { 0: red(o1), 1: red(o1) })}
          boxes={B(5, { 0: { n: 1 }, 1: { n: 6, ring }, 2: { n: 1 }, 3: { n: 1 }, 4: { n: 1 } })}
        />
      </Stage>
      <Say x={1440} y={190} start={0} size={96} color={C.ink}>10 balls</Say>
      <Say x={1440} y={330} start={t1} size={56} color={C.red}>two pairs overloaded</Say>
      <TexAt x={1440} y={420} start={t1 + 6} tex={rd('1+6=7 \\quad 6+1=7')} size={60} center />
      <Say x={1440} y={560} start={t2} size={56} color={C.violet}>they share box 2</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 4);
  const pl = ease(f, at(scene, 0, 0.55), 8) * (1 - ease(f, at(scene, 1, 0), 10));
  return (
    <Bg>
      <Stage>
        <Figure edges={E(5, { 4: { c: C.violet, o: pl * (0.5 + 0.5 * pulse), w: 22 } })} boxes={B(5, {})} />
        <Balls start={at(scene, 1, 0.35)} />
      </Stage>
      <Card x={PX} y={115} w={880} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3, padding: '18px 28px' }}>
        Five boxes numbered 1, 2, 3, 4, 5 are arranged in a circle in that order, so box 5 is next to <Mark on={at(scene, 0, 0.55)}>box 1</Mark>. In how many ways can{' '}
        <Mark on={at(scene, 1, 0.4)}>10 identical balls</Mark> be placed into the boxes so that every two neighboring boxes together contain{' '}
        <Mark on={at(scene, 2, 0.3)}>at most 6 balls</Mark>?
      </Card>
      <div style={{ position: 'absolute', left: PX, top: 590, width: 880, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {CHOICES.map((c, i) => {
          const t = i < 3 ? at(scene, 3, 0.1 + i * 0.3) : at(scene, 4, 0.05 + (i - 3) * 0.45);
          return (
            <div key={i} style={{ ...fadeUp(f, t, 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Tag x={1440} y={745} start={at(scene, 5, 0.05)} color={C.violet} size={46}>Hi, I'm Vantee.</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = ['1-2', '2-3', '3-4', '4-5', '5-1'];
  const t = (i: number) => at(scene, 1, 0.34 + i * 0.12);
  const pulse = (i: number) => ease(f, t(i), 8);
  const z = ease(f, at(scene, 0, 0.6), 12);
  return (
    <Bg>
      <Stage>
        <Figure
          edges={E(5, Object.fromEntries(L.map((l, i) => [i, { c: C.violet, w: 16, o: pulse(i), label: l, labelO: pulse(i) } as EdgeS])))}
          boxes={B(5, { 0: { n: 3 }, 1: { n: 0, ring: z, ringC: C.amber }, 2: { n: 2 }, 3: { n: 4 }, 4: { n: 1 } })}
        />
      </Stage>
      <Say x={PX} y={180} start={at(scene, 0, 0.05)} size={46} align="left">Identical: only the counts matter</Say>
      <Say x={PX} y={290} start={at(scene, 0, 0.55)} size={46} align="left" color={C.amber}>A box may hold 0 balls</Say>
      <Say x={PX} y={440} start={at(scene, 1, 0.05)} size={56} align="left" color={C.violet}>5 neighbor pairs:</Say>
      <TexAt x={PX} y={520} start={at(scene, 1, 0.3)} tex={vi('1\\text{-}2,\\; 2\\text{-}3,\\; 3\\text{-}4,\\; 4\\text{-}5,\\; 5\\text{-}1')} size={56} />
    </Bg>
  );
};

// ---------- pause ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; five: boolean }> = ({ scene, five }) => (
  <Bg>
    <Stage>
      <Figure pos={five ? POS5 : POS4} edges={E(five ? 5 : 4, {})} boxes={B(five ? 5 : 4, {})} />
    </Stage>
    <Card x={PX} y={115} w={880} start={0} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
      {five ? <>10 balls, 5 boxes in a circle.<br />Every neighbor pair: at most 6.</> : <>8 balls, 4 boxes in a circle.<br />Every neighbor pair: at most 5.</>}
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={610} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} five />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} five={false} />;

// ---------- sol1-total ----------
const SLOTS = 'oo|ooo||oooo|o';
const SlotRow: React.FC<{ y: number; start: number; barsAt: number }> = ({ y, start, barsAt }) => {
  const f = useCurrentFrame();
  let bi = 0;
  let ki = 0;
  return (
    <g>
      {[...SLOTS].map((c, i) => {
        const x = 1030 + i * 58;
        if (c === 'o') {
          const p = pop(f, start + ki++ * 3);
          return p > 0.02 ? <circle key={i} cx={x} cy={y} r={20 * Math.min(p, 1.1)} fill={C.primary} /> : null;
        }
        const o = ease(f, barsAt + bi++ * 6, 10);
        return <rect key={i} x={x - 6} y={y - 36} width={12} height={72} rx={5} fill={C.violet} opacity={o} />;
      })}
    </g>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const heavy = ease(f, at(scene, 3, 0.55), 12);
  const rule = ease(f, at(scene, 4, 0.2), 12);
  return (
    <Bg>
      <Stage>
        <Figure
          edges={E(5, { 0: red(heavy) })}
          boxes={B(5, { 2: { n: null, fill: rule > 0.5 ? TINT : undefined }, 3: { n: null, fill: rule > 0.5 ? TINT : undefined }, 4: { n: null, fill: rule > 0.5 ? TINT : undefined } })}
        />
        <SlotRow y={290} start={at(scene, 1, 0.45)} barsAt={at(scene, 1, 0.65)} />
      </Stage>
      <Say x={PX} y={130} start={at(scene, 0, 0.5)} size={52} align="left">count all  −  count bad</Say>
      <Say x={1430} y={335} start={at(scene, 1, 0.8)} size={48} color={C.muted}>14 spots, 4 dividers</Say>
      <TexAt x={PX} y={400} start={at(scene, 2, 0.35)} tex={'\\binom{14}{4} = 1001'} size={64} />
      <Chip start={at(scene, 2, 0.8)}>total 1001</Chip>
      <Say x={PX} y={540} start={at(scene, 3, 0.3)} size={50} align="left" color={C.red}>heavy pair = 7 or more balls</Say>
      <Card x={PX} y={640} w={860} start={at(scene, 4, 0.15)} color={C.violet} style={{ padding: '14px 26px' }}>
        <div style={{ fontSize: 46, fontWeight: 800 }}>heavy pair → outside boxes hold ≤ 3</div>
        <Tex tex="10 - 7 = 3" size={52} />
      </Card>
      {rule > 0.5 && <Tag x={520} y={500} start={at(scene, 4, 0.3)} size={48}>3, 4, 5: ≤ 3</Tag>}
    </Bg>
  );
};

// ---------- sol1-pair ----------
const PairTable: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const rows: [string, string, string, string][] = [['0', '1', '11', '11'], ['1', '3', '10', '30'], ['2', '6', '9', '54'], ['3', '10', '8', '80']];
  const op = (s: string, h = false) => (h ? '' : <span style={{ color: C.muted }}>{s}</span>);
  const cols = (r: string[], h = false) => [
    { x: 0, w: 90, node: r[0] }, { x: 100, w: 150, node: r[1] }, { x: 250, w: 50, node: op('×', h) },
    { x: 300, w: 150, node: r[2] }, { x: 450, w: 50, node: op('=', h) }, { x: 500, w: 170, node: r[3] },
  ];
  return (
    <>
      <TRow x={PX} y={200} start={at(scene, 0, 0.5)} head cols={cols(['r', 'ways', 'splits', 'product'], true)} />
      {rows.map((r, i) => (
        <TRow key={i} x={PX} y={285 + i * 85} start={at(scene, 1 + i, 0.5)} cols={cols(r)} />
      ))}
    </>
  );
};

const Sol1Pair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hull = ease(f, at(scene, 0, 0.5), 14);
  const rowFor = (i: number) => (f >= at(scene, 1 + i, 0.3) && f < at(scene, 2 + i, 0.3) ? i : -1);
  void rowFor;
  return (
    <Bg>
      <Stage>
        <Hull o={hull} />
        <Figure edges={E(5, { 0: red(1) })} boxes={B(5, { 2: { n: null }, 3: { n: null }, 4: { n: null } })} />
      </Stage>
      <Say x={520} y={490} start={at(scene, 0, 0.5)} size={52} color={C.violet}>r balls</Say>
      <Chip start={0}>{f > at(scene, 6, 0.6) ? '1001 − 875' : 'total 1001'}</Chip>
      <PairTable scene={scene} />
      <TexAt x={PX} y={645} start={at(scene, 5, 0.3)} tex={'11+30+54+80 = 175'} size={62} />
      <TexAt x={PX} y={735} start={at(scene, 6, 0.4)} tex={`5 \\times 175 = ${rd('875')}`} size={62} />
    </Bg>
  );
};

// ---------- sol1-hinge ----------
const Sol1Hinge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 3, 0);
  const span = at(scene, 3, 1) - a;
  const k = Math.min(4, Math.max(0, Math.floor(((f - a) / span) * 5)));
  const inFlash = f >= a && f < at(scene, 4, 0);
  const l0 = ease(f, at(scene, 0, 0.5), 10) * (1 - ease(f, at(scene, 1, 0), 8));
  const l1 = ease(f, at(scene, 1, 0.2), 10) * (1 - ease(f, at(scene, 2, 0), 8));
  const hOn = ease(f, at(scene, 2, 0.35), 12) * (1 - ease(f, a, 6));
  const h4 = ease(f, at(scene, 4, 0.1), 10);
  const fl = inFlash ? ease(f, a + (k * span) / 5, 6) : 0;
  const fe = hingeEdges(k, fl);
  const hold = ease(f, at(scene, 2, 0.35), 12) * (1 - ease(f, a, 6)) + h4;
  const t5 = ease(f, at(scene, 5, 0.1), 12) * (1 - ease(f, at(scene, 6, 0), 10));
  const t6 = ease(f, at(scene, 6, 0.1), 12);
  const edges = E(5, {
    ...(f < at(scene, 1, 0) ? { 0: red(l0), 1: red(l0) } : {}),
    ...(f >= at(scene, 1, 0) && f < at(scene, 2, 0) ? { 0: red(l1), 2: red(l1, '7+') } : {}),
    ...(f >= at(scene, 2, 0) && f < a ? hingeEdges(1, hOn) : {}),
    ...(inFlash ? fe : {}),
    ...(f >= at(scene, 4, 0) ? hingeEdges(1, h4) : {}),
  });
  const ring = (i: number) => (inFlash ? (k === i ? fl : 0) : i === 1 ? hold : 0);
  const tint = (on: boolean) => (on ? TINT : undefined);
  const boxes = B(5, {
    0: { n: null, ring: ring(0), fill: tint(t5 > 0.4) },
    1: { n: null, ring: ring(1) },
    2: { n: null, ring: ring(2), fill: tint(t6 > 0.4) },
    3: { n: null, ring: ring(3), fill: tint(t5 > 0.4 || t6 > 0.4) },
    4: { n: null, ring: ring(4), fill: tint(t5 > 0.4 || t6 > 0.4) },
  });
  return (
    <Bg>
      <Stage>
        <Figure edges={edges.map((e, i) => (f >= at(scene, 1, 0) && f < at(scene, 2, 0) && (i === 0 || i === 2) ? { ...e, tagO: 0, cross: l1 } : e))} boxes={boxes} />
      </Stage>
      <Say x={PX} y={130} start={at(scene, 0, 0.1)} size={52} align="left" color={C.red} o={1 - ease(f, at(scene, 1, 0), 8)}>two heavy pairs: subtracted twice!</Say>
      <div style={{ opacity: ease(f, at(scene, 1, 0.3), 8) * (1 - ease(f, at(scene, 2, 0), 8)) }}>
        <TexAt x={PX} y={200} start={at(scene, 1, 0.3)} tex={rd('7 + 7 = 14 > 10')} size={74} />
        <Cross x={1700} y={240} start={at(scene, 1, 0.5)} size={70} />
      </div>
      <Tag x={1440} y={160} start={at(scene, 2, 0.5)} color={C.violet} size={48} o={1 - ease(f, at(scene, 3, 0), 8)}>hinge: 2 heavy pairs, 1 shared box</Tag>
      <Say x={PX} y={150} start={at(scene, 3, 0.1)} size={52} align="left" color={C.violet} o={1 - ease(f, at(scene, 4, 0), 8)}>5 hinges: one per middle box</Say>
      <Say x={PX} y={150} start={at(scene, 4, 0.1)} size={52} align="left" color={C.violet} o={1 - ease(f, at(scene, 5, 0), 8)}>hinge around box 2</Say>
      <TexAt x={PX} y={150} start={at(scene, 5, 0.35)} tex={'\\text{boxes } 1, 4, 5 \\text{ hold} \\le 3'} size={62} />
      <TexAt x={PX} y={240} start={at(scene, 6, 0.35)} tex={'\\text{boxes } 3, 4, 5 \\text{ hold} \\le 3'} size={62} />
      <Tag x={1230} y={350} start={at(scene, 6, 0.5)} color={C.violet} size={48}>box 2: the rest</Tag>
    </Bg>
  );
};

// ---------- sol1-hinge-count ----------
const Sol1HingeCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x3 = ease(f, at(scene, 4, 0.5), 10);
  const op = (s: string, h = false) => (h ? '' : <span style={{ color: C.muted }}>{s}</span>);
  const rows: [string, string, string, string, number][] = [
    ['0', '1', '(4 × 4)', '16', at(scene, 0, 0.6)],
    ['1', '2', '(3 × 3)', '18', at(scene, 1, 0.7)],
    ['2', '3', '(2 × 2)', '12', at(scene, 2, 0.25)],
    ['3', '4', '(1 × 1)', '4', at(scene, 2, 0.65)],
  ];
  const cols = (r: string[], h = false) => [
    { x: 0, w: 70, node: r[0] }, { x: 70, w: 170, node: r[1] }, { x: 240, w: 50, node: op('×', h) }, { x: 290, w: 240, node: r[2] }, { x: 530, w: 50, node: op('=', h) }, { x: 580, w: 130, node: r[3] },
  ];
  const three = f >= at(scene, 4, 0.1);
  const edges = three ? E(5, { 0: { c: C.red, o: 1, tag: '7+', tagO: 0, cross: x3 }, 1: red(1), 2: { c: C.red, o: 1, tagO: 0, cross: x3 } }) : E(5, hingeEdges(1, 1));
  return (
    <Bg>
      <Stage>
        <Figure
          edges={edges}
          boxes={B(5, { 1: { n: null, ring: three ? 0 : 1 }, 3: { n: null, fill: TINTG }, 4: { n: null, fill: TINTG } })}
        />
      </Stage>
      <Tag x={520} y={470} start={0} color={C.primary} size={46}>s balls</Tag>
      <Chip start={0}>1001 − 875</Chip>
      <TRow x={PX} y={200} start={0} head cols={cols(['s', 'ways 4,5', 'boxes 1,3', 'total'], true)} />
      {rows.map((r, i) => (
        <TRow key={i} x={PX} y={285 + i * 85} start={r[4]} cols={cols(r.slice(0, 4) as string[])} />
      ))}
      <TexAt x={PX} y={645} start={at(scene, 3, 0.3)} tex={`16+18+12+4 = ${vi('50')}`} size={62} />
      <Say x={PX} y={735} start={at(scene, 4, 0.1)} size={46} align="left" color={C.red}>3 heavy pairs? Two share no box: no!</Say>
    </Bg>
  );
};

// ---------- sol1-answer ----------
const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, at(scene, 0, 0.1), 12);
  const tEnd = at(scene, 2, 0.85);
  return (
    <Bg>
      <Stage>
        <Figure edges={E(5, {})} boxes={B(5, Object.fromEntries(range(5).map((i) => [i, { n: null, ring: o * (0.35 + 0.65 * (((f - i * 8) % 40) / 40)) }])))} />
        <Confetti x={1620} y={640} start={tEnd} seed={7} />
      </Stage>
      <Say x={PX} y={150} start={at(scene, 0, 0.1)} size={50} align="left" color={C.violet}>add back the hinges</Say>
      <TexAt x={PX} y={240} start={at(scene, 0, 0.5)} tex={`5 \\times 50 = ${vi('250')}`} size={68} />
      <TexAt x={PX} y={380} start={at(scene, 1, 0.3)} tex={`1001 - ${rd('875')} + ${vi('250')}`} size={68} />
      <TexAt x={PX} y={520} start={at(scene, 2, 0.3)} tex={`= ${gr('376')}`} size={110} />
      <Answer x={1640} y={640} value="E" start={tEnd} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Bin: React.FC<{ y: number; h: number; start: number; title: string; color: string; children: React.ReactNode }> = ({ y, h, start, title, color, children }) => (
  <Card x={PX} y={y} w={880} start={start} color={color} style={{ height: h, padding: '12px 24px' }}>
    <div style={{ fontSize: 46, fontWeight: 900, color, position: 'absolute', left: 24, top: 18 }}>{title}</div>
    {children}
  </Card>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h1 = ease(f, at(scene, 1, 0.1), 12);
  const p2 = ease(f, at(scene, 2, 0.2), 12) * (1 - ease(f, at(scene, 3, 0.9), 10));
  const o0 = ease(f, at(scene, 0, 0.3), 14);
  const rings = (i: number) => (i === 1 || i === 0 ? p2 : 0);
  const showAll = h1 * (1 - ease(f, at(scene, 2, 0), 10));
  return (
    <Bg>
      <Stage>
        <Figure
          edges={E(5, { 0: red(p2), ...(showAll > 0.01 ? hingeEdges(1, showAll) : {}) })}
          boxes={B(5, Object.fromEntries(range(5).map((i) => [i, { n: null, ring: Math.max(rings(i), i === 1 ? showAll : 0), ringC: C.violet }])))}
        />
      </Stage>
      <div style={{ opacity: o0 }}>
        <Bin y={120} h={115} start={at(scene, 0, 0.3)} title="one hinge" color={C.violet}>
          <TexAt x={300} y={18} start={at(scene, 1, 0.3)} tex={'5 \\times 50 = 250'} size={54} />
        </Bin>
        <Bin y={255} h={200} start={at(scene, 0, 0.4)} title="one pair" color={C.red}>
          <TexAt x={300} y={12} start={at(scene, 2, 0.5)} tex={'175 - 50 - 50 = 75'} size={54} />
          <TexAt x={300} y={92} start={at(scene, 3, 0.3)} tex={'5 \\times 75 = 375'} size={54} />
        </Bin>
      </div>
      <TexAt x={PX} y={480} start={at(scene, 4, 0.35)} tex={'250 + 375 = 625'} size={62} />
      <TexAt x={PX} y={570} start={at(scene, 5, 0.35)} tex={`1001 - 625 = ${gr('376')}`} size={72} />
      <Card x={PX} y={700} w={880} start={at(scene, 6, 0.3)} color={C.primary} style={{ padding: '10px 24px', fontSize: 42, fontWeight: 800, whiteSpace: 'nowrap' }}>
        Each bad case counted exactly once.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; tex: string; note: string }> = ({ y, start, tex, note }) => (
  <Card x={PX} y={y} w={880} start={start} color={C.red} style={{ padding: '8px 24px', height: 150, whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={50} />
    <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, marginTop: -4 }}>{note}</div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sB = ease(f, at(scene, 1, 0.3), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  const sC = ease(f, at(scene, 2, 0.35), 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const sD = ease(f, at(scene, 3, 0.35), 12);
  const cd = sC + sD;
  const greyAll = sC;
  const g = (i: number) => (i === 4 ? greyAll + sD : i === 0 ? greyAll : 0);
  const okRing = (i: number) => (i >= 1 && i <= 3 ? cd : i === 4 ? sD * 0 : 0);
  void okRing;
  const hingeRing = (i: number): BoxS => {
    // C: hinges around 5 and 1 are greyed (both use edge 5-1); D: only the one around 1 is greyed.
    const grey = i === 0 ? cd : i === 4 ? sC : 0;
    const on = i >= 1 && i <= 3 ? cd : i === 4 ? sD : 0;
    return { n: null, ring: on, ringGrey: grey, text: i < 5 && sB > 0.5 && (i === 3 || i === 4) ? undefined : undefined };
  };
  void g;
  const boxes = range(5).map((i): BoxS => {
    const b = hingeRing(i);
    if (sB > 0.01 && (i === 3 || i === 4)) return { n: 0, nO: sB, fill: TINTG };
    return b;
  });
  return (
    <Bg>
      <Stage>
        <Figure edges={E(5, { 4: { c: C.red, o: cd, w: 18 } })} boxes={boxes} />
      </Stage>
      <TrapCard y={120} start={at(scene, 0, 0.3)} tex={'\\textbf{A}\\; 1001 - 875 = 126'} note="never added back" />
      <TrapCard y={285} start={at(scene, 1, 0.3)} tex={'\\textbf{B}\\; 1001 - 875 + 5 \\times 16 = 206'} note="only the s = 0 row" />
      <TrapCard y={450} start={at(scene, 2, 0.3)} tex={'\\textbf{C}\\; 1001 - 875 + 3 \\times 50 = 276'} note="3 hinges: both with pair 5-1 missing" />
      <TrapCard y={615} start={at(scene, 3, 0.3)} tex={'\\textbf{D}\\; 1001 - 875 + 4 \\times 50 = 326'} note="4 hinges: one with pair 5-1 missing" />
    </Bg>
  );
};

// ---------- variant ----------
const VEdges = (o: number, m: Record<number, EdgeS> = {}) => E(4, Object.fromEntries(range(4).map((i) => [i, m[i] ?? { c: C.violet, w: 12, o, tag: '≤5', tagO: o }])));

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, at(scene, 1, 0.5), 12);
  return (
    <Bg>
      <Stage>
        <Figure pos={POS4} edges={VEdges(o)} boxes={B(4, {})} />
      </Stage>
      <Say x={PX} y={170} start={at(scene, 0, 0.5)} size={96} align="left">8 balls</Say>
      <Say x={PX} y={310} start={at(scene, 0, 0.3)} size={56} align="left" color={C.muted}>4 boxes in a circle</Say>
      <Say x={PX} y={430} start={at(scene, 1, 0.3)} size={60} align="left" color={C.violet}>every neighbor pair ≤ 5</Say>
    </Bg>
  );
};

// ---------- variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  const l2 = ease(f, at(scene, 2, 0.3), 12) * (1 - ease(f, at(scene, 3, 0), 10));
  const l3 = ease(f, at(scene, 3, 0.3), 12);
  const edges = E(4, {
    ...(f < at(scene, 2, 0) ? { 0: red(l1, '6+'), 2: { ...red(l1, '6+'), tagO: 0, cross: l1 } } : {}),
    ...(f >= at(scene, 2, 0) && f < at(scene, 3, 0) ? { 0: red(l2, '6+') } : {}),
    ...(f >= at(scene, 3, 0) ? { 0: red(l3, '6+'), 1: red(l3, '6+') } : {}),
  });
  if (f < at(scene, 2, 0) && edges[0]) edges[0] = { ...edges[0], tagO: 0, cross: l1 };
  return (
    <Bg>
      <Stage>
        <Figure pos={POS4} edges={edges} boxes={B(4, { 1: { n: null, ring: l3 }, 3: { n: null, fill: f >= at(scene, 3, 0.3) ? TINT : undefined } })} />
      </Stage>
      <TexAt x={PX} y={115} start={at(scene, 0, 0.4)} tex={'\\binom{11}{3} = 165'} size={60} />
      <TexAt x={PX} y={200} start={at(scene, 1, 0.3)} tex={rd('6 + 6 = 12 > 8')} size={60} />
      <Cross x={1560} y={232} start={at(scene, 1, 0.45)} size={56} />
      <TexAt x={PX} y={285} start={at(scene, 1, 0.65)} tex={'\\text{outside} \\le 2'} size={60} />
      <TexAt x={PX} y={375} start={at(scene, 2, 0.3)} tex={'9 + 8 \\times 2 + 7 \\times 3 = 46'} size={60} />
      <TexAt x={PX} y={455} start={at(scene, 2, 0.75)} tex={`4 \\times 46 = ${rd('184')}`} size={60} />
      <TexAt x={PX} y={545} start={at(scene, 3, 0.2)} tex={'9 + 4 + 1 = 14'} size={60} />
      <TexAt x={PX} y={625} start={at(scene, 3, 0.65)} tex={`4 \\times 14 = ${vi('56')}`} size={60} />
      <TexAt x={PX} y={715} start={at(scene, 4, 0.55)} tex={`165 - 184 + 56 = ${gr('37')}`} size={78} />
      <Chime start={at(scene, 4, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; n?: number; children: React.ReactNode }> = ({ y, start, n, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 230, top: y, width: 1460, minHeight: 150, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 36, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: C.primary, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</div>
      <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={200} start={at(scene, 0, 0.1)} n={1}>Count the bad cases, then add back only the overlaps that can really happen.</RecapRow>
    <RecapRow y={430} start={at(scene, 1, 0.1)} n={2}>Ten balls: only pairs that share a box can both be heavy.</RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Sol1Total,
  'sol1-pair': Sol1Pair,
  'sol1-hinge': Sol1Hinge,
  'sol1-hinge-count': Sol1HingeCount,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88 }}>Overloaded</span>, <span key="b" style={{ color: C.red }}>Twice?</span>]}>
    <svg viewBox="150 95 740 700" style={{ width: '100%', height: '100%' }}>
      <Figure
        numbers={false}
        edges={E(5, { 0: red(1, '7+'), 1: red(1, '7+') })}
        boxes={B(5, { 0: { n: 1 }, 1: { n: 6, ring: 1 }, 2: { n: 1 }, 3: { n: 1 }, 4: { n: 1 } })}
      />
    </svg>
  </ThumbFrame>
);

void NUNITO;
void GREY;
void Q_TEXT;
void TexAt;
void gr;
void vi;
