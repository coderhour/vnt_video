import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-plus-nine-five-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // 4-strips, x
const P = C.violet; // 9-strips, y
const RED = C.red;
const e01 = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

// ---------- generic helpers ----------
/** Fades its children in at `a` and (optionally) out at `b`. Children position themselves. */
const Show: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; x?: number; size?: number; color?: string; center?: boolean }> = ({ y, tex, x = 120, size = 52, color = C.ink, center = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Chip: React.FC<{ x: number; y: number; color?: string; size?: number; center?: boolean; fill?: boolean; children: React.ReactNode }> = ({ x, y, color = C.violet, size = 44, center = false, fill = false, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', background: fill ? color : C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '8px 28px', fontSize: size, fontWeight: 900, color: fill ? '#fff' : color, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    {children}
  </div>
);

/** Plain bold text label (no box). */
const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, color = C.ink, size = 48, center = false, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.2, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
);

const Glow: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = C.amber }) => {
  const f = useCurrentFrame();
  const s = 0.6 + 0.4 * Math.sin(f / 5);
  return <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: h + 12, border: `6px solid ${color}`, borderRadius: 14, boxShadow: `0 0 ${14 + 14 * s}px ${color}` }} />;
};

// ---------- strips ----------
/** A bar of strips, each `unit` px wide with a thin white gap INSIDE its own width. `digit` prints a number in every strip. */
const Bar: React.FC<{ x: number; y: number; w: number; unit: number; color: string; h?: number; label?: React.ReactNode; digit?: string; size?: number; op?: number; dy?: number; gap?: number; dashed?: boolean }> = ({
  x, y, w, unit, color, h = 64, label, digit, size = 44, op = 1, dy = 0, gap = 4, dashed = false,
}) => {
  if (w <= 0.5 || op <= 0.001) return null;
  const n = Math.round(w / unit);
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, opacity: op, borderRadius: 8, overflow: 'hidden', background: `repeating-linear-gradient(90deg, ${color} 0px, ${color} ${unit - gap}px, #fff ${unit - gap}px, #fff ${unit}px)`, outline: dashed ? `4px dashed ${color}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: size, whiteSpace: 'nowrap' }}>
      {digit !== undefined && Array.from({ length: n }, (_, i) => <div key={i} style={{ width: unit, flex: 'none', textAlign: 'center' }}>{digit}</div>)}
      {label && <span style={{ background: color, padding: '0 14px', borderRadius: 8, position: 'relative', zIndex: 1 }}>{label}</span>}
    </div>
  );
};

// ---------- chain figure ----------
const U = 9;
const X0 = 120;
const Y0 = 170;
const DY = 110;
const RH = 64;
const rowY = (i: number) => Y0 + DY * i;
const FOURS = [148, 112, 76, 40, 4]; // units
const NINES = [9, 45, 81, 117, 153];
const COLX = 1560;
const COLY = 1700;

type RowP = { i: number; y?: number; fours?: number; nines?: number; u?: number; x0?: number; sa?: number; sb?: number; op?: number; fl?: React.ReactNode; nl?: React.ReactNode; size?: number; h?: number; ca?: string; cb?: string };
/** One row of the chain: all 4-strips left, all 9-strips right. */
const ChainRow: React.FC<RowP> = ({ i, y, fours = FOURS[i], nines = NINES[i], u = U, x0 = X0, sa = 4, sb = 9, op = 1, fl, nl, size = 48, h = RH, ca = G, cb = P }) => {
  const yy = (y ?? rowY(i)) - 28 * (1 - op);
  return (
    <>
      <Bar x={x0} y={yy} w={fours * u} unit={sa * u} color={ca} h={h} label={fl} size={size} op={op} />
      <Bar x={x0 + fours * u} y={yy} w={nines * u} unit={sb * u} color={cb} h={h} label={nl} size={size} op={op} />
    </>
  );
};

const RowNum: React.FC<{ i: number; start: number }> = ({ i, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 36, top: rowY(i) + 2, width: 60, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, ...fadeUp(f, start, 8) }}>{i + 1}</div>;
};

/** Lit connector between row i and i+1 (a trade). */
const TradeBar: React.FC<{ i: number; start: number; label?: string; ys?: (i: number) => number }> = ({ i, start, label, ys = rowY }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const y1 = ys(i) + 32;
  const y2 = ys(i + 1) + 32;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: y1, width: 12, height: (y2 - y1) * p, borderRadius: 6, background: C.amber, boxShadow: `0 0 16px ${C.amber}` }} />
      {label && <Lab x={COLX} y={(y1 + y2) / 2 - 29} color={C.amber} size={48}>{label}</Lab>}
    </>
  );
};

const ColNum: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y + 2, fontSize: 48, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>{children}</div>;
};

// ---------- question card ----------
const QCard: React.FC<{ m1?: number; m2?: number; m3?: number; width?: number; size?: number; fadeIn?: boolean; top?: number }> = ({ m1 = 1e9, m2 = 1e9, m3 = 1e9, width = 1560, size = 46, fadeIn = true, top = 120 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top, width, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(fadeIn ? fadeUp(f, 0) : {}) }}>
      What is the <Mark on={m1}>smallest</Mark> positive integer <Tex tex="N" size={size + 2} /> for which{' '}
      <Mark on={m1}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="4x + 9y = N" size={size + 2} /></span></Mark> has <Mark on={m2}>exactly <Tex tex="5" size={size + 2} /> solutions</Mark> in <Mark on={m3}>positive integers</Mark>?
    </div>
  );
};

const CHOICES = ['144', '148', '157', '170', '193'];
const ChoiceRow: React.FC<{ y: number; start?: (i: number) => number; size?: number; win?: number; x?: number }> = ({ y, start, size = 52, win, x = 80 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => {
        const s0 = start ? start(i) : -100;
        const b = Math.max(0, 1 - Math.abs(f - s0 - 8) / 8);
        const w = win === i ? e01(f, win >= 0 ? 0 : 0, 1) : 0;
        void w;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 14, border: `5px solid ${b > 0.05 ? C.amber : 'transparent'}`, transform: `scale(${1 + 0.1 * b})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- (x, y) pair lists ----------
type PairItem = { t: string; a?: number; strike?: number; color?: string; check?: number };
const PairList: React.FC<{ x: number; y: number; items: PairItem[]; pitch?: number; size?: number }> = ({ x, y, items, pitch = 84, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const st = ease(f, it.strike ?? 1e9, 10);
        const col = st > 0.5 ? RED : it.color ?? C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * pitch, whiteSpace: 'nowrap', ...(it.a === undefined ? {} : fadeUp(f, it.a, 10)) }}>
            <Tex tex={it.t} size={size} color={col} />
            <div style={{ position: 'absolute', left: -8, top: size * 0.62, height: 8, width: 230 * st, background: RED, borderRadius: 4 }} />
            {it.check !== undefined && (
              <svg style={{ position: 'absolute', left: 330, top: 4, opacity: ease(f, it.check, 8) }} width={54} height={54} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={27} fill={C.green} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

const CHOICE_COL = (c: string) => ({ A: '#ef4343', B: '#ef4343', C: C.green, D: '#ef4343', E: '#ef4343' } as Record<string, string>)[c];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x1 = ease(f, at(scene, 0, 0.5), 8);
  const pairs = ['(36,\\,0)', '(27,\\,4)', '(18,\\,8)', '(9,\\,12)', '(0,\\,16)'];
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 240, fontSize: 260, fontWeight: 900, color: C.ink, lineHeight: 1 }}>144</div>
      <div style={{ position: 'absolute', left: 100, top: 230 + 20, width: 560 * x1, height: 14, background: RED, borderRadius: 7, transform: 'rotate(18deg)', transformOrigin: 'left center', opacity: x1 }} />
      <div style={{ position: 'absolute', left: 100, top: 520 - 20, width: 560 * x1, height: 14, background: RED, borderRadius: 7, transform: 'rotate(-18deg)', transformOrigin: 'left center', opacity: x1 }} />
      <Eq x={1000} y={120} tex="4x + 9y = 144" size={68} />
      <Lab x={1000} y={215} color={C.muted} size={48}>(x, y) pairs</Lab>
      <PairList x={1030} y={280} items={pairs.map((t) => ({ t }))} pitch={92} size={68} />
      <Show a={at(scene, 1, 0.2)}>
        <Chip x={130} y={735} color={C.violet} size={56} fill>5 solutions?</Chip>
      </Show>
      <Show a={at(scene, 1, 0.55)}>
        <Chip x={560} y={735} color={C.amber} size={56}>2 break a rule</Chip>
      </Show>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard m1={at(scene, 0, 0.55)} m2={at(scene, 1, 0.1)} m3={at(scene, 1, 0.55)} />
    <ChoiceRow y={600} start={(i) => (i < 3 ? at(scene, 2, 0.05 + i * 0.3) : at(scene, 3, 0.05 + (i - 3) * 0.4))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = 60;
  const x0 = 450;
  return (
    <>
      <Lab x={80} y={128} color={C.muted} size={48}>strips, end to end</Lab>
      <Show a={at(scene, 0, 0.1)} b={at(scene, 1, 0)}>
        <Bar x={x0} y={250} w={4 * A} unit={4 * A} color={G} h={110} label="4" size={72} gap={6} />
        <Lab x={x0 + 4 * A + 30} y={272} color={G}>x of these</Lab>
        <Bar x={x0} y={420} w={9 * A} unit={9 * A} color={P} h={110} label="9" size={72} gap={6} />
        <Lab x={x0 + 9 * A + 30} y={442} color={P}>y of these</Lab>
      </Show>
      <Show a={at(scene, 1, 0.1)}>
        <Bar x={x0} y={250} w={8 * A} unit={4 * A} color={G} h={110} digit="4" size={72} gap={6} />
        <Bar x={x0 + 8 * A} y={250} w={9 * A} unit={9 * A} color={P} h={110} digit="9" size={72} gap={6} />
        <div style={{ position: 'absolute', left: x0, top: 215, width: 17 * A, height: 24, borderTop: `6px solid ${C.ink}`, borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}` }} />
        <Lab x={x0 + 8.5 * A} y={150} center size={56}>17</Lab>
        <Eq x={x0} y={400} tex="4 \cdot 2 + 9 \cdot 1 = 17" size={64} />
        <Eq x={x0} y={500} tex="x = 2,\; y = 1" size={64} />
      </Show>
      <Show a={at(scene, 2, 0.15)}>
        <Chip x={450} y={600} color={C.amber} size={52}>x ≥ 1 and y ≥ 1</Chip>
      </Show>
      <Show a={at(scene, 3, 0.2)}>
        <Chip x={450} y={715} color={C.violet} size={50} fill>shortest N with exactly 5 solutions</Chip>
      </Show>
      <div style={{ position: 'absolute', opacity: f < 0 ? 0 : 0 }} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={105} w={1000} size={56} weight={900} style={fadeUp(f, 6)}>Smallest N with exactly 5 solutions?</Text>
      <QCard fadeIn={false} width={1080} size={38} top={250} />
      <ChoiceRow y={640} size={46} />
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ----- solution 1: trade -----
const Trade: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 40;
  const x0 = 240;
  const yT = 340;
  const yB = 500;
  const ex = (w: number) => <Bar x={x0} y={yT} w={w} unit={4 * T} color={G} />;
  void ex;
  return (
    <>
      <Show a={at(scene, 0, 0.1)} b={at(scene, 1, 0)}>
        <Bar x={x0} y={340} w={640} unit={640} color={G} h={90} label="x fours" size={48} />
        <Bar x={x0 + 640} y={340} w={560} unit={560} color={P} h={90} label="y nines" size={48} />
        <Chip x={x0} y={500} color={C.violet} size={50}>solution → another solution?</Chip>
      </Show>
      {/* dashed end guides */}
      <Show a={at(scene, 1, 0.3)} b={at(scene, 3, 0)}>
        <div style={{ position: 'absolute', left: x0, top: 250, height: 330, borderLeft: `4px dashed ${C.muted}` }} />
        <div style={{ position: 'absolute', left: x0 + 36 * T, top: 250, height: 330, borderLeft: `4px dashed ${C.muted}` }} />
      </Show>
      <Show a={at(scene, 1, 0.05)} b={at(scene, 3, 0)}>
        <Bar x={x0} y={yT} w={36 * T} unit={4 * T} color={G} h={80} digit="4" size={56} gap={5} />
        <Eq x={x0 + 18 * T} y={250} center tex="9 \times 4 = 36" size={56} color={G} />
      </Show>
      <Show a={at(scene, 1, 0.55)} b={at(scene, 3, 0)}>
        <Bar x={x0} y={yB} w={36 * T} unit={9 * T} color={P} h={80} digit="9" size={56} gap={5} />
        <Eq x={x0 + 18 * T} y={590} center tex="4 \times 9 = 36" size={56} color={P} />
      </Show>
      <Show a={at(scene, 2, 0.1)} b={at(scene, 3, 0)}>
        <Lab x={x0 + 18 * T} y={yT + 82} center size={70} color={C.amber}>⇄</Lab>
        <Chip x={x0 + 18 * T} y={690} center color={C.amber} size={52}>nine 4s ⇄ four 9s</Chip>
        <Eq x={x0 + 18 * T + 470} y={690} tex="x - 9,\; y + 4" size={52} />
      </Show>
      <Show a={at(scene, 3, 0.1)} b={at(scene, 4, 0)}>
        <Bar x={x0} y={400} w={800} unit={800} color={C.muted} h={90} label="?" size={64} dashed op={0.55} />
        <Lab x={x0} y={330} color={G} size={52}>top edge: all 4s</Lab>
        <Lab x={x0} y={510} color={P} size={52}>bottom edge: all 9s</Lab>
      </Show>
      <Show a={at(scene, 4, 0.05)}>
        <Eq x={120} y={170} tex="4,\; 8,\; 12,\; \dots,\; 32,\; 36" size={60} color={G} />
        <Eq x={120} y={290} tex="9,\; 18,\; 27,\; 36" size={60} color={P} />
      </Show>
      <Show a={at(scene, 4, 0.45)}>
        <Glow x={698} y={178} w={70} h={72} color={C.amber} />
        <Glow x={450} y={298} w={100} h={72} color={C.amber} />
        <Chip x={900} y={225} color={C.amber} size={48}>36 is in both!</Chip>
      </Show>
      <Show a={at(scene, 4, 0.8)}>
        <Eq x={120} y={440} tex="36,\; 72,\; 108,\; \dots" size={64} color={C.violet} />
      </Show>
      <Show a={at(scene, 5, 0.15)}>
        <Chip x={120} y={640} color={C.violet} size={50} fill>36 = one trade, 72 = two trades, …</Chip>
      </Show>
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// ----- solution 1: chain -----
const Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowStart = [at(scene, 0, 0.15), at(scene, 1, 0.1), at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7)];
  const t4 = at(scene, 4, 0.5);
  const lone4 = e01(f, t4, t4 + 1);
  return (
    <>
      {FOURS.map((_, i) => (
        <ChainRow key={i} i={i} op={ease(f, rowStart[i], 12)} fl={i === 0 && lone4 > 0 ? '36 + 1 = 37 fours' : undefined} />
      ))}
      <Show a={at(scene, 0, 0.25)}>
        <Chip x={640} y={78} color={G} size={48}>most 4s</Chip>
        <Lab x={COLX} y={104} color={C.muted}>N = ?</Lab>
      </Show>
      <Show a={at(scene, 1, 0.35)} b={at(scene, 2, 0)}>
        <Lab x={COLX} y={235} color={C.amber} size={48}>−9 fours</Lab>
        <Lab x={COLX} y={285} color={C.amber} size={48}>+4 nines</Lab>
      </Show>
      {FOURS.map((_, i) => (
        <RowNum key={i} i={i} start={at(scene, 2, 0.05 + 0.1 * i)} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <TradeBar key={i} i={i} start={at(scene, 2, 0.2 + 0.14 * i)} label={`trade ${i + 1}`} />
      ))}
      <Show a={at(scene, 2, 0.8)}>
        <Chip x={120} y={672} color={C.violet} size={48} fill>5 solutions = 4 trades</Chip>
      </Show>
      <Show a={at(scene, 3, 0.25)}>
        <Eq x={780} y={690} tex="4 \times 9 = 36 \text{ fours}" size={52} />
        <Chip x={120} y={764} color={C.amber} size={48}>36 strips, not length 36</Chip>
      </Show>
      <Show a={at(scene, 4, 0.1)}>
        <Glow x={X0} y={rowY(4)} w={4 * U} h={RH} />
        <Chip x={COLX} y={rowY(4) + 12} color={C.amber} size={48}>+ 1 left</Chip>
      </Show>
      {lone4 > 0 && <div />}
      <Show a={at(scene, 5, 0.1)}>
        <Glow x={X0 + 148 * U} y={rowY(0)} w={9 * U} h={RH} color={P} />
        <Chip x={1010} y={78} color={P} size={48}>at least 1 nine</Chip>
      </Show>
    </>
  );
};

// ----- solution 1: finish -----
const ChoiceFinal: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: 80, top: 745, display: 'flex', gap: 24 }}>
        {CHOICES.map((c, i) => (
          <div key={i} style={{ background: i === 2 && s > 0.5 ? C.green : C.card, color: i === 2 && s > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 14, transform: i === 2 ? `scale(${s > 0 ? 1 + 0.25 * s : 1})` : undefined, boxShadow: i === 2 && s > 0.5 ? '0 10px 30px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: i === 2 && s > 0.5 ? '#fff' : C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 52, fontWeight: 900 }}>{c}</span>
          </div>
        ))}
      </div>
      <Confetti x={620} y={740} start={start} seed={11} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [37, 28, 19, 10, 1];
  const ys = [1, 5, 9, 13, 17];
  const t = [0.5, 0.62, 0.74, 0.85, 0.95];
  const tn = [0.45, 0.58, 0.7, 0.82, 0.94];
  const tc = [0.1, 0.24, 0.38, 0.52, 0.66];
  void f;
  return (
    <>
      {FOURS.map((_, i) => (
        <ChainRow key={i} i={i} fl={i === 0 ? '37 fours' : undefined} />
      ))}
      <Show a={at(scene, 0, 0.3)}>
        <Chip x={1240} y={78} color={P} size={48}>1 nine</Chip>
      </Show>
      <Show a={at(scene, 1, 0.85)}>
        <Lab x={COLX} y={104} color={C.green}>N = 157</Lab>
      </Show>
      <Show a={0} b={at(scene, 0, 0.3)}>
        <Lab x={COLX} y={104} color={C.muted}>N = ?</Lab>
      </Show>
      {FOURS.map((_, i) => (
        <RowNum key={i} i={i} start={0} />
      ))}
      <Show a={at(scene, 1, 0.05)} b={at(scene, 2, 0)}>
        <Eq x={120} y={760} tex="37 \times 4 = 148" size={56} />
      </Show>
      <Show a={at(scene, 1, 0.55)} b={at(scene, 1, 0.78)}>
        <Eq x={800} y={760} tex="148 + 9" size={56} />
      </Show>
      <Show a={at(scene, 1, 0.78)} b={at(scene, 2, 0)}>
        <Eq x={800} y={760} tex="148 + 9 = 157" size={56} />
      </Show>
      {xs.map((v, i) => (
        <ColNum key={i} x={COLX} y={rowY(i)} start={at(scene, 2, t[i])} color={G}>x={v}</ColNum>
      ))}
      {ys.map((v, i) => (
        <ColNum key={i} x={COLY} y={rowY(i)} start={at(scene, 3, tn[i])} color={P}>y={v}</ColNum>
      ))}
      <Show a={at(scene, 4, 0.35)} b={at(scene, 6, 0)}>
        <Glow x={X0} y={rowY(4)} w={4 * U} h={RH} color={RED} />
        <Chip x={X0} y={700} color={RED} size={44}>a trade needs nine 4s ✗</Chip>
      </Show>
      <Show a={at(scene, 5, 0.2)} b={at(scene, 6, 0)}>
        <Glow x={X0 + 148 * U} y={rowY(0)} w={9 * U} h={RH} color={RED} />
        <Chip x={640} y={78} color={RED} size={48}>needs four 9s ✗</Chip>
      </Show>
      {[0, 1, 2, 3, 4].map((i) => (
        <Show key={i} a={at(scene, 5, 0.45 + 0.1 * i)}>
          <svg style={{ position: 'absolute', left: 1836, top: rowY(i) + 4 }} width={50} height={50} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={C.green} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Show>
      ))}
      {tc.length > 0 && null}
      <Show a={at(scene, 6, 0.02)}>
        <ChoiceFinal start={at(scene, 6, 0.93)} />
      </Show>
    </>
  );
};

// ----- solution 2 -----
const R4 = [144, 108, 72, 36, 0]; // 4s in the rest (units)
const R9 = [0, 36, 72, 108, 144];
const PAIR4 = 36;
const PAIR9 = 81;
const RX = X0 + PAIR4 + PAIR9; // 237

const SortedRow: React.FC<{ i: number; op?: number; y?: number; ghost?: boolean; r4?: number; r9?: number }> = ({ i, op = 1, y, r4 = R4[i], r9 = R9[i] }) => {
  const yy = y ?? rowY(i);
  return (
    <>
      <ChainRow i={i} y={yy} fours={PAIR4 / U} nines={0} op={op} />
      <Bar x={X0} y={yy - 28 * (1 - op)} w={PAIR4} unit={PAIR4} color={G} op={op} />
      <Bar x={X0 + PAIR4} y={yy - 28 * (1 - op)} w={PAIR9} unit={PAIR9} color={P} op={op} />
      <Bar x={RX} y={yy - 28 * (1 - op)} w={r4 * U} unit={36} color={G} op={op} />
      <Bar x={RX + r4 * U} y={yy - 28 * (1 - op)} w={r9 * U} unit={81} color={P} op={op} />
      {op > 0.5 && <Glow x={X0} y={yy} w={PAIR4 + PAIR9} h={RH} />}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 1, 0.2), 40);
  const ops = [1, 2, 3, 4].map((i) => ease(f, at(scene, 2, 0.1 + 0.15 * i), 12));
  const x9 = 1452 + (156 - 1452) * p;
  const x4 = 156 + (237 - 156) * p;
  const nv = [0, 4, 8, 12, 16];
  return (
    <>
      {/* row 0: pair slides to the left */}
      <Bar x={X0} y={rowY(0)} w={PAIR4} unit={PAIR4} color={G} />
      <Bar x={x4} y={rowY(0)} w={144 * U} unit={36} color={G} />
      <Bar x={x9} y={rowY(0)} w={PAIR9} unit={81} color={P} />
      <Show a={at(scene, 0, 0.3)}>
        <Glow x={X0} y={rowY(0)} w={PAIR4} h={RH} />
      </Show>
      <div style={{ position: 'absolute', inset: 0 }}>
        {(() => {
          const gx = x9;
          return (
            <div style={{ position: 'absolute', left: gx - 6, top: rowY(0) - 6, width: PAIR9 + 12, height: RH + 12, border: `6px solid ${C.amber}`, borderRadius: 14, opacity: ease(f, at(scene, 0, 0.3), 10) }} />
          );
        })()}
      </div>
      {[1, 2, 3, 4].map((i) => (
        <SortedRow key={i} i={i} op={ops[i - 1]} />
      ))}
      <Show a={at(scene, 1, 0.6)}>
        <div style={{ position: 'absolute', left: X0, top: 118, width: PAIR4 + PAIR9, height: 24, borderBottom: 'none', borderTop: `6px solid ${C.ink}`, borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}` }} />
        <Eq x={370} y={98} tex="\leftarrow 4 + 9 = 13" size={50} />
      </Show>
      <Show a={at(scene, 1, 0.8)} b={at(scene, 4, 0.3)}>
        <Lab x={900} y={108} color={C.muted} size={48}>rest = ?</Lab>
      </Show>
      <Show a={at(scene, 2, 0.35)} b={at(scene, 4, 0)}>
        <Chip x={500} y={700} color={C.violet} size={46}>rest: any number of 4s and 9s, 0 is OK</Chip>
      </Show>
      <Show a={at(scene, 3, 0.3)} b={at(scene, 4, 0.3)}>
        {[0, 1, 2, 3].map((i) => (
          <Lab key={i} x={COLX} y={rowY(i) + 54} color={P} size={48}>+4 nines</Lab>
        ))}
      </Show>
      <Show a={at(scene, 4, 0.1)}>
        <Lab x={1480} y={108} color={P} size={44}>nines in the rest</Lab>
      </Show>
      {nv.map((v, i) => (
        <ColNum key={i} x={COLX + 150} y={rowY(i)} start={at(scene, 4, 0.2 + 0.12 * i)} color={P}>{v}</ColNum>
      ))}
      <Show a={at(scene, 4, 0.75)}>
        <Lab x={120} y={760} color={C.muted} size={48}>start at 1, 2 or 3 and it ends longer: higher start = longer</Lab>
      </Show>
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = ease(f, at(scene, 1, 0.1), 14);
  const g = ease(f, at(scene, 2, 0.05), 20) * (1 - ease(f, at(scene, 3, 0.0), 14));
  const tot = [144, 108, 72, 36, 0];
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <SortedRow key={i} i={i} />
      ))}
      {/* blocks of length 36 (324 px) in the 4s part */}
      {split > 0 && [0, 1, 2, 3].flatMap((i) =>
        Array.from({ length: 4 - i }, (_, k) => (
          <div key={`${i}-${k}`} style={{ position: 'absolute', left: RX + (k + 1) * 324 - 5, top: rowY(i) - 4, width: 10, height: RH + 8, background: C.bg, opacity: split }} />
        )),
      )}
      <Show a={at(scene, 1, 0.3)}>
        <div style={{ position: 'absolute', left: RX, top: rowY(0), width: 324, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ background: G, color: '#fff', fontSize: 48, fontWeight: 900, padding: '0 14px', borderRadius: 8 }}>nine 4s</span>
        </div>
      </Show>
      <Show a={0} b={at(scene, 1, 0.45)}>
        <Lab x={1480} y={108} color={P} size={44}>nines in the rest</Lab>
        {[0, 4, 8, 12, 16].map((v, i) => (
          <Lab key={i} x={COLX + 150} y={rowY(i) + 2} color={P}>{v}</Lab>
        ))}
      </Show>
      <Show a={at(scene, 0, 0.1)} b={at(scene, 2, 0)}>
        <Eq x={RX} y={700} tex="16 \times 9 = 144" size={56} color={P} />
      </Show>
      <Show a={at(scene, 0, 0.55)}>
        <Lab x={900} y={108} color={C.ink} size={48}>rest = 144</Lab>
      </Show>
      <Show a={at(scene, 1, 0.5)}>
        <Lab x={COLX} y={108} color={G} size={48}>length for 4s</Lab>
        {tot.map((v, i) => (
          <Lab key={`t${i}`} x={COLX} y={rowY(i) + 3} color={G} size={48}>{v === 0 ? '0' : `${v / 36} × 36`}</Lab>
        ))}
      </Show>
      {/* ghost sixth row: 20 nines */}
      {g > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: RX + 144 * U, top: 150, height: 660, borderLeft: `4px dashed ${C.muted}`, opacity: g }} />
          <Bar x={RX} y={rowY(5) - 28 * (1 - g)} w={20 * 81} unit={81} color={RED} op={g * 0.9} label="20 × 9 = 180: too long" size={48} />
        </>
      )}
      <Show a={at(scene, 3, 0.35)} b={at(scene, 4, 0)}>
        <Eq x={120} y={700} tex="144 + 13 = 157" size={60} color={C.green} />
        <Chip x={800} y={700} color={C.green} size={46}>same answer</Chip>
      </Show>
      <Show a={at(scene, 4, 0.2)}>
        <Chip x={120} y={735} color={C.violet} size={46} fill>Positive? Set one of each aside. Then 0 is allowed.</Chip>
      </Show>
    </>
  );
};

