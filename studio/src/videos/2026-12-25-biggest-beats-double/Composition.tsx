import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-biggest-beats-double';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VI = '#7b61ff'; // high end
const GN = '#0cc281'; // low end
const AM = '#f59e0b'; // middle
const GREY = '#9aa3b5';
const RD = C.red;
const NEVER = 1e6;

// ---------- pieces ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
};

/** A pip die centred at (x, y). v = 0 draws an empty dashed slot (with an optional "?"). */
const Die: React.FC<{ x: number; y: number; v: number; size?: number; hi?: number; ring?: string; o?: number; s?: number; rot?: number; q?: boolean; col?: string }> = ({ x, y, v, size = 130, hi = 5, ring, o = 1, s = 1, rot = 0, q, col }) => {
  if (o <= 0 || s <= 0) return null;
  const h = size / 2;
  const c = col ?? C.ink;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {v === 0 ? (
        <>
          <rect x={-h} y={-h} width={size} height={size} rx={size * 0.17} fill="#eef0f5" stroke="#c9cfdb" strokeWidth={5} strokeDasharray="12 9" />
          {q && (
            <text fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.6} textAnchor="middle" dominantBaseline="central" y={size * 0.03}>
              ?
            </text>
          )}
        </>
      ) : (
        <>
          <rect x={-h} y={-h} width={size} height={size} rx={size * 0.17} fill="#fff" stroke={C.ink} strokeWidth={4} />
          {PIPS[v].map(([a, b], i) => (
            <circle key={i} cx={a * size * 0.27} cy={b * size * 0.27} r={size * 0.09} fill={c} />
          ))}
        </>
      )}
      {ring && <rect x={-h - 9} y={-h - 9} width={size + 18} height={size + 18} rx={size * 0.22} fill="none" stroke={ring} strokeWidth={7} />}
    </g>
  );
};

/** Row of dice, roll i at x0 + i*gap. */
const DiceRow: React.FC<{ vals: number[]; x0: number; y: number; gap?: number; size?: number; hi?: number; o?: number; start?: number; q?: boolean; rings?: Record<number, [string, number]> }> = ({ vals, x0, y, gap = 170, size = 130, hi = 5, o = 1, start, q, rings = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const r = rings[i];
        return <Die key={i} v={v} q={q} x={x0 + i * gap} y={y} size={size} hi={hi} o={o} s={start !== undefined ? pop(f, start + i * 3) : 1} ring={r && f >= r[1] ? r[0] : undefined} />;
      })}
    </>
  );
};

/** Square number tile (strips and chips). */
const Tile: React.FC<{ x: number; y: number; d: string; size?: number; col?: string; o?: number; s?: number; ghost?: boolean; ring?: string }> = ({ x, y, d, size = 110, col = GREY, o = 1, s = 1, ghost, ring }) => {
  if (o <= 0 || s <= 0) return null;
  const h = size / 2;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {ghost ? <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="#fff" stroke={col} strokeWidth={5} strokeDasharray="10 8" /> : <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={col} />}
      {ring && <rect x={-h - 7} y={-h - 7} width={size + 14} height={size + 14} rx={size * 0.24} fill="none" stroke={ring} strokeWidth={6} />}
      <text y={size * 0.03} fill={ghost ? col : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.64} textAnchor="middle" dominantBaseline="central">
        {d}
      </text>
    </g>
  );
};

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RD} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 72, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

/** Centered card with a coloured left edge. */
const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color = C.ink, size = 44, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '22px 36px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900, color: C.ink, lineHeight: 1.25, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Sweep: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 600 }}>{children}</span>
  );
};

// ---------- shared figures ----------
const g = (a: number, b?: number) => {
  const f = useCurrentFrame();
  return ease(f, a, 10) * (b !== undefined ? fadeTo(f, b, 0, 10) : 1);
};
const SX = (k: number) => 510 + 180 * (k - 1);
const bump = (f: number, at0: number, w = 12) => Math.max(0, 1 - Math.abs(f - at0) / w);

/** Number strip 1..6 at height y. col/op/ring per tile. */
const Strip: React.FC<{ y?: number; size?: number; col?: (k: number) => string; op?: (k: number) => number; ring?: (k: number) => string | undefined }> = ({ y = 260, size = 120, col = () => GREY, op = () => 1, ring = () => undefined }) => (
  <>
    {[1, 2, 3, 4, 5, 6].map((k) => (
      <Tile key={k} d={String(k)} x={SX(k)} y={y} size={size} col={col(k)} o={op(k)} ring={ring(k)} />
    ))}
  </>
);

