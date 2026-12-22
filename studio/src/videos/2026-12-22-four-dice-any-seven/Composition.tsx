import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-four-dice-any-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// ---------- colours: one per partner pair; red only for a 7-pair / traps ----------
const GR = '#0cc281'; // {1,6}
const PU = '#7b61ff'; // {2,5}
const AM = '#f59e0b'; // {3,4}
const RD = '#ef4343';
const GOOD = '#21c45d';
const pc = (v: number) => (v === 1 || v === 6 ? GR : v === 2 || v === 5 ? PU : AM);
const tc = (v: number) => T`\textcolor{${pc(v)}}{${v}}`; // coloured digit in Tex
const FAR = 1e7;

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.25], [0.27, 0.5], [0.27, 0.75], [0.73, 0.25], [0.73, 0.5], [0.73, 0.75]],
};
const Die: React.FC<{ x: number; y: number; v: number; size?: number; bc?: string; o?: number; s?: number; rot?: number; glow?: string }> = ({ x, y, v, size = 130, bc = '#333', o = 1, s = 1, rot = 0, glow }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', background: '#fff', border: `${bc === '#333' ? 4 : 7}px solid ${bc}`, borderRadius: size * 0.17, opacity: o, transform: `scale(${s}) rotate(${rot}deg)`, boxShadow: glow ? `0 0 34px ${glow}` : '0 6px 16px rgba(30,40,80,0.16)' }}>
      {PIPS[v].map(([px, py], i) => (
        <div key={i} style={{ position: 'absolute', left: px * size - size * 0.085, top: py * size - size * 0.085, width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: '#333' }} />
      ))}
    </div>
  );

/** A red (or grey) arc over/under two dice, with an optional "7" on it. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; dir?: number; prog?: number; o?: number; color?: string; label?: string | null; lr?: number; w?: number; lt?: number }> = ({ x1, x2, y, h, dir = 1, prog = 1, o = 1, color = RD, label = '7', lr = 36, w = 9, lt = 0.5 }) => {
  if (o <= 0 || prog <= 0) return null;
  const mx = x1 + (x2 - x1) * lt;
  const ay = y - dir * 4 * h * lt * (1 - lt);
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} Q ${mx} ${y - dir * 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
      {label && prog > 0.85 && (
        <>
          <circle cx={mx} cy={ay} r={lr} fill={color} />
          <text x={mx} y={ay} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={lr * 1.3} textAnchor="middle" dominantBaseline="central">
            {label}
          </text>
        </>
      )}
    </g>
  );
};

type ArcSpec = { i: number; j: number; prog?: number; o?: number; color?: string; label?: string | null; lr?: number; w?: number; lt?: number };
/** A row of dice with arcs over them. (x, y) = top-left of the first die. */
const Roll: React.FC<{ x: number; y: number; vals: number[]; size?: number; gap?: number; arcs?: ArcSpec[]; o?: number; pair?: boolean; marks?: (number | null)[]; dieO?: number[] }> = ({ x, y, vals, size = 110, gap = 30, arcs = [], o = 1, pair = true, dieO }) => {
  if (o <= 0) return null;
  const cx = (i: number) => x + i * (size + gap) + size / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        {arcs.map((a, k) => {
          const d = Math.abs(a.i - a.j);
          return <Arc key={k} x1={cx(a.i)} x2={cx(a.j)} y={y - 2} h={size * (0.5 + 0.32 * (d - 1))} prog={a.prog} o={a.o} color={a.color} label={a.label} lr={a.lr} w={a.w} lt={a.lt} />;
        })}
      </Stage>
      {vals.map((v, i) => (
        <Die key={i} x={x + i * (size + gap)} y={y} v={v} size={size} bc={pair ? pc(v) : '#333'} o={dieO ? dieO[i] : 1} />
      ))}
    </div>
  );
};

