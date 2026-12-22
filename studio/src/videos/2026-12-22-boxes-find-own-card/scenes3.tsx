import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BoxRow, type BoxSt, Card, CHIME, EX, IntroStrip, Jump, L, Lbl, TICK, TexRow, bx, win } from './parts';

// ============================================================ surprise
const PLACEMENTS: { p: number[]; good: number; t: [number, number] }[] = [
  { p: [1, 2, 3], good: 3, t: [1, 0.2] },
  { p: [1, 3, 2], good: 3, t: [1, 0.62] },
  { p: [2, 1, 3], good: 3, t: [2, 0.05] },
  { p: [3, 2, 1], good: 3, t: [2, 0.22] },
  { p: [2, 3, 1], good: 0, t: [2, 0.6] },
  { p: [3, 1, 2], good: 0, t: [2, 0.78] },
];
export const Surprise: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gridOut = 1 - ease(f, L(scene, 4, 0), 10);
  return (
    <>
      {gridOut > 0 && (
        <div style={{ opacity: gridOut }}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            {PLACEMENTS.map((c, k) => {
              const col = k % 3, row = Math.floor(k / 3);
              const x = 90 + col * 310, y = 130 + row * 250;
              const appear = ease(f, L(scene, 0, 0.35 + k * 0.08), 12);
              const tagT = L(scene, c.t[0], c.t[1]);
              const tg = pop(f, tagT, 30);
              const loop = c.good === 0;
              return (
                <g key={k} opacity={appear}>
                  <rect x={x} y={y} width={290} height={230} rx={22} fill="#fff" stroke={tg > 0.5 && loop ? C.red : C.line} strokeWidth={5} />
                  {c.p.map((card, j) => (
                    <g key={j}>
                      <rect x={x + 22 + j * 84} y={y + 70} width={76} height={80} rx={12} fill="#f3f0ff" stroke={C.violet} strokeWidth={4} />
                      <text x={x + 22 + j * 84 + 38} y={y + 124} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.violet}>{card}</text>
                      <text x={x + 22 + j * 84 + 38} y={y + 196} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{j + 1}</text>
                    </g>
                  ))}
                  <text x={x + 22} y={y + 52} fontSize={36} fontWeight={800} fill={C.muted}>{c.p.join(' ')}</text>
                  {tg > 0.02 && (
                    <g transform={`translate(${x + 246} ${y + 44}) scale(${tg})`}>
                      <circle r={34} fill={loop ? C.red : C.green} />
                      <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{c.good}</text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
          <Lbl x={90} y={650} start={L(scene, 0, 0.7)} size={44} color={C.muted} w={920}>purple = card · grey = box number</Lbl>
          <TexRow x={1060} y={140} tex={'3+3\\times3=12'} size={72} start={L(scene, 3, 0.25)} />
          <TexRow x={1060} y={290} tex={'\\dfrac{12}{6}=2'} size={84} start={L(scene, 3, 0.62)} color={C.green} />
        </div>
      )}
      <Lbl x={960} y={110} w={1600} align="center" start={L(scene, 4, 0.1)} size={56} color={C.violet}>with <b><i>n</i></b> boxes (n = number of boxes)</Lbl>
      <TexRow x={960} y={220} w={1800} tex={'\\dfrac1n+\\dfrac{n-1}{n}\\cdot\\dfrac1{n-1}=\\dfrac1n+\\dfrac1n'} size={64} start={L(scene, 4, 0.3)} />
      <TexRow x={960} y={420} w={800} tex={'n\\times\\dfrac2n=2'} size={96} start={L(scene, 5, 0.25)} box={C.green} />
      <IntroStrip x={150} y={740} scale={0.8} start={L(scene, 5, 0.55)} />
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; start: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, letter, val, start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.red}`, borderRadius: 26, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', overflow: 'hidden' }}>
      <div style={{ background: C.red, color: '#fff', fontSize: 46, fontWeight: 900, padding: '6px 26px', whiteSpace: 'nowrap' }}>Choice {letter}: {val}</div>
      {children}
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardA = L(scene, 0, 0.05), cardC = L(scene, 1, 0.05), cardD = L(scene, 2, 0.05), cardE = L(scene, 4, 0.05);
  const boxes: BoxSt[] = range(8).map(() => ({ appT: L(scene, 4, 0) }));
  const chain = [0, 3, 4, 7, 6]; // 1 -> 4 -> 5 -> 8 -> 7 -> (1)
  const g = { x0: 150, step: 92, y: 715, size: 76 };
  chain.forEach((b, k) => {
    boxes[b].cards = [{ n: EX[b], openT: L(scene, 4, 0.12 + k * 0.15) }];
    boxes[b].appT = L(scene, 4, 0);
  });
  const arrows: [number, number][] = [[0, 3], [3, 4], [4, 7], [7, 6], [6, 0]];
  const cross = ease(f, L(scene, 0, 0.7), 10);
  return (
    <>
      <TrapCard x={110} y={100} w={560} h={340} letter="A" val="1" start={cardA}>
        <div style={{ padding: '10px 26px', fontSize: 42, fontWeight: 800, lineHeight: 1.25 }}>home boxes only<br /><span style={{ color: C.muted }}>misses the swaps</span></div>
        <svg width={520} height={150} viewBox="0 0 520 150" style={{ marginTop: -10 }}>
          <rect x={150} y={10} width={80} height={80} rx={14} fill="#fff" stroke="#c9cfdd" strokeWidth={5} />
          <rect x={290} y={10} width={80} height={80} rx={14} fill="#fff" stroke="#c9cfdd" strokeWidth={5} />
          <path d="M190 94 Q260 170 330 94" stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" />
          <g opacity={cross}><path d="M215 60 L305 140 M305 60 L215 140" stroke={C.red} strokeWidth={12} strokeLinecap="round" /></g>
        </svg>
      </TrapCard>
      <TrapCard x={690} y={100} w={540} h={340} letter="C" val="3" start={cardC}>
        <div style={{ padding: '10px 26px', fontSize: 42, fontWeight: 800, lineHeight: 1.25 }}>one home box counted twice</div>
        <div style={{ textAlign: 'center', marginTop: 4, color: C.red }}><Tex tex={'1+1+1=3'} size={64} /></div>
      </TrapCard>
      <TrapCard x={1250} y={100} w={560} h={340} letter="D" val="4" start={cardD}>
        <div style={{ padding: '10px 26px', fontSize: 42, fontWeight: 800, lineHeight: 1.25 }}>each box good half the time?</div>
        <TexRow x={280} y={165} w={560} tex={'8\\times\\dfrac12=4'} size={64} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.35)} color={C.red} />
        <TexRow x={280} y={165} w={560} tex={'8\\times\\dfrac14=2'} size={64} start={L(scene, 3, 0.55)} color={C.green} />
      </TrapCard>
      <TrapCard x={110} y={455} w={1700} h={395} letter="E" val="8" start={cardE}>
        <div style={{ position: 'absolute', left: 960, top: 80, width: 700, fontSize: 48, fontWeight: 800 }}>
          <Lbl x={0} y={0} w={700} start={L(scene, 4, 0.7)} size={48} color={C.green}>keep going → home ✓</Lbl>
          <Lbl x={0} y={110} w={700} start={L(scene, 5, 0.3)} size={60} color={C.red} weight={900}>5 opens &gt; 2 ✗</Lbl>
          <Lbl x={0} y={200} w={700} start={L(scene, 5, 0.3)} size={44} color={C.muted}>a good box needs just 2</Lbl>
        </div>
      </TrapCard>
      <BoxRow g={g} boxes={boxes} />
      {arrows.map(([a, b], k) => (
        <Jump key={k} g={g} a={a} b={b} toCard start={L(scene, 4, 0.25 + k * 0.15)} width={6} color={C.violet} />
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {chain.map((b, k) => {
          const p = pop(f, L(scene, 5, 0.1 + k * 0.1), 30);
          return p > 0.02 && (
            <g key={k} transform={`translate(${bx(g, b)} ${g.y + g.size + 30}) scale(${p})`}>
              <circle r={25} fill={k === 4 ? C.red : C.violet} />
              <text y={16} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{k + 1}</text>
            </g>
          );
        })}
      </svg>
    </>
  );
};

// ============================================================ variant
const G9 = { n: 9, x0: 140, step: 100, y: 330, size: 84 };
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <BoxRow g={G9} boxes={range(9).map(() => ({}))} />
    <Card x={140} y={500} w={1500} size={50} start={L(scene, 0, 0.2)}>9 boxes, 9 cards, placed at random. Start at box <i>k</i> and follow the cards.</Card>
    <Card x={140} y={640} w={1500} size={54} start={L(scene, 1, 0.1)} color={C.violet}>lucky = card <i>k</i> within 3 opens</Card>
    <Lbl x={140} y={780} start={L(scene, 1, 0.5)} size={50} color={C.muted} w={1500}>open 1 → open 2 → open 3</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={150} w={1180} size={48} start={0} color={C.violet}>
      9 boxes, 9 cards at random.
      <div style={{ marginTop: 8 }}>Box <i>k</i> is lucky if card <i>k</i> turns up within 3 opens.</div>
      <div style={{ marginTop: 8 }}><b>Expected number of lucky boxes?</b></div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { y: number; label: string; tex: string; t: number }[] = [
    { y: 130, label: 'open 1', tex: '\\dfrac19', t: L(scene, 0, 0.35) },
    { y: 330, label: 'open 2', tex: '\\dfrac89\\cdot\\dfrac18=\\dfrac19', t: L(scene, 1, 0.35) },
    { y: 530, label: 'open 3', tex: '\\dfrac89\\cdot\\dfrac78\\cdot\\dfrac17=\\dfrac19', t: L(scene, 2, 0.4) },
  ];
  const root = ease(f, L(scene, 0, 0.05), 12);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {rows.map((r, i) => {
          const o = ease(f, r.t - 8, 12);
          return o > 0 && <path key={i} d={`M300 430 C340 430 330 ${r.y + 55} 380 ${r.y + 55}`} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" opacity={o} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 90, top: 380, width: 210, height: 100, borderRadius: 24, background: C.violetSoft, border: `5px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: root }}>lucky?</div>
      {rows.map((r, i) => (
        <div key={i}>
          <Lbl x={390} y={r.y + 28} start={r.t - 6} size={50} color={C.violet} w={230}>{r.label}</Lbl>
          <TexRow x={640} y={r.y} tex={r.tex} size={64} start={r.t} />
        </div>
      ))}
      <Lbl x={640} y={700} start={L(scene, 2, 0.75)} size={44} color={C.muted} w={900}>7/8 = miss card k again</Lbl>
      <TexRow x={1330} y={130} tex={'3\\times\\dfrac19=\\dfrac39'} size={68} start={L(scene, 3, 0.55)} />
      <TexRow x={1330} y={330} tex={'9\\times\\dfrac39=3'} size={88} start={L(scene, 4, 0.5)} box={C.green} color={C.green} />
      <Sequence from={L(scene, 4, 0.82)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={210} y={170} w={1500} size={62} start={L(scene, 0, 0.1)} color={C.violet}>
      Expected count = add up each item's <b style={{ color: C.violet }}>chance</b>
    </Card>
    <Card x={210} y={430} w={1500} size={62} start={L(scene, 1, 0.1)} color={C.green}>
      It works even when the items affect each other
    </Card>
    <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);
void [win, Jump];