/** Amber frame around tiles a..b of a strip row at y. */
const Win: React.FC<{ a: number; b: number; y: number; size?: number; start: number; end?: number; dash?: boolean; pad?: number; pulse?: number; col?: string }> = ({ a, b, y, size = 120, start, end, dash, pad = 12, pulse = 0, col = AM }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0) return null;
  const x0 = SX(a) - size / 2 - pad;
  const w = SX(b) - SX(a) + size + 2 * pad;
  return (
    <rect x={x0} y={y - size / 2 - pad} width={w} height={size + 2 * pad} rx={26} opacity={o} fill={dash ? 'none' : `rgba(245,158,11,${0.16 + 0.2 * pulse})`} stroke={col} strokeWidth={dash ? 6 : 7 + 4 * pulse} strokeDasharray={dash ? '12 9' : undefined} />
  );
};

/** One window row: tiles a..b (first green), frame, "x2" arrow under it. */
const WinRow: React.FC<{ a: number; b: number; y: number; start: number; pulse?: number; arrow?: boolean; lit?: Record<number, number>; litEnd?: number; mul?: number }> = ({ a, b, y, start, pulse = 0, arrow = true, lit = {}, litEnd = NEVER, mul = 2 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const ks = Array.from({ length: b - a + 1 }, (_, i) => a + i);
  return (
    <g opacity={o}>
      <Win a={a} b={b} y={y} size={80} start={start} pad={9} pulse={pulse} />
      {ks.map((k) => (
        <Tile key={k} d={String(k)} x={SX(k)} y={y} size={80} col={k === a ? GN : AM} ring={lit[k] !== undefined && f >= lit[k] && f < litEnd ? RD : undefined} />
      ))}
      {arrow && b > a && (
        <g stroke={AM} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1={SX(a)} y1={y + 62} x2={SX(b) - 8} y2={y + 62} />
          <path d={`M ${SX(b) - 22} ${y + 52} L ${SX(b) - 6} ${y + 62} L ${SX(b) - 22} ${y + 72}`} />
        </g>
      )}
      <Lbl x={SX(a) - 62} y={y} text={`×${mul}`} size={48} color={AM} anchor="end" />
    </g>
  );
};

/** Vertical link between the same number in two rows. */
const Link: React.FC<{ k: number; y1: number; y2: number; start: number; end?: number }> = ({ k, y1, y2, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return o <= 0 ? null : <line x1={SX(k)} y1={y1 + 40} x2={SX(k)} y2={y2 - 40} stroke={RD} strokeWidth={9} strokeLinecap="round" opacity={o} />;
};

// ---------- case table (sol1) ----------
const TBL = [15, 65, 175, 65, 15, 1];
const CaseTable: React.FC<{ starts: number[]; labels: number; from?: [number, number]; pulse?: number[]; active?: number }> = ({ starts, labels, from = [1500, 520], pulse = [], active = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {TBL.map((v, m) => {
        const x = 285 + 270 * m;
        const p = ease(f, starts[m], 18);
        const bp = pulse[m] !== undefined ? bump(f, pulse[m]) : 0;
        return (
          <g key={m}>
            <rect x={x - 125} y={688} width={250} height={150} rx={22} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, labels, 10)} />
            <Lbl x={x} y={720} text={`smallest ${m + 1}`} size={48} color={m + 1 === active ? GN : C.muted} o={ease(f, labels, 10)} />
            {p > 0 && (
              <g transform={`translate(${x} ${from[1] + (800 - from[1]) * p}) translate(${(from[0] - x) * (1 - p)} 0) scale(${1 + 0.3 * bp})`}>
                <Lbl x={0} y={0} text={String(v)} size={60} color={bp > 0 ? RD : C.ink} />
              </g>
            )}
          </g>
        );
      })}
    </Stage>
  );
};
const NOW = -999;

// ---------- question card + choices ----------
const CHOICES = ['7/27', '7/12', '20/27', '5/6', '25/27'];