// ---------- layout helpers ----------
/** Fades a group in at frame a, out at frame b. */
const G: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = FAR, children }) => {
  const f = useCurrentFrame();
  const o = (a <= 0 ? 1 : ease(f, a, 10)) * (1 - ease(f, b - 10, 10));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const X: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; w?: number; center?: boolean }> = ({ x, y, start, tex, size = 64, color = C.ink, w, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; center?: boolean; weight?: number; nowrap?: boolean; children: React.ReactNode }> = ({ x, y, start, w = 900, size = 50, color = C.ink, center, weight = 800, nowrap, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: center ? 'center' : 'left', whiteSpace: nowrap ? 'nowrap' : undefined, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; color?: string; fill?: string; children: React.ReactNode }> = ({ x, y, w, start, color = C.violet, fill = C.card, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', textAlign: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};
const Cell: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; fill?: string; children: React.ReactNode }> = ({ x, y, w, h, start, color = C.line, fill = C.card, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: fill, border: `5px solid ${color}`, borderRadius: 22, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
    </div>
  );
};
const SafeBadge: React.FC<{ x: number; y: number; start: number; good?: boolean; text: string }> = ({ x, y, start, good = true, text }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  const col = good ? GOOD : RD;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 50, fontWeight: 900, color: col, transform: `scale(${p})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <svg width={64} height={64} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={col} />
        {good ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
      {text}
    </div>
  );
};
const Felt: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 48, background: 'radial-gradient(ellipse at 50% 40%, #d9e9df 0%, #c3dacb 100%)', border: '10px solid #a7c4b3', boxSizing: 'border-box', boxShadow: '0 12px 30px rgba(30,40,80,0.10)' }} />
);

// ---------- the question card + choices (shared by question / try1 / sol1-total) ----------
const CH = [T`\dfrac{77}{216}`, T`\dfrac{1}{2}`, T`\dfrac{139}{216}`, T`\dfrac{2}{3}`, T`\dfrac{3}{4}`];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; w?: number; h?: number }> = ({ i, x, y, start, glow = 0, w = 330, h = 140 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: glow > 0 ? 'rgba(33,196,93,0.2)' : C.card, border: `5px solid ${glow > 0 ? GOOD : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...(glow > 0 ? {} : fadeUp(f, start, 10)) }}>
      <span style={{ fontSize: 48, color: C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={56} />
    </div>
  );
};
const chipPos = (i: number): [number, number] => [80 + (i % 3) * 350, 410 + Math.floor(i / 3) * 165];
const QCard: React.FC<{ start0?: number; start1?: number }> = ({ start0 = 0, start1 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1060, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      <div style={fadeUp(f, start0)}>
        Four fair six-sided dice are rolled.
      </div>
      <div style={{ ...fadeUp(f, start1), marginTop: 8 }}>
        What is the probability that <b>some two</b> of the dice show numbers that add up to <b>7</b>?
      </div>
    </div>
  );
};
const QDice: React.FC = () => <Roll x={1260} y={170} vals={[6, 2, 4, 1]} size={110} gap={30} pair={false} />;

// ---------- pair chips (right panel) and the shrunk strip ----------
const PAIRS: [number, number][] = [[1, 6], [2, 5], [3, 4]];
const PairChips: React.FC<{ starts: number[]; x?: number; y0?: number }> = ({ starts, x = 1280, y0 = 170 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PAIRS.map(([a, b], i) => {
        const p = pop(f, starts[i]);
        if (p <= 0.01) return null;
        const col = pc(a);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y0 + i * 150, width: 540, height: 124, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `7px solid ${col}`, borderRadius: 28, transform: `scale(${p})`, boxShadow: '0 8px 22px rgba(30,40,80,0.10)' }}>
            <Tex tex={T`\textcolor{${col}}{${a}+${b}=7}`} size={70} />
          </div>
        );
      })}
    </>
  );
};
const Strip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 1040, top: 108, display: 'flex', gap: 12, opacity: o }}>
      {PAIRS.map(([a, b], i) => (
        <div key={i} style={{ width: 270, height: 80, whiteSpace: 'nowrap', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `5px solid ${pc(a)}`, borderRadius: 20 }}>
          <Tex tex={T`\textcolor{${pc(a)}}{${a}+${b}=7}`} size={48} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const x0 = 570;
  const sz = 150;
  const rots = [-6, 5, -4, 7];
  const arcO = 1 - 0.65 * ease(f, l(1, 0), 14);
  const qo = pop(f, l(1, 0.08));
  return (
    <>
      <Felt x={200} y={150} w={1520} h={660} />
      <Stage>
        <Arc x1={x0 + sz / 2} x2={x0 + 3 * (sz + 60) + sz / 2} y={376} h={180} prog={ease(f, l(0, 0.3), 26)} o={arcO} lr={42} w={11} />
      </Stage>
      {[6, 2, 4, 1].map((v, i) => (
        <Die key={i} x={x0 + i * (sz + 60)} y={380} v={v} size={sz} rot={rots[i]} />
      ))}
      <Tag x={870} y={256} start={l(0, 0.55)} color={RD} size={52}>
        WIN!
      </Tag>
      {qo > 0.01 && (
        <div style={{ position: 'absolute', left: 860, top: 560, width: 200, textAlign: 'center', fontSize: 230, fontWeight: 900, color: C.violet, lineHeight: 1, transform: `scale(${qo})` }}>?</div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start0={l(0, 0.05)} start1={l(1, 0.05)} />
      <G a={l(0, 0.1)}>
        <QDice />
      </G>
      {CH.map((_, i) => {
        const [x, y] = chipPos(i);
        return <Chip key={i} i={i} x={x} y={y} start={i < 2 ? l(3, i === 0 ? 0.1 : 0.55) : l(4, [0, 0, 0.05, 0.4, 0.7][i])} />;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const LN: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]];
  const redAt = l(0, 0.62);
  const arcs: ArcSpec[] = LN.map(([i, j], k) => {
    const hot = i === 1 && j === 2;
    return { i, j, prog: ease(f, l(0, 0.05 + k * 0.07), 14), color: hot && f >= redAt ? RD : '#b8bdca', label: hot && f >= redAt ? '7' : null, w: hot && f >= redAt ? 10 : 5, o: 1 - 0.8 * ease(f, l(1, 0), 14) * (hot ? 0 : 1) };
  });
  return (
    <>
      <Roll x={640} y={390} vals={[3, 5, 2, 3]} size={130} gap={40} arcs={arcs} pair={false} />
      {[0, 1, 2, 3].map((i) => (
        <Note key={i} x={640 + i * 170 - 10} y={528} w={150} center size={44} start={0} color={C.muted} nowrap>
          die {i + 1}
        </Note>
      ))}
      <Tag x={790} y={112} start={l(0, 0.1)} color={C.violet} size={50}>
        any pair of dice
      </Tag>
      <G a={l(0, 0.75)} b={l(1, 0)}>
        <Box x={360} y={620} w={1200} start={l(0, 0.78)} color={RD}>
          one pair adding to 7 is <span style={{ color: RD }}>enough to win</span>
        </Box>
      </G>
      {[0, 1, 2, 3].map((i) => (
        <Note key={i} x={640 + i * 170 - 20} y={590} w={170} center size={46} start={l(1, 0.1 + i * 0.08)} color={C.violet} nowrap>
          6 ways
        </Note>
      ))}
      <X x={260} y={670} w={1400} center start={l(1, 0.45)} tex={T`6\times6\times6\times6=6^4=1296`} size={84} />
      <Note x={260} y={790} w={1400} center size={44} start={l(1, 0.82)} color={C.muted}>
        equally likely rolls
      </Note>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <QDice />
    {CH.map((_, i) => {
      const [x, y] = chipPos(i);
      return <Chip key={i} i={i} x={x} y={y} start={0} />;
    })}
    <Countdown scene={scene} seconds={5} x={1500} y={590} tick={TICK} />
  </>
);

const FlipCard: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const ang = ease(f, start, 24) * 180;
  const sx = Math.abs(Math.cos((ang * Math.PI) / 180));
  const back = ang >= 90;
  const o = ease(f, 0, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 520, height: 260, opacity: o, transform: `scaleX(${Math.max(sx, 0.02)})`, background: back ? 'rgba(33,196,93,0.18)' : 'rgba(239,67,67,0.14)', border: `8px solid ${back ? GOOD : RD}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, color: back ? '#12843b' : RD, boxShadow: '0 12px 30px rgba(30,40,80,0.10)' }}>
      {back ? 'SAFE' : 'WIN'}
    </div>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 100;
  const G0 = 24;
  const rows: { vals: number[]; arcs: [number, number][]; tag: string }[] = [
    { vals: [1, 6, 2, 2], arcs: [[0, 1]], tag: '1 pair' },
    { vals: [1, 6, 2, 5], arcs: [[0, 1], [2, 3]], tag: '2 pairs' },
    { vals: [1, 6, 6, 6], arcs: [[0, 1], [0, 2], [0, 3]], tag: '3 pairs' },
  ];
  const f = useCurrentFrame();
  return (
    <>
      <G b={l(1, 0)}>
        {rows.map((r, k) => {
          const st = l(0, 0.1 + k * 0.28);
          const p = ease(f, st, 14);
          return (
            <div key={k} style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
              <Roll x={110} y={190 + k * 190} vals={r.vals} size={S} gap={G0} pair={false} arcs={r.arcs.map(([i, j], q) => ({ i, j, prog: ease(f, st + 8 + q * 5, 14), lr: 26, w: 8, label: r.arcs.length === 3 ? null : '7' }))} />
              <Note x={640} y={212 + k * 190} w={300} size={54} color={RD} start={st + 6}>
                {r.tag}
              </Note>
            </div>
          );
        })}
        <Note x={110} y={745} w={900} size={46} color={C.muted} start={l(0, 0.8)}>
          so many shapes to count!
        </Note>
      </G>
      <G a={l(1, 0)} b={l(3, 0)}>
        <FlipCard x={300} y={190} start={l(1, 0.2)} />
        <X x={120} y={560} w={1100} center start={l(1, 0.55)} tex={T`\text{Winning}=1296-\text{Safe}`} size={78} />
      </G>
      <PairChips starts={[l(2, 0.32), l(2, 0.55), l(2, 0.78)]} />
      <G a={l(3, 0.05)}>
        <Roll x={100} y={250} vals={[2, 2, 6, 3]} size={110} gap={30} />
        <SafeBadge x={690} y={280} start={l(3, 0.3)} text="safe" />
        <Roll x={100} y={470} vals={[2, 5, 1, 1]} size={110} gap={30} arcs={[{ i: 0, j: 1, prog: ease(f, l(3, 0.5), 16) }]} />
        <SafeBadge x={690} y={500} start={l(3, 0.62)} good={false} text="a 7!" />
      </G>
      <G a={l(4, 0.1)}>
        <Box x={100} y={660} w={1080} start={l(4, 0.15)} color={C.violet}>
          at most <span style={{ color: C.violet }}>ONE</span> number from each pair
        </Box>
      </G>
    </>
  );
};

const HEAD = ['1 number', '2 numbers', '3 numbers', '4 numbers'];
const CX = [100, 410, 720, 1030];
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const active = f < l(2, 0) ? -1 : f < l(3, 0) ? 0 : f < l(7, 0) ? 1 : 2;
  const crossO = ease(f, l(1, 0.7), 12);
  const WY = 500;
  const res: [number, number, string][] = [
    [0, l(2, 0.88), '6'],
    [1, l(6, 0.5), '168'],
    [2, l(10, 0.9), '288'],
  ];
  const slotDice = (vals: (number | null)[], y: number, o = 1) => vals.map((v, i) => (v === null ? (
    <div key={i} style={{ position: 'absolute', left: 100 + i * 140, top: y, width: 110, height: 110, boxSizing: 'border-box', border: `5px dashed ${C.line}`, borderRadius: 19, opacity: o }} />
  ) : <Die key={i} x={100 + i * 140} y={y} v={v} size={110} bc={pc(v)} o={o} />));
  const strips: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  return (
    <>
      <Strip start={l(0, 0.1)} />
      {HEAD.map((h, i) => (
        <Cell key={i} x={CX[i]} y={215} w={290} h={72} start={i < 3 ? l(0, 0.1 + i * 0.25) : l(1, 0.3)} color={active === i ? C.violet : i === 3 ? RD : C.line} fill={active === i ? C.violetSoft : C.card}>
          <span style={{ fontSize: 44, fontWeight: 900, color: i === 3 ? RD : C.ink }}>{h}</span>
        </Cell>
      ))}
      {crossO > 0 && (
        <svg style={{ position: 'absolute', left: CX[3], top: 215, width: 290, height: 72, opacity: crossO }} viewBox="0 0 290 72">
          <line x1={10} y1={62} x2={280} y2={10} stroke={RD} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
      {res.map(([c, st, v]) => (
        <Cell key={c} x={CX[c]} y={298} w={290} h={88} start={st} color={C.primary} fill="rgba(12,194,129,0.1)">
          <Tex tex={v} size={64} />
        </Cell>
      ))}
      {/* line 1: four numbers */}
      <G a={l(1, 0)} b={l(2, 0)}>
        <Roll x={100} y={WY} vals={[1, 2, 3, 4]} size={110} gap={30} arcs={[{ i: 2, j: 3, prog: ease(f, l(1, 0.35), 16) }]} />
        <Note x={780} y={WY - 10} w={1050} size={46} start={l(1, 0.5)}>
          Only 3 pairs, so 4 different numbers must include a whole pair.
        </Note>
      </G>
      {/* line 2: case one */}
      <G a={l(2, 0)} b={l(3, 0)}>
        <Roll x={100} y={WY} vals={[3, 3, 3, 3]} size={110} gap={30} />
        {[1, 2, 3, 4, 5, 6].map((v, k) => (
          <Cell key={v} x={720 + (k % 3) * 200} y={WY - 10 + Math.floor(k / 3) * 90} w={176} h={72} start={l(2, 0.45 + k * 0.07)} color={pc(v)}>
            <span style={{ fontSize: 46, fontWeight: 900, color: pc(v), letterSpacing: 4 }}>{String(v).repeat(4)}</span>
          </Cell>
        ))}
        <Note x={1360} y={WY + 20} w={400} size={52} start={l(2, 0.82)} color={C.primary}>
          6 rolls
        </Note>
      </G>
      {/* line 3: pick two pairs */}
      <G a={l(3, 0)} b={l(4, 0)}>
        {[[0, 1], [0, 2], [1, 2]].map(([a, b], k) => (
          <Cell key={k} x={100 + k * 400} y={WY} w={370} h={120} start={l(3, 0.3 + k * 0.17)} color={C.violet}>
            <Tex tex={T`\textcolor{${pc(PAIRS[a][0])}}{\{${PAIRS[a][0]},${PAIRS[a][1]}\}}\ \textcolor{${pc(PAIRS[b][0])}}{\{${PAIRS[b][0]},${PAIRS[b][1]}\}}`} size={52} />
          </Cell>
        ))}
        <X x={1330} y={WY + 10} start={l(3, 0.82)} tex={T`3\text{ ways}`} size={64} />
      </G>
      {/* line 4: one number from each pair */}
      <G a={l(4, 0)} b={l(5, 0)}>
        <X x={100} y={WY - 20} start={l(4, 0.05)} tex={T`\textcolor{#0cc281}{\{\boxed{1},6\}}\quad\textcolor{#f59e0b}{\{\boxed{3},4\}}\ \Rightarrow\ \{3,1\}`} size={66} />
        <X x={100} y={WY + 130} start={l(4, 0.25)} tex={T`2\times2`} size={78} />
        <X x={520} y={WY + 130} start={l(4, 0.55)} tex={T`3\times4=12\ \text{choices}`} size={78} />
      </G>
      {/* line 5: sixteen minus two */}
      <G a={l(5, 0)} b={l(6, 0)}>
        {[0, 1, 2, 3].map((i) => (
          <Cell key={i} x={100 + i * 210} y={WY - 10} w={190} h={110} start={l(5, 0.04 + i * 0.05)} color={C.line}>
            <Tex tex={T`${tc(3)}\text{ or }${tc(1)}`} size={50} />
          </Cell>
        ))}
        <X x={100} y={WY + 140} start={l(5, 0.3)} tex={T`2^4=16`} size={84} />
        <Note x={1060} y={WY - 10} w={500} size={56} start={l(5, 0.48)} color={C.muted}>
          3 3 3 3
        </Note>
        <Note x={1060} y={WY + 70} w={500} size={56} start={l(5, 0.52)} color={C.muted}>
          1 1 1 1
        </Note>
        {f >= l(5, 0.6) && (
          <svg style={{ position: 'absolute', left: 1040, top: WY - 10, width: 400, height: 170, opacity: ease(f, l(5, 0.6), 10) }} viewBox="0 0 400 170">
            <line x1={0} y1={38} x2={260} y2={38} stroke={RD} strokeWidth={7} strokeLinecap="round" />
            <line x1={0} y1={118} x2={260} y2={118} stroke={RD} strokeWidth={7} strokeLinecap="round" />
          </svg>
        )}
        <X x={1060} y={WY + 140} start={l(5, 0.78)} tex={T`16-2=14`} size={84} />
      </G>
      {/* line 6: 12 x 14 */}
      <G a={l(6, 0)} b={l(7, 0)}>
        <X x={300} y={WY + 20} w={1200} center start={l(6, 0.15)} tex={T`12\times14=168`} size={124} />
      </G>
      {/* line 7: case three, a team */}
      <G a={l(7, 0)} b={l(8, 0)}>
        {PAIRS.map(([a, b], k) => (
          <Cell key={k} x={100 + k * 280} y={WY - 10} w={260} h={110} start={l(7, 0.1 + k * 0.1)} color={pc(a)}>
            <Tex tex={T`\textcolor{${pc(a)}}{\{\boxed{${[1, 2, 3][k]}},${b}\}}`} size={52} />
          </Cell>
        ))}
        <X x={1000} y={WY - 6} start={l(7, 0.4)} tex={T`\text{team }\{${tc(1)},${tc(2)},${tc(3)}\}`} size={70} />
        <X x={100} y={WY + 140} start={l(7, 0.58)} tex={T`2\times2\times2=8`} size={84} />
      </G>
      {/* line 8: one number twice */}
      <G a={l(8, 0)} b={l(9, 0)}>
        {slotDice([null, null, null, null], WY)}
        {[1, 2, 3].map((v, k) => (
          <Cell key={v} x={740 + k * 270} y={WY} w={250} h={110} start={l(8, 0.25 + k * 0.17)} color={pc(v)}>
            <span style={{ fontSize: 50, fontWeight: 900, color: pc(v) }}>{v} twice</span>
          </Cell>
        ))}
        <X x={740} y={WY + 140} start={l(8, 0.72)} tex={T`3\text{ ways}`} size={72} />
      </G>
      {/* line 9: place it */}
      <G a={l(9, 0)} b={l(10, 0)}>
        {slotDice([f >= l(9, 0.7) ? 1 : null, f >= l(9, 0.2) ? 3 : null, f >= l(9, 0.7) ? 2 : null, f >= l(9, 0.2) ? 3 : null], WY)}
        {strips.map(([a, b], k) => (
          <svg key={k} style={{ position: 'absolute', left: 800 + (k % 3) * 210 - 8, top: WY - 10 + Math.floor(k / 3) * 70, width: 180, height: 56, overflow: 'visible' }} viewBox="0 0 180 56">
            <rect x={2} y={2} width={170} height={52} rx={14} fill={k === 4 ? 'rgba(245,158,11,0.22)' : '#fff'} stroke={k === 4 ? AM : C.line} strokeWidth={4} opacity={ease(f, l(9, 0.05 + k * 0.04), 8)} />
            {[0, 1, 2, 3].map((d) => (
              <circle key={d} cx={26 + d * 42} cy={28} r={13} fill={d === a || d === b ? AM : '#d5d9e3'} opacity={ease(f, l(9, 0.05 + k * 0.04), 8)} />
            ))}
          </svg>
        ))}
        <X x={800} y={WY + 140} start={l(9, 0.3)} tex={T`6\text{ ways}`} size={68} />
        <X x={1250} y={WY + 140} start={l(9, 0.72)} tex={T`2\text{ ways}`} size={68} />
      </G>
      {/* line 10: totals */}
      <G a={l(10, 0)}>
        <X x={100} y={WY - 40} w={1700} center start={l(10, 0.05)} tex={T`3\times6\times2=36`} size={100} />
        <X x={100} y={WY + 110} w={1700} center start={l(10, 0.5)} tex={T`8\times36=288`} size={100} />
      </G>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sc = ease(f, l(3, 0.2), 14);
  const arrO = ease(f, l(2, 0.6), 12);
  return (
    <>
      <Note x={100} y={140} w={220} size={52} color={GOOD} start={l(0, 0.05)}>
        Safe
      </Note>
      <X x={340} y={125} start={l(0, 0.1)} tex={T`6+168+288=462`} size={88} />
      <Note x={100} y={270} w={220} size={52} color={RD} start={l(1, 0.05)}>
        Win
      </Note>
      <X x={340} y={255} start={l(1, 0.1)} tex={T`1296-462=834`} size={88} />
      <X x={340} y={400} start={l(2, 0.05)} tex={T`\dfrac{834}{1296}`} size={96} />
      {arrO > 0 && (
        <svg style={{ position: 'absolute', left: 660, top: 395, width: 400, height: 260, opacity: arrO }} viewBox="0 0 400 260">
          {[70, 190].map((y) => (
            <g key={y}>
              <line x1={0} y1={y} x2={150} y2={y} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
              <path d={`M 135 ${y - 18} L 160 ${y} L 135 ${y + 18}`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              <text x={180} y={y} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={54} dominantBaseline="central">
                ÷ 6
              </text>
            </g>
          ))}
        </svg>
      )}
      {sc > 0 && (
        <div style={{ position: 'absolute', left: 1070, top: 375, width: 600, height: 270, boxSizing: 'border-box', background: GOOD, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, transform: `scale(${pop(f, l(3, 0.2))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`=\dfrac{139}{216}`} size={96} />
        </div>
      )}
      {CH.map((_, i) => (
        <Chip key={i} i={i} x={100 + i * 340} y={705} w={320} h={140} start={0} glow={i === 2 ? ease(f, l(3, 0.3), 12) : 0} />
      ))}
      <Sequence from={l(3, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- solution 2 ----------
const TEAMS: number[][] = [[1, 2, 3], [1, 2, 4], [1, 5, 3], [1, 5, 4], [6, 2, 3], [6, 2, 4], [6, 5, 3], [6, 5, 4]];
const teamTex = (t: number[]) => T`\{${t.map(tc).join(',')}\}`;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const tx = (k: number) => 100 + (k % 4) * 330;
  const ty = (k: number) => 210 + Math.floor(k / 4) * 220;
  const lit: number[] = f >= l(5, 0.25) ? [0] : f >= l(4, 0.25) ? [0, 2] : f >= l(3, 0.25) ? [0, 2, 4, 6] : [];
  const hot1 = f >= l(1, 0.62) && f < l(1, 0.82) ? 0 : f >= l(1, 0.85) && f < l(2, 0) ? 5 : -1;
  const roll = f >= l(5, 0) ? [1, 2, 3, 3] : f >= l(4, 0) ? [3, 3, 1, 1] : [3, 3, 3, 3];
  const times = f >= l(5, 0) ? 1 : f >= l(4, 0) ? 2 : 4;
  const TALLY: [string, number][] = [[T`1\text{ number: }\times4`, 4], [T`2\text{ numbers: }\times2`, 2], [T`3\text{ numbers: }\times1`, 1]];
  return (
    <>
      {/* line 0: pick one from each pair */}
      <G b={l(1, 0)}>
        {PAIRS.map(([a, b], k) => {
          const pick = [a, a, a][k];
          const picked = ease(f, l(0, 0.5 + k * 0.14), 10);
          return (
            <div key={k} style={{ position: 'absolute', left: 100 + k * 400, top: 250, width: 360, height: 220, boxSizing: 'border-box', background: C.card, border: `7px solid ${pc(a)}`, borderRadius: 30, opacity: ease(f, l(0, 0.05 + k * 0.1), 12) }}>
              {[a, b].map((v, q) => (
                <div key={v} style={{ position: 'absolute', left: 36 + q * 160, top: 54, width: 124, height: 124, boxSizing: 'border-box', borderRadius: '50%', background: v === pick ? `rgba(${v === 1 ? '12,194,129' : v === 2 ? '123,97,255' : '245,158,11'},${0.15 + 0.75 * picked})` : '#eef0f5', color: v === pick && picked > 0.5 ? '#fff' : pc(v), border: `5px solid ${pc(v)}`, opacity: v === pick ? 1 : 1 - 0.55 * picked, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>
                  {v}
                </div>
              ))}
            </div>
          );
        })}
        <X x={1330} y={300} start={l(0, 0.85)} tex={T`\text{team }${teamTex([1, 2, 3])}`} size={72} />
        <Note x={1330} y={410} w={520} size={46} color={C.muted} start={l(0, 0.88)}>
          one from each pair
        </Note>
      </G>
      {/* grid of 8 teams */}
      {TEAMS.map((t, k) => {
        const st = l(1, 0.02 + k * 0.05);
        const isLit = lit.includes(k);
        const hot = k === hot1;
        return (
          <G key={k} a={st}>
            <Cell x={tx(k)} y={ty(k)} w={300} h={110} start={0} color={isLit ? GOOD : hot ? C.violet : C.line} fill={isLit ? 'rgba(33,196,93,0.2)' : hot ? C.violetSoft : C.card}>
              <Tex tex={teamTex(t)} size={56} />
            </Cell>
            <X x={tx(k)} y={ty(k) + 118} w={300} center start={l(2, 0.1 + k * 0.045)} tex={T`3^4=81`} size={52} color={C.muted} />
          </G>
        );
      })}
      <X x={100} y={690} start={l(2, 0.72)} tex={T`8\times81=648`} size={90} />
      {/* tally + roll, lines 3 to 5 */}
      <G a={l(3, 0.05)}>
        {TALLY.map(([tex, n], k) => (
          <Cell key={k} x={1430} y={200 + k * 110} w={440} h={92} start={0} color={times === n ? GOOD : C.line} fill={times === n ? 'rgba(33,196,93,0.2)' : C.card}>
            <Tex tex={tex} size={50} />
          </Cell>
        ))}
        <Roll x={1440} y={560} vals={roll} size={90} gap={20} />
        <X x={1430} y={680} w={440} center start={l(3, 0.3)} tex={T`\text{counted }${times}\text{ time${times === 1 ? '' : 's'}}`} size={52} color={times === 1 ? '#12843b' : RD} />
      </G>
    </>
  );
};

const Fix: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <G b={l(2, 0)}>
        <X x={100} y={190} start={l(0, 0.08)} tex={T`648`} size={90} />
        <X x={310} y={190} start={l(0, 0.3)} tex={T`-\ 168`} size={90} />
        <X x={640} y={190} start={l(0, 0.6)} tex={T`-\ 3\times6`} size={90} />
        <Note x={300} y={320} w={450} size={44} color={C.muted} start={l(0, 0.35)}>
          1 extra copy of each two-number roll
        </Note>
        <Note x={760} y={320} w={520} size={44} color={C.muted} start={l(0, 0.65)}>
          3 extra copies of each one-number roll
        </Note>
      </G>
      <X x={100} y={470} start={l(1, 0.05)} tex={T`648-168-18=462`} size={104} />
      <G a={l(1, 0.55)}>
        <SafeBadge x={100} y={640} start={l(1, 0.6)} text="same as Solution 1" />
      </G>
      <G a={l(2, 0.05)}>
        <Box x={100} y={180} w={1420} start={l(2, 0.08)} color={C.violet}>
          Safe rolls fall into a few <span style={{ color: C.violet }}>overlapping</span> groups: count the groups, then fix the overlaps.
        </Box>
      </G>
      <Sequence from={l(1, 0.9)} durationInFrames={50} layout="none">
        <Audio src={CHIME} volume={0.2} />
      </Sequence>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; a: number; b?: number; h?: number; children: React.ReactNode }> = ({ letter, a, b = FAR, h = 700, children }) => (
  <G a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, height: h, boxSizing: 'border-box', background: '#fff6f6', border: `7px solid ${RD}`, borderRadius: 36, boxShadow: '0 10px 30px rgba(239,67,67,0.12)' }} />
    <div style={{ position: 'absolute', left: 140, top: 150, width: 100, height: 100, borderRadius: '50%', background: RD, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </G>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dv = [5, 2, 2, 3];
  const D = 110;
  const dx = 160;
  const dy = 330;
  const LN: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]];
  const shareO = ease(f, l(5, 0.1), 14);
  const arcs: ArcSpec[] = LN.map(([i, j], k) => {
    const hot = i === 0 && (j === 1 || j === 2);
    return { i, j, prog: ease(f, l(3, 0.1 + k * 0.08), 14), color: hot && shareO > 0.5 ? RD : '#b8bdca', label: hot && shareO > 0.5 ? '7' : null, w: hot && shareO > 0.5 ? 10 : 5, lr: 30, lt: j === 1 ? 0.3 : 0.72 };
  });
  return (
    <>
      <TrapCard letter="A" a={0} b={l(2, 0)}>
        <X x={300} y={170} start={l(0, 0.1)} tex={T`\dfrac{77}{216}`} size={76} />
        <X x={560} y={170} start={l(1, 0.05)} tex={T`=\dfrac{462}{1296}=P(\text{safe})`} size={76} />
        <Tag x={300} y={370} start={l(1, 0.4)} color={RD} size={52}>
          forgot 1 − …
        </Tag>
        <X x={300} y={480} start={l(1, 0.62)} tex={T`1-\dfrac{77}{216}=\dfrac{139}{216}`} size={84} color={'#12843b'} />
      </TrapCard>
      <TrapCard letter="B" a={l(2, 0)} b={l(3, 0)} h={600}>
        <X x={300} y={180} start={l(2, 0.12)} tex={T`8\times81=648`} size={84} />
        <X x={300} y={335} start={l(2, 0.45)} tex={T`\dfrac{648}{1296}=\dfrac{1}{2}`} size={90} />
        <Tag x={300} y={620} start={l(2, 0.7)} color={RD} size={52}>
          overcount not fixed
        </Tag>
      </TrapCard>
      <TrapCard letter="D" a={l(3, 0)} b={l(6, 0)} h={700}>
        <Roll x={dx + 160} y={dy} vals={dv} size={D} gap={50} pair={false} arcs={arcs} />
        <X x={1000} y={180} start={l(3, 0.35)} tex={T`6\text{ pairs}`} size={72} />
        <X x={1000} y={290} start={l(3, 0.62)} tex={T`\text{each }\dfrac{1}{6}`} size={72} />
        <G a={l(4, 0.12)} b={l(5, 0)}>
          <X x={160} y={540} start={l(4, 0.15)} tex={T`1-\left(\dfrac{5}{6}\right)^{6}\approx0.665\approx\dfrac{2}{3}`} size={74} />
        </G>
        <G a={l(5, 0)}>
          <X x={160} y={540} start={0} tex={T`1-\left(\dfrac{5}{6}\right)^{6}\approx0.665`} size={74} color={C.muted} />
          {shareO > 0 && (
            <svg style={{ position: 'absolute', left: 150, top: 530, width: 900, height: 200, opacity: shareO }} viewBox="0 0 900 200">
              <line x1={0} y1={140} x2={860} y2={60} stroke={RD} strokeWidth={8} strokeLinecap="round" />
            </svg>
          )}
          <Tag x={1000} y={505} start={l(5, 0.3)} color={RD} size={54}>
            pairs share a die
          </Tag>
        </G>
        {shareO > 0 && (
          <svg style={{ position: 'absolute', inset: 0, opacity: shareO, overflow: 'visible' }} width={1920} height={1080} viewBox="0 0 1920 1080">
            <circle cx={dx + 160 + D / 2} cy={dy + D / 2} r={D / 2 + 18} fill="none" stroke={RD} strokeWidth={8} strokeDasharray="14 10" />
          </svg>
        )}
      </TrapCard>
      <TrapCard letter="E" a={l(6, 0)} h={700}>
        <X x={300} y={170} start={l(6, 0.1)} tex={T`\dfrac{3}{4}\times1296=972\text{ wins}`} size={78} />
        <X x={300} y={375} start={l(6, 0.4)} tex={T`1296-972=324\text{ safe}`} size={78} />
        <X x={300} y={545} start={l(6, 0.68)} tex={T`324<462`} size={96} color={RD} />
        <Tag x={900} y={580} start={l(6, 0.78)} color={RD} size={50}>
          but we counted 462 safe
        </Tag>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantTable: React.FC = () => (
  <>
    <Felt x={160} y={140} w={1600} h={470} />
    {[2, 6, 3].map((v, i) => (
      <Die key={i} x={600 + i * 250} y={290} v={v} size={150} rot={[-5, 4, -3][i]} />
    ))}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VariantTable />
      <Note x={160} y={680} w={1600} center size={62} start={l(1, 0.1)}>
        3 fair dice. Chance that some two add to <span style={{ color: RD }}>7</span>?
      </Note>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Felt x={80} y={140} w={1000} h={470} />
    {[2, 6, 3].map((v, i) => (
      <Die key={i} x={190 + i * 280} y={300} v={v} size={150} rot={[-5, 4, -3][i]} />
    ))}
    <Note x={80} y={680} w={1000} center size={52} start={4}>
      3 dice: P(some two add to 7)?
    </Note>
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sc = pop(f, l(4, 0.3));
  return (
    <>
      <X x={100} y={130} start={l(0, 0.3)} tex={T`6^3=216`} size={84} />
      <Note x={100} y={260} w={250} size={46} color={C.muted} start={l(1, 0.05)}>
        1 number
      </Note>
      <X x={380} y={245} start={l(1, 0.1)} tex={T`6`} size={60} />
      <Note x={100} y={350} w={250} size={46} color={C.muted} start={l(1, 0.4)}>
        2 numbers
      </Note>
      <X x={380} y={335} start={l(1, 0.45)} tex={T`12\times(2^3-2)=12\times6=72`} size={60} />
      <Note x={100} y={440} w={250} size={46} color={C.muted} start={l(2, 0.05)}>
        3 numbers
      </Note>
      <X x={380} y={425} start={l(2, 0.1)} tex={T`8\times6=48`} size={60} />
      <Note x={900} y={440} w={700} size={44} color={C.muted} start={l(2, 0.4)}>
        6 = 3 × 2 × 1 orders
      </Note>
      <X x={100} y={520} start={l(3, 0.1)} tex={T`6+72+48=126`} size={66} />
      <X x={880} y={520} start={l(3, 0.5)} tex={T`216-126=90`} size={66} />
      {sc > 0.01 && (
        <div style={{ position: 'absolute', left: 100, top: 630, width: 760, height: 200, boxSizing: 'border-box', background: GOOD, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transform: `scale(${sc})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{90}{216}=\dfrac{5}{12}`} size={72} />
        </div>
      )}
      <Sequence from={l(4, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <G b={l(1, 0)}>
        <Box x={260} y={330} w={1400} start={l(0, 0.1)} color={RD}>
          many ways to win <span style={{ color: C.violet }}>→</span> count the ways to <span style={{ color: RD }}>lose</span>
        </Box>
      </G>
      <G a={l(1, 0)}>
        <Box x={260} y={170} w={1400} start={l(1, 0.1)} color={C.violet}>
          sort by which numbers appear
        </Box>
        {HEAD.slice(0, 3).map((h, i) => (
          <Cell key={i} x={310 + i * 440} y={380} w={400} h={80} start={l(1, 0.35 + i * 0.1)} color={C.violet}>
            <span style={{ fontSize: 46, fontWeight: 900 }}>{h}</span>
          </Cell>
        ))}
        {['6', '168', '288'].map((v, i) => (
          <Cell key={i} x={310 + i * 440} y={480} w={400} h={110} start={l(1, 0.45 + i * 0.1)} color={C.primary} fill="rgba(12,194,129,0.1)">
            <Tex tex={v} size={72} />
          </Cell>
        ))}
        <Note x={260} y={650} w={1400} center size={52} color={C.muted} start={l(1, 0.7)}>
          no roll counted twice
        </Note>
      </G>
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flip': Flip,
  'sol1-cases': Cases,
  'sol1-total': Total,
  sol2: Sol2,
  'sol2-fix': Fix,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four big pip dice 2, 6, 4, 1, a red "7" arc between the 6 and the 1, and a "?".
export const Thumb: React.FC = () => {
  const S = 128;
  const gap = 22;
  const x0 = 20;
  const y0 = 330;
  const cx = (i: number) => x0 + i * (S + gap) + S / 2;
  const vals = [2, 6, 4, 1];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="a"><span style={{ color: C.red }}>1/2</span>?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 640 }}>
        <svg viewBox="0 0 620 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Arc x1={cx(1)} x2={cx(3)} y={y0 - 2} h={190} lr={54} w={16} />
        </svg>
        {vals.map((v, i) => (
          <Die key={i} x={x0 + i * (S + gap)} y={y0} v={v} size={S} bc="#333" />
        ))}
        <div style={{ position: 'absolute', left: 0, top: 440, width: 620, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
