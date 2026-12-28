import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, AM, Card, Chip, Choices, GR, Lbl, ON, OK, Parked, Pizza, PlainHalf, PU, RED, Svg, TexAt, TICK, Under, win, wf, tc } from './parts';

const L = at;
const EQ = String.raw`\dfrac{1}{a}+\dfrac{1}{b}+\dfrac{1}{c}=\dfrac{1}{2}`;

// ============================================================ intro: three slices of half a pizza
export const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Pizza ns={[3, 7, 42]} cx={960} cy={560} r={300} ghost labAt={[wf(scene, 0, 'three'), wf(scene, 0, 'seven'), wf(scene, 0, 'forty')]} />
      <TexAt x={960} y={34} start={ON} align="center" tex={String.raw`\dfrac{1}{3}+\dfrac{1}{7}+\dfrac{1}{42}=\dfrac{1}{2}`} size={72} />
    </>
  );
};

// ============================================================ question
const QText: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; marks?: boolean }> = ({ scene, marks }) => (
  <>
    <Ab x={150} y={160} start={ON} style={{ whiteSpace: 'normal', width: 1000, fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      How many{' '}
      {marks ? <Under on={wf(scene, 0, 'ordered')}>ordered triples</Under> : 'ordered triples'}{' '}
      (<i>a</i>, <i>b</i>, <i>c</i>) of{' '}
      {marks ? <Under on={wf(scene, 0, 'positive')}>positive integers</Under> : 'positive integers'} satisfy
    </Ab>
  </>
);
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = win(f, L(scene, 1, 0.1), L(scene, 2, 0.0));
  return (
    <>
      <Card x={100} y={130} w={1150} h={440} start={ON} />
      <QText scene={scene} marks />
      <Ab x={170} y={325} start={ON} style={{ border: `5px solid ${g > 0.3 ? PU : 'transparent'}`, borderRadius: 24, padding: '14px 24px', background: g > 0.3 ? '#f1eeff' : 'transparent' }}>
        <Tex tex={EQ} size={72} />
      </Ab>
      <PlainHalf cx={1560} cy={430} r={250} start={ON} q={1} />
      <Choices x={100} y={600} show={() => ON} glow={(i) => { const t = [wf(scene, 2, 'ten'), wf(scene, 2, 'thirty'), wf(scene, 2, 'forty three'), wf(scene, 2, 'forty five'), wf(scene, 2, 'forty six'), L(scene, 3, 0)]; return [t[i], t[i + 1]]; }} />
      <Chip x={1560} y={640} start={L(scene, 3, 0.1)} color={GR} align="center">Hi, I&apos;m Vantee.</Chip>
    </>
  );
};

// ============================================================ asked: three friends, ordered
const ANG = [80, 60, 40];
const QBand: React.FC<{ y: number }> = ({ y }) => (
  <>
    <Ab x={100} y={y} start={ON} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 700, whiteSpace: 'nowrap' }}>
      <span style={{ flexShrink: 0 }}>How many ordered triples (<i>a</i>, <i>b</i>, <i>c</i>) satisfy</span>
      <Tex tex={EQ} size={52} />
    </Ab>
    <Choices x={100} y={y + 145} show={() => ON} />
  </>
);
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, wf(scene, 1, 'swap'), 18); // friends 1 and 2 swap places
  const fx = [330, 500, 670];
  const ox = [fx[0] + (fx[1] - fx[0]) * sw, fx[1] + (fx[0] - fx[1]) * sw, fx[2]];
  const cols = [GR, PU, AM];
  const t0 = [wf(scene, 0, 'one over a'), wf(scene, 0, 'one over b'), wf(scene, 0, 'one over c')];
  return (
    <>
      <QBand y={120} />
      <PlainHalf cx={500} cy={725} r={320} start={ON} />
      <Pizza ns={[3, 7, 42]} angs={ANG} cx={500} cy={725} r={320} at={t0} letters={[String.raw`\dfrac{1}{a}`, String.raw`\dfrac{1}{b}`, String.raw`\dfrac{1}{c}`]} />
      <Svg>
        {[0, 1, 2].map((i) => {
          const o = ease(f, wf(scene, 0, 'three friends') + i * 6, 10);
          return (
            <g key={i} opacity={o}>
              <circle cx={ox[i]} cy={788} r={30} fill={cols[i]} />
            </g>
          );
        })}
      </Svg>
      <Chip x={1330} y={330} start={wf(scene, 1, 'ordered')} color={GR} size={72}>(3, 7, 42)</Chip>
      <Ab x={1330} y={460} start={wf(scene, 1, 'swap')} style={{ border: `5px solid ${PU}`, background: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, color: PU }}>(7, 3, 42)</Ab>
      <Lbl x={1330} y={600} start={wf(scene, 1, 'new')} size={56} color={C.ink}>2 different triples</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={100} y={150} start={ON} size={50} weight={700} style={{ whiteSpace: 'normal', width: 1100, lineHeight: 1.35 }}>
      How many ordered triples (<i>a</i>, <i>b</i>, <i>c</i>) of positive integers satisfy
    </Lbl>
    <TexAt x={100} y={300} start={ON} tex={EQ} size={72} />
    <Choices x={100} y={530} show={() => ON} />
    <PlainHalf cx={480} cy={830} r={170} start={ON} q={1} />
    <Countdown scene={scene} seconds={5} x={1450} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-sort
export const SolSort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tIn = L(scene, 0, 0.1), tSort = wf(scene, 0, 'sort');
  const chips = [
    { t: '(3, 7, 42)', x: 330, y: 300, r: -5 },
    { t: '(7, 3, 42)', x: 760, y: 380, r: 6 },
    { t: '(42, 3, 7)', x: 470, y: 500, r: -3 },
  ];
  const k = ease(f, tSort, 20);
  const tgt = { x: 770, y: 370 };
  const one = ease(f, tSort + 24, 10);
  return (
    <>
      {chips.map((c, i) => {
        const o = ease(f, tIn + i * 8, 10) * (1 - one);
        const x = c.x + (tgt.x - c.x) * k, y = c.y + (tgt.y - c.y) * k, r = c.r * (1 - k);
        return o > 0 ? (
          <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, opacity: o, border: `5px solid ${C.muted}`, borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, color: C.ink, background: '#fff', whiteSpace: 'nowrap' }}>{c.t}</div>
        ) : null;
      })}
      <Chip x={tgt.x} y={tgt.y} start={tSort + 24} color={GR} size={72}>(3, 7, 42)</Chip>
      <Lbl x={956} y={tgt.y + 120} start={tSort + 30} size={56} color={GR} align="center">sorted</Lbl>
      <TexAt x={960} y={620} start={L(scene, 1, 0.1)} align="center" tex={String.raw`a\le b\le c`} size={96} />
      <Parked start={wf(scene, 1, 'orders')} />
    </>
  );
};