const ChoiceRow: React.FC<{ y: number; start: number; x?: number; w?: number; gap?: number; size?: number; wrap?: number }> = ({ y, start, x, w = 330, gap = 24, size = 52, wrap }) => {
  const f = useCurrentFrame();
  const left = x ?? (1920 - (5 * w + 4 * gap)) / 2;
  return (
    <div style={{ position: 'absolute', left, top: y, display: 'flex', gap, ...(wrap ? { flexWrap: 'wrap', width: wrap } : {}) }}>
      {CHOICES.map((v, i) => (
        <div key={v} style={{ ...fadeUp(f, start + i * 3, 10), width: w, justifyContent: 'center', whiteSpace: 'nowrap', background: C.card, borderRadius: 18, padding: '8px 0', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.68, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ n?: 'Four' | 'Three'; mul?: 'twice' | 'three times'; y?: number; w?: number; size?: number; a?: number; b?: number; c?: number; col?: [string, string, string] }> = ({ n = 'Four', mul = 'twice', y = 150, w = 1720, size = 52, a = NEVER, b = NEVER, c = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 6) }}>
      <Sweep on={a} color="rgba(245,158,11,0.32)">{n} fair six-sided dice</Sweep> are rolled. What is the probability that the{' '}
      <Sweep on={b} color="rgba(123,97,255,0.25)">largest number</Sweep> is{' '}
      <Sweep on={c} color="rgba(245,158,11,0.32)">more than {mul}</Sweep> the{' '}
      <Sweep on={c + 6} color="rgba(12,194,129,0.28)">smallest number</Sweep>?
    </div>
  );
};

const TrapHead: React.FC<{ t: string; start: number; end?: number }> = ({ t, start, end }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RD, opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>{t}</div>;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <DiceRow vals={[3, 3, 4, 6]} x0={690} y={450} gap={180} size={140} start={0} rings={{ 3: [VI, s(0, 0.25)], 0: [GN, s(0, 0.55)], 1: [GN, s(0, 0.55)] }} />
        <Lbl x={1230} y={310} text="largest 6" size={60} color={VI} o={ease(f, s(0, 0.25), 8)} />
        <Lbl x={780} y={310} text="smallest 3" size={60} color={GN} o={ease(f, s(0, 0.55), 8)} />
        <Lbl x={960} y={640} text="more than twice?" size={76} color={C.ink} o={ease(f, s(0, 0.8), 10) * fadeTo(f, s(1, 0), 0, 8)} />
        <XS x={1470} y={620} s={34} o={ease(f, s(1, 0.55), 8)} />
        <Lbl x={960} y={790} text="exactly twice" size={72} color={RD} o={ease(f, s(1, 0.75), 10)} />
      </Stage>
      <Eq x={560} y={570} tex={'2 \\times 3 = 6'} start={s(1, 0.1)} size={88} />
      <Eq x={1120} y={570} tex={'6 > 6'} start={s(1, 0.4)} size={88} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard a={s(0, 0.5)} b={s(1, 0.3)} c={s(1, 0.55)} size={54} />
      <ChoiceRow y={560} start={s(2, 0)} />
      <Stage>
        <DiceRow vals={[0, 0, 0, 0]} x0={690} y={745} gap={180} size={130} q />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const one = g(s(1, 0.02), s(2, 0));
  const two = g(s(2, 0.02));
  return (
    <>
      <Card x={410} y={160} w={1100} start={s(0, 0.4)} color={GN} size={58}>
        <span style={{ color: GN }}>wins:</span> largest &gt; 2 × smallest
      </Card>
      <Stage>
        <g opacity={one}>
          <DiceRow vals={[2, 2, 4, 5]} x0={690} y={480} gap={180} size={140} rings={{ 3: [VI, s(1, 0.25)], 0: [GN, s(1, 0.3)], 1: [GN, s(1, 0.3)] }} />
        </g>
        <g opacity={two}>
          <DiceRow vals={[3, 3, 4, 6]} x0={690} y={480} gap={180} size={140} rings={{ 3: [VI, s(2, 0.2)], 0: [GN, s(2, 0.25)], 1: [GN, s(2, 0.25)] }} />
        </g>
        <Lbl x={960} y={790} text="wins" size={76} color={C.green} o={g(s(1, 0.7), s(2, 0))} />
        <Lbl x={960} y={790} text="loses" size={76} color={RD} o={g(s(2, 0.75))} />
      </Stage>
      <Eq x={560} y={600} tex={'2 \\times 2 = 4'} start={s(1, 0.3)} end={s(2, 0)} size={84} />
      <Eq x={1120} y={600} tex={'5 > 4'} start={s(1, 0.55)} end={s(2, 0)} size={84} />
      <Eq x={560} y={600} tex={'2 \\times 3 = 6'} start={s(2, 0.3)} size={84} />
      <Eq x={1120} y={600} tex={'6 = 6'} start={s(2, 0.55)} size={84} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; head: string; variant?: boolean }> = ({ scene, head, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1130, background: C.card, borderRadius: 32, padding: '30px 46px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginBottom: 8 }}>{head}</div>
        {variant ? (
          <>
            Roll <b>three</b> fair dice. Is the largest more than <b style={{ color: AM }}>three times</b> the smallest? Probability?
          </>
        ) : (
          <>
            Roll <b>four</b> fair dice. Is the largest more than <b style={{ color: AM }}>twice</b> the smallest? Probability?
          </>
        )}
      </div>
      {!variant && <ChoiceRow y={590} start={8} size={48} w={350} gap={16} x={100} wrap={1130} />}
      {variant && (
        <Stage>
          <DiceRow vals={[0, 0, 0]} x0={380} y={640} gap={180} q />
        </Stage>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} head="Four dice" />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="Your turn" variant />;

// sol1-plan
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <DiceRow vals={[0, 0, 0, 0]} x0={690} y={230} gap={180} size={120} start={2} />
        {[0, 1, 2, 3].map((i) => (
          <Lbl key={i} x={690 + i * 180} y={345} text="6" size={64} o={ease(f, s(0, 0.45 + i * 0.1), 8)} />
        ))}
      </Stage>
      <Eq x={440} y={400} tex={'6 \\times 6 \\times 6 \\times 6 = 1296'} start={s(1, 0.5)} size={84} />
      <Card x={120} y={540} w={780} start={s(2, 0.2)} color={C.green} size={46} end={s(3, 0)}>
        <span style={{ color: C.green }}>win:</span> many shapes
      </Card>
      <Card x={960} y={540} w={860} start={s(2, 0.55)} color={RD} size={46} end={s(3, 0)}>
        <span style={{ color: RD }}>lose:</span> all ≤ 2 × smallest
      </Card>
      <Eq x={480} y={540} tex={'1296 - \\text{losing} = \\text{winning}'} start={s(3, 0.25)} size={76} />
      <CaseTable starts={[1e6, 1e6, 1e6, 1e6, 1e6, 1e6]} labels={s(3, 0.6)} />
    </>
  );
};


// sol1-one
const One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Strip col={(k) => (k === 1 ? GN : k === 2 ? AM : GREY)} op={(k) => (k <= 2 ? 1 : 1 - 0.65 * ease(f, s(0, 0.35), 10))} />
        <Win a={1} b={2} y={260} start={s(0, 0.35)} />
        <DiceRow vals={[2, 2, 2, 2]} x0={1360} y={470} gap={120} size={100} start={s(2, 0.1)} />
        <Lbl x={1540} y={590} text="smallest is 2, not 1" size={48} color={RD} o={ease(f, s(2, 0.2), 10)} />
      </Stage>
      <Eq x={650} y={370} tex={'2 \\times 1 = 2'} start={s(0, 0.4)} size={80} />
      <Eq x={650} y={500} tex={'2 \\times 2 \\times 2 \\times 2 = 16'} start={s(1, 0.4)} size={80} end={s(2, 0.45)} />
      <Eq x={650} y={500} tex={'16 - 1 = 15'} start={s(2, 0.55)} size={80} end={s(2, 0.92)} />
      <CaseTable starts={[s(2, 0.88), 1e6, 1e6, 1e6, 1e6, 1e6]} labels={0} from={[900, 540]} active={1} />
    </>
  );
};

// sol1-two
const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const drop = ease(f, s(2, 0.45), 10);
  const gone = fadeTo(f, s(3, 0), 0, 10);
  return (
    <>
      <Stage>
        <Strip col={(k) => (k === 2 ? GN : k === 3 || k === 4 ? AM : GREY)} op={(k) => (k >= 2 && k <= 4 ? (k === 2 ? 1 - 0.55 * drop : 1) : 0.3)} ring={(k) => (k === 2 && drop > 0.5 ? RD : undefined)} />
        <Win a={2} b={4} y={260} start={s(0, 0.4)} />
      </Stage>
      <g style={{ opacity: gone }}>
        <Eq x={600} y={360} tex={'2 \\times 2 = 4'} start={s(0, 0.4)} size={72} end={s(3, 0)} />
        <Eq x={600} y={455} tex={'3 \\times 3 \\times 3 \\times 3 = 3^4 = 81'} start={s(1, 0.45)} size={72} end={s(3, 0)} />
        <Eq x={600} y={550} tex={'\\text{only 3, 4: } 2^4 = 16'} start={s(2, 0.6)} size={72} end={s(3, 0)} />
      </g>
      <Eq x={700} y={450} tex={'81 - 16 = 65'} start={s(3, 0.3)} size={88} />
      <CaseTable starts={[NOW, s(3, 0.85), 1e6, 1e6, 1e6, 1e6]} labels={0} from={[900, 500]} active={2} />
    </>
  );
};

// sol1-three
const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const drop = ease(f, s(1, 0.5), 10);
  return (
    <>
      <Stage>
        <Strip col={(k) => (k === 3 ? GN : k >= 3 ? AM : GREY)} op={(k) => (k >= 3 ? (k === 3 ? 1 - 0.55 * drop : 1) : 0.3)} ring={(k) => (k === 3 && drop > 0.5 ? RD : undefined)} />
        <Win a={3} b={6} y={260} start={s(0, 0.4)} />
        <Lbl x={1390} y={595} text="3 choices, 4 times" size={48} color={AM} anchor="start" o={g(s(1, 0.6), s(2, 0))} />
      </Stage>
      <Eq x={600} y={360} tex={'2 \\times 3 = 6'} start={s(0, 0.4)} size={72} end={s(2, 0)} />
      <Eq x={600} y={455} tex={'4^4 = 256'} start={s(1, 0.1)} size={72} end={s(2, 0)} />
      <Eq x={600} y={550} tex={'\\text{only 4, 5, 6: } 3^4 = 81'} start={s(1, 0.55)} size={72} end={s(2, 0)} />
      <Eq x={700} y={450} tex={'256 - 81 = 175'} start={s(2, 0.15)} size={88} />
      <CaseTable starts={[NOW, NOW, s(2, 0.75), 1e6, 1e6, 1e6]} labels={0} from={[900, 500]} active={3} />
    </>
  );
};

// sol1-rest
const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const w1 = g(s(0, 0.3), s(2, 0));
  const w2 = g(s(2, 0.02), s(2, 0.58));
  const w3 = g(s(2, 0.6));
  const sm = f >= s(2, 0.6) ? 6 : f >= s(2, 0) ? 5 : 4;
  return (
    <>
      <Stage>
        <Strip col={(k) => (k === sm ? GN : k > sm ? AM : GREY)} op={(k) => (k < sm ? 0.3 : 1)} />
        <g opacity={w1}>
          <Win a={4} b={6} y={260} start={s(0, 0.3)} />
        </g>
        <Lbl x={1530} y={260} text="no 7 or 8" size={48} color={C.muted} anchor="start" o={ease(f, s(0, 0.55), 10) * fadeTo(f, s(1, 0), 0, 10)} />
        <g opacity={w2}>
          <Win a={5} b={6} y={260} start={s(2, 0.02)} />
        </g>
        <g opacity={w3}>
          <Win a={6} b={6} y={260} start={s(2, 0.6)} />
          <DiceRow vals={[6, 6, 6, 6]} x0={780} y={560} gap={120} size={100} start={s(2, 0.65)} />
          <Lbl x={1340} y={560} text="1 roll" size={56} color={VI} anchor="start" o={ease(f, s(2, 0.7), 10)} />
        </g>
      </Stage>
      <Eq x={650} y={370} tex={'2 \\times 4 = 8'} start={s(0, 0.4)} size={72} end={s(2, 0)} />
      <Eq x={650} y={470} tex={'3^4 - 2^4 = 81 - 16 = 65'} start={s(1, 0.35)} size={72} end={s(2, 0)} />
      <Eq x={650} y={380} tex={'2^4 - 1 = 15'} start={s(2, 0.28)} size={80} end={s(2, 0.6)} />
      <CaseTable starts={[NOW, NOW, NOW, s(1, 0.8), s(2, 0.45), s(2, 0.88)]} labels={0} from={[900, 500]} active={sm} />
    </>
  );
};