// ----- traps -----
const Card: React.FC<{ a: number; b?: number; letter: string; num: string; children: React.ReactNode }> = ({ a, b, letter, num, children }) => (
  <Show a={a} b={b}>
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, height: 710, borderRadius: 32, background: C.card, border: `6px solid ${CHOICE_COL(letter)}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
    <Chip x={120} y={150} color={RED} size={60} fill>{letter}   {num}</Chip>
    {children}
  </Show>
);

const Traps: SceneComponent = ({ scene }) => {
  const A = at(scene, 0, 0);
  const B = at(scene, 2, 0);
  const D = at(scene, 4, 0);
  const E = at(scene, 5, 0);
  const L = 1000;
  return (
    <>
      <Card a={A} b={B - 4} letter="A" num="144">
        <Eq x={140} y={300} tex="16 \times 9 = 144" size={60} />
        <Lab x={L} y={175} color={C.muted} size={48}>(x, y) with 4x + 9y = 144</Lab>
        <PairList x={L + 30} y={250} pitch={96} items={['(36,\\,0)', '(27,\\,4)', '(18,\\,8)', '(9,\\,12)', '(0,\\,16)'].map((t, i) => ({ t, strike: i === 0 ? at(scene, 1, 0.1) : i === 4 ? at(scene, 1, 0.3) : undefined }))} />
        <Show a={at(scene, 1, 0.2)}>
          <Lab x={L + 330} y={262} color={RED}>no 9s</Lab>
        </Show>
        <Show a={at(scene, 1, 0.4)}>
          <Lab x={L + 330} y={646} color={RED}>no 4s</Lab>
        </Show>
        <Show a={at(scene, 1, 0.6)}>
          <Chip x={140} y={520} color={RED} size={56} fill>only 3 count</Chip>
        </Show>
      </Card>
      <Card a={B} b={D - 4} letter="B" num="148">
        <Eq x={140} y={300} tex="144 + 4 = 148" size={60} />
        <Show a={at(scene, 2, 0.5)}>
          <Chip x={140} y={420} color={C.amber} size={46}>+ 9 forgotten</Chip>
        </Show>
        <PairList x={L + 30} y={250} pitch={96} items={['(28,\\,4)', '(19,\\,8)', '(10,\\,12)', '(1,\\,16)'].map((t, i) => ({ t, a: at(scene, 3, 0.05 + 0.15 * i) }))} />
        <Show a={at(scene, 3, 0.7)}>
          <Chip x={140} y={560} color={RED} size={56} fill>4 solutions</Chip>
        </Show>
      </Card>
      <Card a={D} b={E - 4} letter="D" num="170">
        <Eq x={140} y={300} tex="144 + 13 + 13 = 170" size={60} />
        <PairList x={L + 30} y={250} pitch={96} items={['(38,\\,2)', '(29,\\,6)', '(20,\\,10)', '(11,\\,14)', '(2,\\,18)'].map((t, i) => ({ t, a: at(scene, 4, 0.1 + 0.1 * i), check: at(scene, 4, 0.2 + 0.1 * i) }))} />
        <Show a={at(scene, 4, 0.75)}>
          <Eq x={140} y={470} tex="157 < 170" size={64} color={RED} />
        </Show>
      </Card>
      <Card a={E} letter="E" num="193">
        <Eq x={140} y={300} tex="157 + 36 = 193" size={60} />
        <Show a={at(scene, 5, 0.25)}>
          <Lab x={140} y={410} color={C.amber} size={48}>5 trades, not 4</Lab>
        </Show>
        <PairList x={L + 30} y={210} pitch={86} items={['(46,\\,1)', '(37,\\,5)', '(28,\\,9)', '(19,\\,13)', '(10,\\,17)', '(1,\\,21)'].map((t, i) => ({ t, a: at(scene, 5, 0.3 + 0.08 * i) }))} />
        <Show a={at(scene, 5, 0.85)}>
          <Chip x={140} y={520} color={RED} size={56} fill>6 solutions</Chip>
        </Show>
      </Card>
    </>
  );
};

// ----- variant -----
const Stamp: React.FC<{ x: number; y: number; color: string; v: string }> = ({ x, y, color, v }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 200, height: 200, background: color, borderRadius: 16, border: '10px dashed rgba(255,255,255,0.7)', outline: `6px solid ${color}`, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}¢</div>
);

const VCard: React.FC<{ m?: number; size?: number; width?: number; top?: number; fade?: boolean }> = ({ m = 1e9, size = 46, width = 1560, top = 120, fade = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top, width, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(fade ? fadeUp(f, 0) : {}) }}>
      You have <span style={{ color: G, fontWeight: 900 }}>3-cent</span> and <span style={{ color: P, fontWeight: 900 }}>5-cent</span> stamps, and must use at least one of each. What is the smallest total you can make in <Mark on={m}>exactly 4 ways</Mark>?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard m={at(scene, 1, 0.3)} />
    <Show a={at(scene, 0, 0.5)}>
      <Stamp x={420} y={420} color={G} v="3" />
      <Stamp x={760} y={420} color={P} v="5" />
    </Show>
    <Show a={at(scene, 2, 0.15)}>
      <Chip x={420} y={680} color={C.amber} size={46}>way = how many of each; order doesn't matter</Chip>
    </Show>
  </>
);

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={105} w={1000} size={56} weight={900} style={fadeUp(f, 6)}>Try the variant!</Text>
      <VCard size={42} width={1080} top={230} fade={false} m={0} />
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const VU = 20;
const VF = [48, 33, 18, 3];
const VN = [5, 20, 35, 50];
const vy = (i: number) => 170 + 110 * i;
const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 40;
  const rs = [at(scene, 1, 0.05), at(scene, 1, 0.15), at(scene, 1, 0.25), at(scene, 1, 0.35)];
  return (
    <>
      <Show a={at(scene, 0, 0.05)} b={at(scene, 1, 0)}>
        <Eq x={600} y={160} center tex="5 \times 3 = 3 \times 5 = 15" size={64} />
        <Bar x={300} y={290} w={15 * T} unit={3 * T} color={G} h={80} digit="3" size={56} gap={5} />
        <Bar x={300} y={430} w={15 * T} unit={5 * T} color={P} h={80} digit="5" size={56} gap={5} />
        <Lab x={300 + 7.5 * T} y={374} center color={C.amber} size={46}>⇄</Lab>
        <Chip x={300} y={560} color={C.amber} size={48}>five 3s ⇄ three 5s</Chip>
      </Show>
      {VF.map((_, i) => (
        <ChainRow key={i} i={i} y={vy(i)} fours={VF[i]} nines={VN[i]} u={VU} sa={3} sb={5} op={ease(f, rs[i], 12)} fl={i === 0 && f > at(scene, 2, 0.2) ? '16 threes' : undefined} />
      ))}
      {[0, 1, 2].map((i) => (
        <TradeBar key={i} i={i} start={at(scene, 1, 0.5 + 0.12 * i)} ys={vy} />
      ))}
      <Show a={at(scene, 1, 0.6)} b={at(scene, 4, 0)}>
        <Eq x={1250} y={170} tex="3 \times 5 = 15 \text{ threes}" size={52} />
        <Chip x={1250} y={260} color={C.amber} size={44}>15 stamps, not 15 cents</Chip>
      </Show>
      <Show a={at(scene, 2, 0.3)} b={at(scene, 4, 0)}>
        <Eq x={1250} y={380} tex="15 + 1 = 16 \text{ threes}" size={52} />
      </Show>
      <Show a={at(scene, 2, 0.3)} b={at(scene, 4, 0.55)}>
        <Chip x={1010} y={70} color={P} size={48}>1 five</Chip>
      </Show>
      <Show a={at(scene, 3, 0.02)} b={at(scene, 4, 0)}>
        <Eq x={1250} y={470} tex="16 \times 3 = 48" size={52} />
      </Show>
      <Show a={at(scene, 3, 0.05)} b={at(scene, 3, 0.68)}>
        <Eq x={1250} y={560} tex="48 + 5" size={60} color={C.green} />
      </Show>
      <Show a={at(scene, 3, 0.68)} b={at(scene, 4, 0)}>
        <Eq x={1250} y={560} tex="48 + 5 = 53" size={60} color={C.green} />
      </Show>
      {['(16,\\,1)', '(11,\\,4)', '(6,\\,7)', '(1,\\,10)'].map((t, i) => (
        <Show key={i} a={at(scene, 4, 0.1 + 0.12 * i)}>
          <Eq x={1250} y={vy(i) - 4} tex={t} size={52} />
        </Show>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Show key={i} a={at(scene, 4, 0.2 + 0.12 * i)}>
          <svg style={{ position: 'absolute', left: 1250 + 250, top: vy(i) + 4 }} width={50} height={50} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={C.green} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Show>
      ))}
      <Show a={at(scene, 4, 0.6)}>
        <Chip x={X0} y={vy(3) + 90} color={G} size={48}>1 three left</Chip>
        <Chip x={720} y={70} color={P} size={48}>1 five: can't trade back</Chip>
      </Show>
      <Show a={at(scene, 3, 0.96)}>
        <Sequence from={at(scene, 3, 0.96)} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
        <div style={{ position: 'absolute', left: 1640, top: 650, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>53</div>
      </Show>
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 24;
  const dots = [0, 1, 2, 3, 4];
  return (
    <>
      <Show a={at(scene, 0, 0.05)} b={at(scene, 1, 0)}>
        <Bar x={240} y={190} w={36 * T} unit={4 * T} color={G} h={56} digit="4" size={40} gap={4} />
        <Bar x={240} y={310} w={36 * T} unit={9 * T} color={P} h={56} digit="9" size={40} gap={4} />
        <Lab x={240 + 18 * T} y={250} center color={C.amber} size={44}>⇄</Lab>
        <Lab x={240 + 36 * T + 40} y={238} color={C.ink} size={52}>length 36</Lab>
      </Show>
      <Show a={at(scene, 0, 0.55)} b={at(scene, 1, 0)}>
        {FOURS.map((_, i) => (
          <ChainRow key={i} i={i} y={450 + 70 * i} u={5} x0={240} h={44} />
        ))}
      </Show>
      <Show a={at(scene, 1, 0.1)}>
        {dots.map((i) => (
          <div key={i} style={{ position: 'absolute', left: 230 + i * 340, top: 300, width: 90, height: 90, borderRadius: '50%', background: i % 2 ? P : G, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Lab key={i} x={230 + i * 340 + 135} y={310} color={C.amber} size={48}>⇄</Lab>
        ))}
        <Chip x={960} y={500} center color={C.violet} size={56} fill>5 solutions, 4 trades</Chip>
        <Lab x={275} y={410} center color={C.muted} size={44}>≥ 1 of each</Lab>
        <Lab x={230 + 4 * 340 + 45} y={410} center color={C.muted} size={44}>≥ 1 of each</Lab>
      </Show>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-trade': Trade,
  'sol1-chain': Chain,
  'sol1-finish': Finish,
  sol2: Sol2,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the puzzle object, strips 4, 4, 9 under a bracket "N = ?". No answer, no swap.
export const Thumb: React.FC = () => {
  const u = 36;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span style={{ color: C.red }}>Low?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 480 }}>
        <div style={{ position: 'absolute', left: 14, top: 100, width: 17 * u, height: 30, borderTop: `8px solid ${C.ink}`, borderLeft: `8px solid ${C.ink}`, borderRight: `8px solid ${C.ink}` }} />
        <Bar x={14} y={150} w={8 * u} unit={4 * u} color={G} h={150} digit="4" size={80} gap={6} />
        <Bar x={14 + 8 * u} y={150} w={9 * u} unit={9 * u} color={P} h={150} digit="9" size={80} gap={6} />
        <div style={{ position: 'absolute', left: 14, top: 320, width: 17 * u, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.ink }}>N = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