// ============================================================ sol1-limit
export const SolLimit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const BX = 300, BW = 1200;
  const parts = [{ w: 0.46, c: GR, t: String.raw`\dfrac{1}{a}` }, { w: 0.32, c: PU, t: String.raw`\dfrac{1}{b}` }, { w: 0.22, c: AM, t: String.raw`\dfrac{1}{c}` }];
  const t0 = L(scene, 0, 0.3), t1 = L(scene, 1, 0.3);
  const e2 = L(scene, 2, 0.0);
  const k = 1 - ease(f, e2, 10);
  const half = wf(scene, 2, 'one over two');
  let acc = 0;
  const seven = (BW * 2) / 7;
  return (
    <>
      <Ab x={960} y={35} start={ON} align="center"><Tex tex={EQ} size={56} /></Ab>
      <Svg>
        <g opacity={k}>
          {f >= t0 - 20 && <rect x={BX} y={370} width={BW} height={80} rx={14} fill="#fff" stroke={C.ink} strokeWidth={5} opacity={ease(f, t0 - 20, 10)} />}
          {parts.map((p, i) => {
            const x = BX + acc * BW; acc += p.w;
            const o = ease(f, t0 + i * 22, 12);
            return o > 0 ? <rect key={i} x={x} y={370} width={p.w * BW} height={80} rx={14} fill={p.c} fillOpacity={0.45} stroke={p.c} strokeWidth={5} opacity={o} /> : null;
          })}
          {[0, 1, 2].map((i) => {
            const o = ease(f, t1 + i * 20, 12);
            return o > 0 ? <rect key={i} x={BX + i * seven} y={630} width={seven} height={80} rx={14} fill={[GR, PU, AM][i]} fillOpacity={0.45} stroke={[GR, PU, AM][i]} strokeWidth={5} opacity={o} /> : null;
          })}
          {f >= t1 && <rect x={BX} y={630} width={BW} height={80} rx={14} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, t1 - 10, 10)} />}
          {f >= t1 + 70 && <rect x={BX + 3 * seven} y={630} width={BW - 3 * seven} height={80} rx={14} fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={5} opacity={ease(f, t1 + 70, 12)} />}
        </g>
        {/* L2: one piece, 1/2, uses the whole bar */}
        {f >= half && <rect x={BX} y={370} width={BW} height={80} rx={14} fill={GR} fillOpacity={0.45} stroke={GR} strokeWidth={5} opacity={ease(f, half, 12)} />}
      </Svg>
      {parts.map((p, i) => <TexAt key={i} x={BX + (i === 0 ? 0.23 : i === 1 ? 0.62 : 0.89) * BW} y={210} start={t0 + i * 22} end={e2} tex={p.t} size={52} color={p.c} align="center" />)}
      <Lbl x={960} y={465} start={t0 + 70} end={t1} size={48} color={C.muted} align="center">a ≤ b ≤ c, so the green piece is the longest</Lbl>
      {[0, 1, 2].map((i) => <TexAt key={i} x={BX + (i + 0.5) * seven} y={496} start={t1 + i * 20} end={e2} tex={String.raw`\dfrac{1}{7}`} size={50} color={[GR, PU, AM][i]} align="center" />)}
      <TexAt x={1680} y={590} start={t1 + 80} end={e2} tex={String.raw`\dfrac{3}{7}<\dfrac{1}{2}`} size={56} color={RED} align="center" />
      <TexAt x={960} y={212} start={half} align="center" tex={String.raw`\dfrac{1}{2}`} size={56} color={GR} />
      <Lbl x={960} y={462} start={wf(scene, 2, 'whole')} end={wf(scene, 2, 'three')} size={48} color={RED} align="center">nothing left for b and c</Lbl>
      <Row2 scene={scene} />
      <Parked start={ON} />
    </>
  );
};
const Row2: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const x = (i: number) => 220 + i * 150;
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  const f = useCurrentFrame();
  const tAtLeast = wf(scene, 2, 'at least');
  const tPoly = [wf(scene, 2, 'three', 0, 0, 1), wf(scene, 2, 'four'), wf(scene, 2, 'five'), wf(scene, 2, 'six')];
  return (
    <>
      {items.map((v, i) => {
        const poly = v >= 3 && v <= 6;
        const big = v >= 7 || v === 0;
        const start = poly ? tPoly[v - 3] : big ? L(scene, 2, 0.12) : wf(scene, 2, 'whole');
        const struck = big ? ease(f, L(scene, 2, 0.2), 12) : v <= 2 ? ease(f, tAtLeast, 12) : 0;
        const bad = big || v <= 2;
        return (
          <Ab key={i} x={x(i) + 65} y={540} start={start} align="center">
            <div style={{ width: 130, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: poly ? GR : '#fff', color: poly ? '#fff' : RED, border: `5px solid ${poly ? GR : RED}`, position: 'relative' }}>
              {v === 0 ? '…' : v}
              {bad && <div style={{ position: 'absolute', left: -6, top: '50%', width: `${struck * 100}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-12deg)' }} />}
            </div>
          </Ab>
        );
      })}
      <Lbl x={960} y={690} start={tPoly[3] + 20} size={56} color={GR} align="center">a is 3, 4, 5 or 6</Lbl>
    </>
  );
};
void tc; void OK;