// sol1-total
const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rowsOut = fadeTo(f, s(2, 0), 0, 10);
  const fr = ease(f, s(2, 0.25), 12);
  return (
    <>
      <g style={{ opacity: rowsOut }}>
        <Eq x={270} y={330} tex={'15 + 65 + 175 + 65 + 15 + 1 = 336'} start={s(0, 0.55)} size={80} end={s(2, 0)} />
        <Eq x={560} y={470} tex={'1296 - 336 = 960'} start={s(1, 0.25)} size={88} end={s(2, 0)} />
      </g>
      <Stage>
        <g opacity={fr}>
          <Lbl x={570} y={410} text="960" size={96} />
          <line x1={470} y1={470} x2={670} y2={470} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <Lbl x={570} y={535} text="1296" size={96} />
          <Lbl x={760} y={470} text="=" size={96} o={ease(f, s(2, 0.45), 10)} />
          <g opacity={ease(f, s(2, 0.45), 10)}>
            <Lbl x={900} y={410} text="20" size={96} color={C.green} />
            <line x1={840} y1={470} x2={960} y2={470} stroke={C.green} strokeWidth={8} strokeLinecap="round" />
            <Lbl x={900} y={535} text="27" size={96} color={C.green} />
          </g>
          <g opacity={ease(f, s(2, 0.35), 10)} stroke={AM} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 640 350 Q 735 290 830 350" />
            <path d="M 818 334 L 832 352 L 810 356" />
            <path d="M 640 590 Q 735 650 830 590" />
            <path d="M 818 606 L 832 588 L 810 584" />
          </g>
          <Lbl x={735} y={300} text="÷ 48" size={52} color={AM} o={ease(f, s(2, 0.35), 10)} />
          <Lbl x={735} y={650} text="÷ 48" size={52} color={AM} o={ease(f, s(2, 0.35), 10)} />
        </g>
      </Stage>
      <Answer x={1450} y={470} value="C" start={s(2, 0.88)} chime={CHIME} />
      <CaseTable starts={[NOW, NOW, NOW, NOW, NOW, NOW]} labels={0} pulse={[s(0, 0.05), s(0, 0.16), s(0, 0.27), s(0, 0.38), s(0, 0.49), s(0, 0.6)]} />
    </>
  );
};

// sol2-windows
const WIN_ROWS: [number, number, number][] = [[1, 2, 400], [2, 4, 520], [3, 6, 640]];
const Windows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const starts = [s(1, 0.5), s(1, 0.68), s(1, 0.86)];
  const lines4 = [s(4, 0.1), s(4, 0.35), s(4, 0.6)];
  return (
    <>
      <Stage>
        <Strip />
        <g opacity={g(s(0, 0.5), s(1, 0.4))}>
          <Win a={1} b={1} y={260} start={s(0, 0.5)} end={s(1, 0.45)} />
        </g>
        {WIN_ROWS.map(([a, b, y], i) => (
          <WinRow key={i} a={a} b={b} y={y} start={starts[i]} pulse={bump(f, lines4[i], 14)} />
        ))}
        <g opacity={g(s(2, 0.05), s(3, 0))}>
          <DiceRow vals={[2, 4, 3, 3]} x0={520} y={770} gap={120} size={100} start={s(2, 0.08)} />
          <Lbl x={1020} y={770} text="largest 4 ≤ 2 × 2" size={52} anchor="start" o={ease(f, s(2, 0.4), 10)} />
          <Lbl x={1560} y={770} text="loses" size={60} color={RD} anchor="start" o={ease(f, s(2, 0.7), 10)} />
        </g>
        {[[4, 6], [5, 6], [6, 6]].map(([a, b], i) => (
          <Win key={i} a={a} b={b} y={640} size={80} pad={3} dash col={VI} start={[s(3, 0.2), s(3, 0.5), s(3, 0.75)][i]} end={s(4, 0)} />
        ))}
      </Stage>
    </>
  );
};

// sol2-count
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Strip />
        {WIN_ROWS.map(([a, b, y], i) => (
          <WinRow key={i} a={a} b={b} y={y} start={-999} pulse={0} lit={i === 0 ? { 2: s(2, 0.15) } : i === 1 ? { 2: s(2, 0.15), 3: s(3, 0.15), 4: s(3, 0.15) } : { 3: s(3, 0.15), 4: s(3, 0.15) }} litEnd={s(4, 0)} />
        ))}
        <Link k={2} y1={400} y2={520} start={s(2, 0.15)} end={s(3, 0)} />
        <Link k={3} y1={520} y2={640} start={s(3, 0.15)} end={s(4, 0)} />
        <Link k={4} y1={520} y2={640} start={s(3, 0.15)} end={s(4, 0)} />
        <g opacity={g(s(2, 0.1), s(3, 0))}>
          <DiceRow vals={[2, 2, 2, 2]} x0={100} y={470} gap={90} size={80} start={s(2, 0.12)} />
          <Lbl x={235} y={560} text="1 roll, twice" size={52} color={RD} o={ease(f, s(2, 0.5), 10)} />
        </g>
        <g opacity={g(s(3, 0.2), s(4, 0))}>
          <Lbl x={290} y={560} text="rolls, twice" size={52} color={RD} />
        </g>
        <g opacity={g(s(4, 0.1))}>
          <Lbl x={290} y={520} text="nothing shared" size={56} color={C.muted} />
        </g>
        {[0, 2].map((r) => (
          <rect key={r} x={SX(r === 0 ? 1 : 3) - 52} y={WIN_ROWS[r][2] - 52} width={SX(r === 0 ? 2 : 6) - SX(r === 0 ? 1 : 3) + 104} height={104} rx={26} fill="none" stroke={C.green} strokeWidth={8} opacity={ease(f, s(4, 0.1), 10)} />
        ))}
      </Stage>
      <Eq x={1560} y={365} tex={'2^4 = 16'} start={s(0, 0.35)} size={60} />
      <Eq x={1560} y={485} tex={'3^4 = 81'} start={s(0, 0.6)} size={60} />
      <Eq x={1560} y={605} tex={'4^4 = 256'} start={s(0, 0.85)} size={60} />
      <Eq x={520} y={745} tex={'16 + 81 + 256 = 353'} start={s(1, 0.5)} size={68} />
      <Eq x={150} y={440} tex={'2^4 = 16'} start={s(3, 0.15)} end={s(4, 0)} size={76} />
    </>
  );
};

// sol2-total
const Total2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Eq x={420} y={290} tex={'353 - 1 - 16 = 336'} start={s(0, 0.2)} end={s(2, 0)} size={96} />
      <Stage>
        <CK x={1470} y={345} o={ease(f, s(0, 0.7), 8) * fadeTo(f, s(2, 0), 0, 10)} s={36} />
      </Stage>
      <Eq x={420} y={430} tex={'1296 - 336 = 960'} start={s(1, 0.1)} end={s(2, 0)} size={88} />
      <Eq x={520} y={620} tex={'\\dfrac{960}{1296} = \\dfrac{20}{27}'} start={s(1, 0.5)} end={s(2, 0)} size={96} />
      <Sequence from={Math.max(0, s(1, 0.9))} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Card x={260} y={380} w={1400} start={s(2, 0.3)} color={AM} size={54}>
        Ranges with small overlaps? <span style={{ color: AM }}>Use windows.</span>
      </Card>
    </>
  );
};

// traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const kInStrip = (k: number) => k >= 3;
  return (
    <>
      <TrapHead t="Choice A" start={s(0, 0.05)} end={s(1, 0)} />
      <Eq x={440} y={270} tex={'\\dfrac{336}{1296} = \\dfrac{7}{27}'} start={s(0, 0.15)} end={s(1, 0)} size={88} />
      <div style={{ position: 'absolute', left: 1330, top: 295, fontSize: 64, fontWeight: 900, color: RD, opacity: g(s(0, 0.35), s(1, 0)) }}>loses</div>
      <Eq x={560} y={570} tex={'1 - \\dfrac{7}{27} = \\dfrac{20}{27}'} start={s(0, 0.65)} end={s(1, 0)} size={88} />
      <TrapHead t="Choice B" start={s(1, 0.05)} end={s(2, 0)} />
      <Eq x={400} y={235} tex={'3 \\text{ dice: } 6^3 = 216'} start={s(1, 0.15)} end={s(2, 0)} size={60} />
      <Eq x={400} y={320} tex={'\\text{losing: } 2^3 + 3^3 + 4^3 - 1 - 2^3 = 90'} start={s(1, 0.3)} end={s(2, 0)} size={56} />
      <Eq x={400} y={405} tex={'216 - 90 = 126'} start={s(1, 0.45)} end={s(2, 0)} size={64} />
      <Eq x={560} y={520} tex={'\\dfrac{126}{216} = \\dfrac{7}{12}'} start={s(1, 0.6)} end={s(2, 0)} size={88} />
      <TrapHead t="Choice D" start={s(2, 0.05)} end={s(4, 0)} />
      <Eq x={430} y={240} tex={'1 - \\dfrac{5}{6} = \\dfrac{1}{6}'} start={s(2, 0.2)} end={s(4, 0)} size={64} />
      <Eq x={430} y={405} tex={'1296 \\times \\dfrac{1}{6} = 216'} start={s(2, 0.5)} end={s(4, 0)} size={72} />
      <div style={{ position: 'absolute', left: 1330, top: 430, fontSize: 56, fontWeight: 900, color: RD, opacity: g(s(2, 0.6), s(4, 0)) }}>losing rolls</div>
      <Eq x={640} y={690} tex={'256 > 216'} start={s(3, 0.6)} end={s(4, 0)} size={88} color={RD} />
      <TrapHead t="Choice E" start={s(4, 0.05)} />
      <Eq x={400} y={290} tex={'15 + \\textcolor{#9aa3b5}{\\cancel{65}} + \\textcolor{#9aa3b5}{\\cancel{175}} + 65 + 15 + 1 = 96'} start={s(4, 0.3)} size={68} />
      <Eq x={520} y={460} tex={'1 - \\dfrac{96}{1296} = \\dfrac{25}{27}'} start={s(4, 0.65)} size={88} />
      <Stage>
        <g opacity={g(s(3, 0.05), s(4, 0))}>
          {[3, 4, 5, 6].map((k) => (
            <Tile key={k} d={String(k)} x={SX(k)} y={610} size={96} col={k === 3 ? GN : AM} />
          ))}
          <Win a={3} b={6} y={610} size={96} start={s(3, 0.1)} />
        </g>
        <g opacity={g(s(4, 0.35))}>
          <Lbl x={960} y={775} text="skipped smallest 2 and 3" size={52} color={RD} />
        </g>
      </Stage>
    </>
  );
};

// variant
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard n="Three" mul="three times" y={170} size={56} a={s(0, 0.7)} b={s(1, 0.3)} c={s(1, 0.6)} />
      <Stage>
        <DiceRow vals={[0, 0, 0]} x0={780} y={640} gap={180} q start={s(0, 0.4)} />
      </Stage>
    </>
  );
};

// variant-sol
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const fin = s(6, 0);
  const out = fadeTo(f, fin, 0, 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Strip y={230} size={110} />
          <WinRow a={1} b={3} y={525} mul={3} start={s(1, 0.3)} lit={{ 2: s(4, 0.2), 3: s(4, 0.2) }} />
          <WinRow a={2} b={6} y={655} mul={3} start={s(2, 0.2)} lit={{ 2: s(4, 0.2), 3: s(4, 0.2) }} />
          {[[3, 6], [4, 6], [5, 6], [6, 6]].map(([a, b], i) => (
            <Win key={i} a={a} b={b} y={655} size={80} pad={3} dash col={VI} start={[s(2, 0.45), s(2, 0.6), s(2, 0.75), s(2, 0.88)][i]} end={s(3, 0)} />
          ))}
          <Link k={2} y1={525} y2={655} start={s(4, 0.2)} />
          <Link k={3} y1={525} y2={655} start={s(4, 0.2)} />
          <g opacity={g(s(4, 0.3))}>
            <Lbl x={260} y={590} text="counted twice" size={52} color={RD} />
          </g>
        </Stage>
        <Eq x={120} y={350} tex={'6 \\times 6 \\times 6 = 216'} start={s(0, 0.4)} size={72} />
        <Eq x={1000} y={350} tex={'3 \\times 1 = 3'} start={s(1, 0.15)} end={s(2, 0)} size={72} />
        <Eq x={1000} y={350} tex={'3 \\times 2 = 6'} start={s(2, 0.1)} size={72} />
        <Eq x={1560} y={490} tex={'3^3 = 27'} start={s(1, 0.65)} size={64} />
        <Eq x={1560} y={620} tex={'5^3 = 125'} start={s(3, 0.5)} size={64} />
        <Eq x={80} y={440} tex={'2^3 = 8'} start={s(4, 0.45)} size={72} />
        <Eq x={560} y={745} tex={'27 + 125 - 8 = 144'} start={s(5, 0.3)} size={68} />
      </div>
      <Eq x={560} y={300} tex={'216 - 144 = 72'} start={s(6, 0.15)} size={92} />
      <Eq x={520} y={500} tex={'\\dfrac{72}{216} = \\dfrac{1}{3}'} start={s(6, 0.5)} size={104} />
      <Answer x={1480} y={470} value="1/3" start={s(6, 0.93)} chime={CHIME} />
    </>
  );
};

// recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, s(1, 0.1), 0.3, 12)}>
          <Strip col={(k) => (k === 2 ? GN : GREY)} op={(k) => (k <= 4 ? 1 : 0.5)} />
          <Win a={2} b={4} y={260} start={s(0, 0.45)} />
          <g opacity={ease(f, s(0, 0.6), 10)} stroke={AM} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${SX(2)} 350 Q ${(SX(2) + SX(4)) / 2} 420 ${SX(4) - 10} 350`} />
            <path d={`M ${SX(4) - 28} 346 L ${SX(4) - 8} 350 L ${SX(4) - 20} 368`} />
          </g>
          <Lbl x={SX(3)} y={440} text="fix the smallest, stretch to its double" size={52} color={AM} o={ease(f, s(0, 0.6), 10)} />
        </g>
      </Stage>
      <Eq x={300} y={560} tex={'\\text{all} - \\text{losing} = \\text{winning}'} start={s(1, 0.25)} size={92} />
      <SignOff start={s(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-plan': Plan,
  'sol1-one': One,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-rest': Rest,
  'sol1-total': Total1,
  'sol2-windows': Windows,
  'sol2-count': Count,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four pip dice 3, 3 / 4, 6; rings only. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>More Than</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Double?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Die v={3} x={170} y={190} size={250} ring={GN} />
      <Die v={3} x={510} y={190} size={250} ring={GN} />
      <Die v={4} x={170} y={500} size={250} />
      <Die v={6} x={510} y={500} size={250} ring={VI} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
