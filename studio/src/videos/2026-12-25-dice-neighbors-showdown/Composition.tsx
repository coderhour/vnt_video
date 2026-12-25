import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-dice-neighbors-showdown';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// green = neighbors link / answer, purple = focus, grey = quiet, red = traps and crossed-out items only
const GR = '#0cc281';
const PU = '#7b61ff';
const RD = '#ef4343';
const GOOD = '#21c45d';
const GREY = '#8a91a0';
const CORAL = '#ff8a80';
const BLUE = '#7aa7ff';
const MINT = '#6ee0b0';
const FAR = 1e7;

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.25, 0.25], [0.75, 0.75]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.27, 0.25], [0.27, 0.5], [0.27, 0.75], [0.73, 0.25], [0.73, 0.5], [0.73, 0.75]],
};
const Die: React.FC<{ x: number; y: number; v: number; size?: number; fill?: string; o?: number; rot?: number }> = ({ x, y, v, size = 130, fill = '#fff', o = 1, rot = 0 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', background: fill, border: '4px solid #333', borderRadius: size * 0.17, opacity: o, transform: `rotate(${rot}deg)`, boxShadow: '0 6px 16px rgba(30,40,80,0.16)' }}>
      {v === 0 ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: '#333' }}>?</div>
      ) : (
        PIPS[v].map(([px, py], i) => (
          <div key={i} style={{ position: 'absolute', left: px * size - size * 0.085 - 4, top: py * size - size * 0.085 - 4, width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: '#333' }} />
        ))
      )}
    </div>
  );

/** An arc over two dice (a "neighbors" link). */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; prog?: number; o?: number; color?: string; w?: number }> = ({ x1, x2, y, h, prog = 1, o = 1, color = GR, w = 10 }) => {
  if (o <= 0 || prog <= 0) return null;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
    </g>
  );
};

type ArcSpec = { i: number; j: number; prog?: number; o?: number; color?: string; w?: number };
/** A row of dice with arcs over them. (x, y) = top-left of the first die. */
const Roll: React.FC<{ x: number; y: number; vals: number[]; size?: number; gap?: number; arcs?: ArcSpec[]; o?: number; fills?: string[] }> = ({ x, y, vals, size = 110, gap = 30, arcs = [], o = 1, fills }) => {
  if (o <= 0) return null;
  const cx = (i: number) => x + i * (size + gap) + size / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        {arcs.map((a, k) => (
          <Arc key={k} x1={cx(a.i)} x2={cx(a.j)} y={y - 2} h={size * (0.5 + 0.32 * (Math.abs(a.i - a.j) - 1))} prog={a.prog} o={a.o} color={a.color} w={a.w} />
        ))}
      </Stage>
      {vals.map((v, i) => (
        <Die key={i} x={x + i * (size + gap)} y={y} v={v} size={size} fill={fills?.[i]} />
      ))}
    </div>
  );
};

// ---------- layout helpers ----------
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
const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, w = 900, size = 50, color = C.ink, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, textAlign: center ? 'center' : 'left', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>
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
const Cell: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; fill?: string; dy?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color = C.line, fill = C.card, dy = 0, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: fill, border: `5px solid ${color}`, borderRadius: 22, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: p }} viewBox={`0 0 ${w} ${h}`}>
      <line x1={8} y1={h - 8} x2={8 + (w - 16) * p} y2={h - 8 - (h - 16) * p} stroke={RD} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
};
const Check: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 50, fontWeight: 900, color: '#12843b', transform: `scale(${p})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      <svg width={64} height={64} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={GOOD} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {text}
    </div>
  );
};
const Hl: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  return <span style={{ background: `rgba(123,97,255,${0.28 * o})`, borderRadius: 8, padding: '0 6px', fontWeight: o > 0.5 ? 900 : 700 }}>{children}</span>;
};

/** The chain 1-2-3-4-5-6: tiles joined by links between numbers next to each other (no link from 6 back to 1). */
const Chain: React.FC<{ y: number; start: number; n?: number; x0?: number; step?: number; side?: number; links?: boolean; lit?: (k: number) => string | null; extra?: React.ReactNode }> = ({ y, start, n = 6, x0 = 510, step = 180, side = 110, links = true, lit, extra }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: n }, (_, k) => {
        const col = lit?.(k + 1) ?? null;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x0 + k * step - side / 2, top: y, width: side, height: side, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: col ? `${col}33` : C.card, border: `6px solid ${col ?? C.line}`, borderRadius: 24, fontSize: side * 0.5, fontWeight: 900, color: col ?? C.ink }}>{k + 1}</div>
            {links && k < n - 1 && <div style={{ position: 'absolute', left: x0 + k * step + side / 2 + 6, top: y + side / 2 - 6, width: step - side - 12, height: 12, borderRadius: 6, background: GR }} />}
          </div>
        );
      })}
      {extra}
    </div>
  );
};

// ---------- the question card + choices ----------
const CH = [T`\dfrac{5}{12}`, T`\dfrac{1}{2}`, T`\dfrac{5}{9}`, T`\dfrac{7}{12}`, T`\dfrac{25}{36}`];
const CHI = ['5/12', '1/2', '5/9', '7/12', '25/36'];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; w?: number; h?: number }> = ({ i, x, y, start, glow = 0, w = 330, h = 180 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: glow > 0 ? 'rgba(33,196,93,0.2)' : C.card, border: `5px solid ${glow > 0 ? GOOD : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...(glow > 0 ? {} : fadeUp(f, start, 10)) }}>
      <span style={{ fontSize: 48, color: C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={h < 120 ? CHI[i] : CH[i]} size={56} />
    </div>
  );
};
const chipPos = (i: number): [number, number] => [80 + (i % 3) * 350, 440 + Math.floor(i / 3) * 200];
const QCard: React.FC<{ s0?: number; s1?: number; s2?: number }> = ({ s0 = FAR, s1 = FAR, s2 = FAR }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
      <div style={fadeUp(f, 0)}>
        <Hl start={s0}>Three fair six-sided dice</Hl> are rolled.
      </div>
      <div style={{ marginTop: 8 }}>
        What is the probability that <Hl start={s1}>some two of the dice</Hl> show numbers that <Hl start={s2}>differ by exactly 1</Hl>?
      </div>
    </div>
  );
};
const QDice: React.FC = () => <Roll x={1260} y={170} vals={[3, 6, 4]} size={120} gap={30} />;

// ---------- the "Neighbors / No neighbors" cards ----------
const GuessCards: React.FC<{ y: number; s0: number; s1: number; sg: number; check?: number }> = ({ y, s0, s1, sg, check = FAR }) => {
  const f = useCurrentFrame();
  const ck = pop(f, check);
  return (
    <>
      <Box x={150} y={y} w={620} start={s0} color={PU}>
        Neighbors{ck > 0.01 && <span style={{ color: GOOD, marginLeft: 16 }}>✓</span>}
      </Box>
      <Box x={1150} y={y} w={620} start={s1} color={PU}>
        No neighbors
      </Box>
      <Note x={770} y={y + 22} w={380} center size={50} color={PU} start={sg}>
        Guess now!
      </Note>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Arc x1={620} x2={1300} y={248} h={125} prog={ease(f, l(0, 0.5), 22)} w={14} />
      </Stage>
      {[3, 6, 4].map((v, i) => (
        <Die key={i} x={510 + i * 340} y={250} v={v} size={220} rot={[-4, 3, -3][i]} />
      ))}
      <Note x={510} y={500} w={900} center size={54} color={GR} start={l(0, 0.7)}>
        3 and 4: 1 apart
      </Note>
      <GuessCards y={620} s0={l(1, 0.05)} s1={l(1, 0.25)} sg={l(1, 0.6)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard s0={l(0, 0.4)} s1={l(1, 0.25)} s2={l(1, 0.75)} />
      <QDice />
      {CH.map((_, i) => {
        const [x, y] = chipPos(i);
        return <Chip key={i} i={i} x={x} y={y} start={i < 3 ? l(2, [0.05, 0.4, 0.7][i]) : l(3, [0.05, 0.5][i - 3])} />;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const X0 = 705;
  return (
    <>
      <Roll x={X0} y={250} vals={[3, 6, 4]} size={130} gap={60} arcs={[{ i: 0, j: 2, prog: ease(f, l(2, 0.1), 20), o: 1 - ease(f, l(3, 0), 10) * 0.7 }]} />
      <G a={l(1, 0.05)} b={l(2, 0)}>
        <Chain y={450} start={l(1, 0.05)} />
        <Cell x={660} y={600} w={220} h={90} start={l(1, 0.55)} color={GREY} fill="#f1f2f6">
          <span style={{ fontSize: 56, fontWeight: 900, color: GREY }}>6 and 1</span>
        </Cell>
        <Cross x={660} y={600} w={220} h={90} start={l(1, 0.7)} />
        <Note x={920} y={608} w={800} size={50} color={GREY} start={l(1, 0.75)}>
          not neighbors: 5 apart
        </Note>
      </G>
      <G a={l(2, 0.3)} b={l(3, 0)}>
        <Tag x={X0 + 10} y={470} start={l(2, 0.35)} color={GR} size={52}>
          one pair is enough
        </Tag>
      </G>
      {[0, 1, 2].map((i) => (
        <Note key={i} x={X0 + i * 190 - 15} y={410} w={160} center size={56} color={GREY} start={l(3, 0.55 + i * 0.07)}>
          6
        </Note>
      ))}
      <X x={360} y={540} w={1200} center start={l(3, 0.6)} tex={T`6\times6\times6=216`} size={110} />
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
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const SH = ['1 number', '2 numbers', '3 numbers'];
const SX = [330, 810, 1290];
const SV = ['6', '60', '24'];
const Strip: React.FC<{ heads: [number, number, number]; tot: (number | null)[]; active?: number }> = ({ heads, tot, active = -1 }) => (
  <>
    {SH.map((h, i) => (
      <Cell key={i} x={SX[i]} y={118} w={400} h={72} start={heads[i]} color={active === i ? PU : C.line} fill={active === i ? C.violetSoft : C.card}>
        <span style={{ fontSize: 44, fontWeight: 900 }}>{h}</span>
      </Cell>
    ))}
    {tot.map((t, i) =>
      t === null ? null : (
        <Cell key={i} x={SX[i]} y={198} w={400} h={80} start={t} color={GR} fill="rgba(12,194,129,0.1)">
          <Tex tex={SV[i]} size={60} />
        </Cell>
      ),
    )}
  </>
);

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const rows: { vals: number[]; arcs: [number, number][] }[] = [
    { vals: [3, 6, 4], arcs: [[0, 2]] },
    { vals: [1, 2, 2], arcs: [[0, 1], [0, 2]] },
    { vals: [4, 5, 6], arcs: [[0, 1], [1, 2]] },
  ];
  return (
    <>
      <G b={l(1, 0)}>
        {rows.map((r, k) => {
          const st = l(0, 0.12 + k * 0.28);
          const p = ease(f, st, 14);
          return (
            <div key={k} style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
              <Roll x={260} y={235 + k * 215} vals={r.vals} size={110} gap={40} arcs={r.arcs.map(([i, j], q) => ({ i, j, prog: ease(f, st + 8 + q * 6, 14), w: 9 }))} />
              <Note x={760} y={260 + k * 215} w={500} size={54} color={GR} start={st + 10}>
                neighbors!
              </Note>
            </div>
          );
        })}
      </G>
      <G a={l(1, 0.02)} b={l(2, 0)}>
        <Note x={160} y={130} w={1600} center size={56} start={l(1, 0.05)}>
          216 rolls
        </Note>
        <div style={{ position: 'absolute', left: 160, top: 210, width: 1600, height: 120, display: 'flex', borderRadius: 28, overflow: 'hidden', border: `6px solid ${C.ink}`, boxSizing: 'border-box', opacity: ease(f, l(1, 0.1), 12) }}>
          <div style={{ width: '50%', background: 'rgba(12,194,129,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: '#0a8f60' }}>neighbors ?</div>
          <div style={{ width: '50%', background: '#e8eaf0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: GREY }}>quiet ?</div>
        </div>
        <Note x={160} y={345} w={1600} center size={44} color={GREY} start={l(1, 0.3)}>
          not to scale
        </Note>
        <Roll x={620} y={480} vals={[1, 3, 6]} size={120} gap={40} o={ease(f, l(1, 0.5), 12)} />
        <Tag x={1100} y={510} start={l(1, 0.6)} color={GREY} size={52}>
          a quiet roll
        </Tag>
      </G>
      <Strip heads={[l(2, 0.15), l(2, 0.45), l(2, 0.75)]} tot={[]} />
    </>
  );
};

const StairItem: React.FC<{ r: number; c: number; start: number; redAt: number; crossAt: number }> = ({ r, c, start, redAt, crossAt }) => {
  const f = useCurrentFrame();
  const x = 120 + (c - r - 2) * 180;
  const y = 310 + r * 82;
  const red = f >= redAt;
  return (
    <>
      <Cell x={x} y={y} w={160} h={68} start={start} color={red ? RD : C.line} fill={red ? 'rgba(239,67,67,0.1)' : C.card}>
        <span style={{ fontSize: 48, fontWeight: 900, color: red ? RD : C.ink }}>
          {r + 1}-{c}
        </span>
      </Cell>
      {crossAt < FAR && <Cross x={x} y={y} w={160} h={68} start={crossAt} />}
    </>
  );
};

const OneTwo: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const items: [number, number][] = [];
  for (let r = 0; r < 5; r++) for (let c = r + 2; c <= 6; c++) items.push([r, c]);
  const redT = [0.42, 0.52, 0.64, 0.76, 0.88];
  const grid8 = ['2,2,2', '2,2,5', '2,5,2', '5,2,2', '2,5,5', '5,2,5', '5,5,2', '5,5,5'];
  const gx = (k: number) => 120 + (k % 4) * 290;
  const gy = (k: number) => 550 + Math.floor(k / 4) * 90;
  return (
    <>
      <Strip heads={[0, 0, 0]} tot={[l(0, 0.85), l(6, 0.5), null]} active={f_active(scene)} />
      <G b={l(1, 0)}>
        <Roll x={360} y={400} vals={[5, 5, 5]} size={130} gap={50} />
        <Note x={1000} y={430} w={700} size={56} color={GR} start={l(0, 0.7)}>
          6 quiet rolls
        </Note>
        {[1, 2, 3, 4, 5, 6].map((n, k) => (
          <Cell key={n} x={105 + k * 290} y={620} w={260} h={90} start={l(0, 0.62 + k * 0.05)} color={GR}>
            <Tex tex={`${n},${n},${n}`} size={56} />
          </Cell>
        ))}
      </G>
      <G a={l(1, 0)} b={l(4, 0)}>
        {items.map(([r, c], k) => {
          const first = c === r + 2;
          return <StairItem key={k} r={r} c={c} start={l(1, 0.08 + k * 0.03)} redAt={first ? l(2, redT[r]) : FAR} crossAt={first ? l(3, 0.05 + r * 0.07) : FAR} />;
        })}
        {[5, 4, 3, 2, 1].map((n, r) => (
          <X key={r} x={1030} y={312 + r * 82} start={l(1, 0.5 + r * 0.06)} tex={String(n)} size={56} color={C.muted} />
        ))}
        <X x={1130} y={470} start={l(1, 0.85)} tex={T`5+4+3+2+1=15`} size={56} />
        <X x={1250} y={620} start={l(3, 0.45)} tex={T`15-5=10`} size={90} color={'#12843b'} />
      </G>
      <G a={l(4, 0)}>
        <Cell x={120} y={310} w={220} h={90} start={l(4, 0.05)} color={PU} fill={C.violetSoft}>
          <Tex tex={T`\{2,5\}`} size={60} />
        </Cell>
        {[0, 1, 2].map((k) => (
          <Cell key={k} x={400 + k * 210} y={310} w={190} h={90} start={l(4, 0.3 + k * 0.1)} color={PU}>
            <span style={{ fontSize: 50, fontWeight: 900, color: PU }}>2 or 5</span>
          </Cell>
        ))}
        <X x={120} y={425} start={l(4, 0.6)} tex={T`2\times2\times2=8`} size={76} />
        {grid8.map((g, k) => (
          <Cell key={k} x={gx(k)} y={gy(k)} w={260} h={76} start={l(4, 0.68 + k * 0.03)} color={C.line}>
            <Tex tex={g} size={52} />
          </Cell>
        ))}
        <Cross x={gx(0)} y={gy(0)} w={260} h={76} start={l(5, 0.3)} />
        <Cross x={gx(7)} y={gy(7)} w={260} h={76} start={l(5, 0.5)} />
        <X x={1380} y={560} start={l(5, 0.7)} tex={T`8-2=6`} size={84} />
        <X x={1380} y={690} start={l(6, 0.1)} tex={T`10\times6=60`} size={84} color={'#12843b'} />
      </G>
    </>
  );
};
const f_active = (scene: Scene) => (useCurrentFrame() < at(scene, 1, 0) ? 0 : 1);

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  let lit: number[] = [];
  let ends: number[] = [];
  if (f >= l(3, 0)) lit = [];
  else if (f >= l(2, 0.6)) lit = [3, 5];
  else if (f >= l(2, 0.15)) lit = [2, 4, 6];
  else if (f >= l(1, 0.8)) lit = [1, 4, 6];
  else if (f >= l(1, 0.68)) lit = [1, 4];
  else if (f >= l(1, 0.4)) { lit = [1, 3]; ends = f < l(1, 0.65) ? [5, 6] : []; }
  else if (f >= l(1, 0.25)) lit = [1, 3];
  else if (f >= l(1, 0.1)) lit = [1];
  const rows: [string, number][] = [['1, 3, 5', l(1, 0.45)], ['1, 3, 6', l(1, 0.55)], ['1, 4, 6', l(1, 0.85)], ['2, 4, 6', l(2, 0.3)]];
  const orders = ['1, 3, 5', '1, 5, 3', '3, 1, 5', '3, 5, 1', '5, 1, 3', '5, 3, 1'];
  return (
    <>
      <Strip heads={[0, 0, 0]} tot={[0, 0, l(3, 0.8)]} active={2} />
      <G b={l(3, 0)}>
        <Note x={100} y={310} w={1700} size={52} start={l(0, 0.1)}>
          3 different numbers, no neighbors
        </Note>
        <Chain y={420} start={l(0, 0.2)} x0={150} step={120} side={90} lit={(k) => (lit.includes(k) ? PU : ends.includes(k) ? AMB : null)} />
        {f >= l(2, 0.6) && f < l(3, 0) && (
          <>
            <div style={{ position: 'absolute', left: 150 + 6 * 120 - 45, top: 420, width: 90, height: 90, boxSizing: 'border-box', border: `6px dashed ${RD}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: RD, opacity: ease(f, l(2, 0.62), 10) }}>?</div>
            <Tag x={170} y={560} start={l(2, 0.65)} color={RD} size={50}>
              no room
            </Tag>
          </>
        )}
        {rows.map(([t, s], k) => (
          <Cell key={k} x={1050} y={400 + k * 90} w={300} h={74} start={s} color={PU} fill={C.violetSoft}>
            <Tex tex={t} size={54} />
          </Cell>
        ))}
        <Tag x={1400} y={555} start={l(2, 0.85)} color={GR} size={52}>
          4 trios
        </Tag>
      </G>
      <G a={l(3, 0)}>
        {orders.map((t, k) => (
          <Cell key={k} x={120 + (k % 3) * 300} y={340 + Math.floor(k / 3) * 100} w={270} h={80} start={l(3, 0.08 + k * 0.05)} color={PU}>
            <Tex tex={t} size={54} />
          </Cell>
        ))}
        <X x={1100} y={350} start={l(3, 0.45)} tex={T`3\times2\times1=6`} size={76} />
        <X x={1100} y={500} start={l(3, 0.7)} tex={T`4\times6=24`} size={84} color={'#12843b'} />
      </G>
    </>
  );
};
const AMB = '#f59e0b';

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const arrO = ease(f, l(2, 0.55), 12);
  const sc = pop(f, l(3, 0.3));
  return (
    <>
      <Strip heads={[0, 0, 0]} tot={[0, 0, 0]} />
      <X x={100} y={300} start={l(0, 0.1)} tex={T`6+60+24=90`} size={76} />
      <X x={100} y={395} start={l(1, 0.1)} tex={T`216-90=126`} size={76} />
      <X x={100} y={510} start={l(2, 0.1)} tex={T`\dfrac{126}{216}`} size={84} />
      {arrO > 0 && (
        <svg style={{ position: 'absolute', left: 400, top: 515, width: 360, height: 220, opacity: arrO }} viewBox="0 0 360 220">
          {[50, 150].map((y) => (
            <g key={y}>
              <line x1={0} y1={y} x2={130} y2={y} stroke={PU} strokeWidth={8} strokeLinecap="round" />
              <path d={`M 115 ${y - 18} L 140 ${y} L 115 ${y + 18}`} fill="none" stroke={PU} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              <text x={160} y={y} fill={PU} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={54} dominantBaseline="central">
                ÷ 18
              </text>
            </g>
          ))}
        </svg>
      )}
      {sc > 0.01 && (
        <div style={{ position: 'absolute', left: 800, top: 490, width: 420, height: 240, boxSizing: 'border-box', background: GOOD, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`=\dfrac{7}{12}`} size={68} />
        </div>
      )}
      <G a={l(3, 0.7)}>
        <Cell x={1280} y={310} w={560} h={96} start={l(3, 0.7)} color={PU} fill={C.violetSoft}>
          <span style={{ fontSize: 54, fontWeight: 900 }}>
            Neighbors <span style={{ color: GOOD }}>✓</span>
          </span>
        </Cell>
        <Cell x={1280} y={430} w={560} h={96} start={l(3, 0.75)} color={C.line}>
          <span style={{ fontSize: 54, fontWeight: 900, color: GREY }}>No neighbors</span>
        </Cell>
      </G>
      {CH.map((_, i) => (
        <Chip key={i} i={i} x={100 + i * 350} y={760} w={330} h={90} start={0} glow={i === 3 ? ease(f, l(3, 0.35), 12) : 0} />
      ))}
      <Sequence from={l(3, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- Solution 2 ----------
const DX = [520, 880, 1240];
const DIE_FILL = [CORAL, BLUE, MINT];
const NAMES = ['red', 'blue', 'green'];
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 150;
  const Y = 260;
  const cx = (i: number) => DX[i] + S / 2;
  const four = f >= l(4, 0);
  const vals = four ? [3, 4, 3] : [0, 0, 0];
  const fillO = (i: number) => ease(f, l(0, 0.3 + i * 0.2), 14);
  const arc = (i: number, j: number, st: number, o = 1): ArcSpec & { key: string } => ({ key: `${i}${j}`, i, j, prog: ease(f, st, 16), o, w: 10 });
  const arcs = four ? [arc(0, 1, 0), arc(1, 2, 0)] : [arc(0, 1, l(1, 0.1)), arc(0, 2, l(3, 0.15)), arc(1, 2, l(3, 0.4))];
  const flips = [[2, 1], [3, 2], [4, 3], [5, 4], [6, 5]];
  return (
    <>
      <Stage>
        {arcs.map((a) => (
          <Arc key={a.key} x1={cx(a.i)} x2={cx(a.j)} y={Y - 2} h={S * (0.5 + 0.32 * (a.j - a.i - 1))} prog={a.prog} o={a.o} w={a.w} />
        ))}
      </Stage>
      {DX.map((x, i) => (
        <Die key={i} x={x} y={Y} v={vals[i]} size={S} fill={`color-mix(in srgb, ${DIE_FILL[i]} ${Math.round(fillO(i) * 100)}%, #fff)`} />
      ))}
      {DX.map((x, i) => (
        <Note key={i} x={x - 25} y={Y + S + 12} w={200} center size={50} color={C.ink} start={l(0, 0.3 + i * 0.2)}>
          {NAMES[i]}
        </Note>
      ))}
      <G b={l(3, 0)}>
        <Note x={DX[2] + S + 20} y={Y + 45} w={300} size={48} color={PU} start={l(2, 0.1)}>
          any of 6
        </Note>
      </G>
      <G a={l(1, 0.25)} b={l(3, 0)}>
        {[0, 1, 2, 3, 4].map((k) => (
          <Cell key={k} x={100 + k * 215} y={520} w={195} h={72} start={l(1, 0.3 + k * 0.06)} color={GR}>
            <Tex tex={T`(${k + 1},${k + 2})`} size={50} />
          </Cell>
        ))}
        {flips.map(([a, b], k) => (
          <Cell key={k} x={100 + k * 215} y={605} w={195} h={72} start={l(1, 0.65 + k * 0.04)} color={GR}>
            <Tex tex={T`(${a},${b})`} size={50} />
          </Cell>
        ))}
        <X x={1230} y={540} start={l(1, 0.85)} tex={T`5\times2=10`} size={84} />
        <X x={100} y={725} start={l(2, 0.45)} tex={T`10\times6=60`} size={90} color={'#12843b'} />
      </G>
      <G a={l(3, 0)}>
        {[0, 1, 2].map((k) => (
          <Note key={k} x={100} y={510 + k * 90} w={800} size={58} start={l(3, 0.1 + k * 0.18)}>
            {['red – blue', 'red – green', 'blue – green'][k]}: <span style={{ color: '#12843b' }}>60</span>
          </Note>
        ))}
        <X x={900} y={560} start={l(3, 0.7)} tex={T`60+60+60=180`} size={92} />
      </G>
      <Tag x={900} y={720} start={l(4, 0.05)} color={RD} size={54}>
        some counted twice?
      </Tag>
      {four && (
        <Tag x={100} y={Y + 45} start={l(4, 0.35)} color={RD} size={52}>
          counted twice
        </Tag>
      )}
    </>
  );
};

const Fix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 130;
  const Y = 190;
  const DXs = [660, 870, 1080];
  const shared = f >= l(4, 0.7) ? 2 : f >= l(4, 0.4) ? 0 : 1;
  const vals = f >= l(2, 0) ? [[3, 2, 4], [2, 3, 4], [2, 4, 3]][shared] : f >= l(1, 0.5) ? [5, 6, 5] : [2, 1, 2];
  const cx = (i: number) => DXs[i] + S / 2;
  const others = [0, 1, 2].filter((i) => i !== shared);
  const upto5 = f < l(5, 0);
  const tblV = [1, 4, 4, 4, 4, 1];
  const tblAt = [l(1, 0.75), l(2, 0.85), l(2, 0.9), l(2, 0.95), l(2, 0.98), l(1, 0.85)];
  const tri: [number, number][] = [[620, 520], [450, 760], [790, 760]];
  const breakO = ease(f, l(6, 0.45), 12);
  const lit = (k: number) => (k % 2 === 1 ? PU : AMB);
  return (
    <>
      <G b={l(5, 0)}>
        <Stage>
          {others.map((o) => (
            <Arc key={o} x1={cx(Math.min(shared, o))} x2={cx(Math.max(shared, o))} y={Y - 2} h={S * (0.5 + 0.32 * (Math.abs(shared - o) - 1))} prog={ease(f, l(0, 0.3), 16)} w={10} />
          ))}
        </Stage>
        {DXs.map((x, i) => (
          <Die key={i} x={x} y={Y} v={vals[i]} size={S} fill={DIE_FILL[i]} />
        ))}
        <Tag x={100} y={225} start={l(0, 0.2)} color={PU} size={50}>
          {NAMES[shared]} is shared
        </Tag>
        {f >= l(4, 0) && (
          <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
            <circle cx={cx(shared)} cy={Y + S / 2} r={S / 2 + 22} fill="none" stroke={PU} strokeWidth={9} strokeDasharray="16 10" />
          </svg>
        )}
        {upto5 && (
          <>
            <Cell x={100} y={430} w={210} h={80} start={l(0, 0.5)} color={C.line}>
              <span style={{ fontSize: 46, fontWeight: 900 }}>blue =</span>
            </Cell>
            <Cell x={100} y={525} w={210} h={90} start={l(0, 0.55)} color={C.line}>
              <span style={{ fontSize: 46, fontWeight: 900 }}>rolls</span>
            </Cell>
            {[1, 2, 3, 4, 5, 6].map((b, k) => (
              <div key={b}>
                <Cell x={330 + k * 160} y={430} w={145} h={80} start={l(0, 0.55 + k * 0.03)} color={C.line} fill={C.card}>
                  <span style={{ fontSize: 52, fontWeight: 900, color: BLUE.replace('7aa7ff', '3c83f6') }}>{b}</span>
                </Cell>
                <Cell x={330 + k * 160} y={525} w={145} h={90} start={[tblAt[0], tblAt[1], tblAt[2], tblAt[3], tblAt[4], tblAt[5]][k]} color={GR} fill="rgba(12,194,129,0.1)">
                  <span style={{ fontSize: 56, fontWeight: 900 }}>{tblV[k]}</span>
                </Cell>
              </div>
            ))}
            <X x={100} y={640} start={l(3, 0.1)} tex={T`1+4+4+4+4+1=18`} size={76} />
            <X x={100} y={745} start={l(4, 0.5)} tex={T`3\times18=54`} size={76} color={'#12843b'} />
            <G a={l(1, 0.05)} b={l(2, 0)}>
              <Note x={1340} y={430} w={560} size={48} start={l(1, 0.1)}>
                blue 1: red 2, green 2
              </Note>
              <Note x={1340} y={500} w={560} size={48} start={l(1, 0.5)}>
                blue 6: red 5, green 5
              </Note>
            </G>
            <G a={l(2, 0.05)} b={l(3, 0)}>
              <Note x={1340} y={430} w={540} size={48} start={l(2, 0.1)}>
                blue 3
              </Note>
              <Note x={1340} y={492} w={540} size={48} start={l(2, 0.25)}>
                red: 2 or 4
              </Note>
              <Note x={1340} y={554} w={540} size={48} start={l(2, 0.4)}>
                green: 2 or 4
              </Note>
              <X x={1340} y={625} start={l(2, 0.6)} tex={T`2\times2=4`} size={70} />
            </G>
          </>
        )}
      </G>
      <G a={l(5, 0)} b={l(7, 0)}>
        <Chain y={190} start={l(5, 0.05)} links={false} lit={lit} />
        <Note x={150} y={330} w={1620} center size={46} color={GREY} start={l(5, 0.4)}>
          <span style={{ color: PU }}>odd</span> and <span style={{ color: AMB }}>even</span> alternate, so a neighbor is always one of each
        </Note>
        <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          {[[0, 1], [0, 2], [1, 2]].map(([a, b], k) => {
            const bad = a === 0 && b === 2;
            return <line key={k} x1={tri[a][0]} y1={tri[a][1]} x2={tri[b][0]} y2={tri[b][1]} stroke={bad && breakO > 0.5 ? RD : GR} strokeWidth={10} strokeLinecap="round" strokeDasharray={bad && breakO > 0.5 ? '18 16' : undefined} opacity={ease(f, l(5, 0.5 + k * 0.1), 12)} />;
          })}
          {tri.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={52} fill={DIE_FILL[i]} stroke="#333" strokeWidth={4} opacity={ease(f, l(5, 0.45), 12)} />
          ))}
          {breakO > 0.5 && <text x={(tri[0][0] + tri[2][0]) / 2 + 40} y={(tri[0][1] + tri[2][1]) / 2} fill={RD} fontSize={90} fontWeight={900} textAnchor="middle" dominantBaseline="central">×</text>}
          {breakO <= 0.5 && <text x={620} y={655} fill={PU} fontSize={100} fontWeight={900} textAnchor="middle" dominantBaseline="central" opacity={ease(f, l(5, 0.7), 12)}>?</text>}
        </svg>
        {[0, 1].map((k) => (
          <Cell key={k} x={1050 + k * 400} y={430} w={360} h={260} start={l(6, 0.1)} color={k === 0 ? PU : AMB} fill={k === 0 ? C.violetSoft : 'rgba(245,158,11,0.12)'}>
            <span style={{ position: 'absolute', top: 14, fontSize: 52, fontWeight: 900, color: k === 0 ? PU : AMB }}>{k === 0 ? 'odd' : 'even'}</span>
          </Cell>
        ))}
        {[0, 2].map((d, k) => (
          <svg key={d} style={{ position: 'absolute', left: 1085 + k * 150, top: 540, width: 110, height: 110, opacity: ease(f, l(6, 0.2 + k * 0.1), 12) }} viewBox="0 0 110 110">
            <circle cx={55} cy={55} r={50} fill={DIE_FILL[d]} stroke="#333" strokeWidth={4} />
          </svg>
        ))}
        <svg style={{ position: 'absolute', left: 1535, top: 540, width: 110, height: 110, opacity: ease(f, l(6, 0.3), 12) }} viewBox="0 0 110 110">
          <circle cx={55} cy={55} r={50} fill={DIE_FILL[1]} stroke="#333" strokeWidth={4} />
        </svg>
        <Tag x={1000} y={730} start={l(6, 0.7)} color={GR} size={50}>
          never counted 3 times
        </Tag>
      </G>
      <G a={l(7, 0)}>
        <X x={100} y={300} start={l(7, 0.1)} tex={T`180-54=126`} size={120} />
        <Check x={1110} y={330} start={l(7, 0.55)} text="same as Solution 1" />
        <Box x={260} y={560} w={1400} start={l(8, 0.15)} color={PU}>
          overlaps quick to count → <span style={{ color: PU }}>count directly</span>
        </Box>
      </G>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; a: number; b?: number; h?: number; children: React.ReactNode }> = ({ letter, a, b = FAR, h = 620, children }) => (
  <G a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 220, width: 1720, height: h, boxSizing: 'border-box', background: '#fff6f6', border: `7px solid ${RD}`, borderRadius: 36, boxShadow: '0 10px 30px rgba(239,67,67,0.12)' }} />
    <div style={{ position: 'absolute', left: 140, top: 245, width: 100, height: 100, borderRadius: '50%', background: RD, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </G>
);
const StripChip: React.FC<{ k: number; i: number; start: number }> = ({ k, i, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 100 + k * 300, top: 120, width: 270, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: '#fff6f6', border: `5px solid ${RD}`, borderRadius: 20, opacity: o }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: RD }}>{'ABCDE'[i]}</span>
      <Tex tex={CHI[i]} size={50} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const fall = ease(f, l(1, 0.5), 18);
  return (
    <>
      <StripChip k={0} i={0} start={l(1, 0)} />
      <StripChip k={1} i={4} start={l(3, 0)} />
      <StripChip k={2} i={1} start={l(4, 0)} />
      <TrapCard letter="A" a={0} b={l(1, 0)}>
        <X x={300} y={250} start={l(0, 0.1)} tex={T`\dfrac{90}{216}=\dfrac{5}{12}`} size={96} />
        <Tag x={1000} y={290} start={l(0, 0.45)} color={GREY} size={54}>
          quiet
        </Tag>
        <X x={300} y={570} start={l(0, 0.8)} tex={T`1-\dfrac{5}{12}\ ?`} size={90} color={'#12843b'} />
      </TrapCard>
      <TrapCard letter="E" a={l(1, 0)} b={l(3, 0)}>
        {SH.map((h, i) => (
          <Cell key={i} x={300 + i * 340} y={250} w={320} h={110} start={l(1, 0.05 + i * 0.08)} color={i === 2 ? C.line : GR} fill={i === 2 ? '#eceef3' : 'rgba(12,194,129,0.1)'}>
            <span style={{ fontSize: 42, fontWeight: 900, color: i === 2 ? GREY : C.ink }}>{h}: {SV[i]}</span>
          </Cell>
        ))}
        <Cell x={980} y={250} w={320} h={110} start={l(1, 0.45)} color={RD} fill="#fff" dy={fall * 110}>
          <Tex tex={T`1,3,5`} size={60} />
        </Cell>
        <X x={1380} y={250} start={l(1, 0.8)} tex={T`\dfrac{25}{36}`} size={96} />
        <G a={l(2, 0)}>
          <X x={300} y={485} start={l(2, 0.05)} tex={T`6+60=66`} size={84} />
          <X x={900} y={485} start={l(2, 0.35)} tex={T`216-66=150`} size={84} />
          <X x={300} y={605} start={l(2, 0.7)} tex={T`\dfrac{150}{216}=\dfrac{25}{36}`} size={76} />
        </G>
      </TrapCard>
      <TrapCard letter="B" a={l(3, 0)} b={l(4, 0)}>
        <Roll x={300} y={400} vals={[3, 5]} size={120} gap={60} arcs={[{ i: 0, j: 1, prog: ease(f, l(3, 0.2), 16), color: RD }]} />
        <Tag x={300} y={570} start={l(3, 0.3)} color={RD} size={50}>
          2 apart
        </Tag>
        <X x={780} y={290} start={l(3, 0.55)} tex={T`\dfrac{108}{216}=\dfrac{1}{2}`} size={96} />
        <Note x={780} y={620} w={900} size={48} color={RD} start={l(3, 0.7)}>
          that counts "differ by exactly 2"
        </Note>
      </TrapCard>
      <TrapCard letter="C" a={l(4, 0)}>
        <X x={300} y={250} start={l(4, 0.1)} tex={T`\dfrac{6\times5\times4}{216}=\dfrac{120}{216}=\dfrac{5}{9}`} size={84} />
        <Tag x={1450} y={380} start={l(4, 0.3)} color={RD} size={48}>
          all different
        </Tag>
        <Roll x={300} y={600} vals={[1, 3, 5]} size={110} gap={40} />
        <Note x={300} y={730} w={640} size={44} color={GREY} start={l(4, 0.5)}>
          all different, no neighbors
        </Note>
        <Roll x={1000} y={600} vals={[3, 3, 4]} size={110} gap={40} arcs={[{ i: 0, j: 2, prog: ease(f, l(4, 0.7), 16), w: 8 }, { i: 1, j: 2, prog: ease(f, l(4, 0.75), 16), w: 8 }]} />
        <Note x={1000} y={730} w={700} size={44} color={GR} start={l(4, 0.8)}>
          a repeat, but neighbors
        </Note>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const BALLS: [number, number, number][] = [[4, 140, 300], [2, 275, 250], [5, 400, 335], [1, 205, 395], [3, 345, 420]];
const BCOL = ['#7aa7ff', '#ffb36b', '#6ee0b0', '#ff8a80', '#c4a3ff'];
const Ball: React.FC<{ x: number; y: number; n: number; o?: number }> = ({ x, y, n, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, boxSizing: 'border-box', borderRadius: '50%', background: BCOL[n - 1], border: '4px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: '#222', opacity: o }}>{n}</div>
  );
const Bag: React.FC<{ x: number; y: number; hide?: number }> = ({ x, y, hide }) => (
  <>
    <svg style={{ position: 'absolute', left: x, top: y, width: 540, height: 520 }} viewBox="0 0 540 520">
      <path d="M190 40 Q270 70 350 40 L335 110 Q500 200 510 360 Q515 500 270 505 Q25 500 30 360 Q40 200 205 110 Z" fill="#e9d9bf" stroke="#9a7b4f" strokeWidth={8} strokeLinejoin="round" />
      <path d="M200 105 Q270 135 340 105" fill="none" stroke="#9a7b4f" strokeWidth={8} />
    </svg>
    {BALLS.map(([n, bx, by]) => (n === hide ? null : <Ball key={n} x={x + bx} y={y + by} n={n} />))}
  </>
);
const Slots: React.FC<{ x: number; y: number; filled?: number | null; start: number }> = ({ x, y, filled, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((k) => (
        <div key={k} style={{ position: 'absolute', left: x + k * 200, top: y, width: 160, height: 160, boxSizing: 'border-box', border: `6px dashed ${PU}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: k === 0 && filled ? '#222' : PU, background: k === 0 && filled ? BCOL[filled - 1] : 'transparent', opacity: ease(f, start, 12) }}>
          {k === 0 && filled ? filled : '?'}
        </div>
      ))}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const BX = 100;
  const BY = 250;
  const sx = 900;
  const sy = 330;
  const out = ease(f, l(0, 0.3), 16);
  const back = ease(f, l(0, 0.7), 16);
  const bx = BX + 345;
  const by = BY + 420;
  const p = Math.max(0, out - back);
  const inFlight = f >= l(0, 0.3) && back < 1;
  return (
    <>
      <Bag x={BX} y={BY} hide={inFlight ? 3 : undefined} />
      {inFlight && <Ball n={3} x={bx + (sx + 80 - bx) * p} y={by + (sy + 80 - by) * p - 60 * Math.sin(Math.PI * p)} />}
      <Slots x={sx} y={sy} filled={f >= l(0, 0.5) ? 3 : null} start={l(0, 0.2)} />
      <Tag x={780} y={520} start={l(0, 0.7)} color={PU} size={50}>
        put it back
      </Tag>
      <Note x={880} y={150} w={900} size={50} color={C.muted} start={l(0, 0.2)}>
        3 draws, each time put the ball back
      </Note>
      <Note x={820} y={640} w={1000} size={54} start={l(1, 0.1)}>
        some two numbers differ by exactly 1
      </Note>
      <X x={880} y={720} start={l(1, 0.5)} tex={T`P=\ ?`} size={90} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Bag x={60} y={170} />
    <Slots x={640} y={250} start={0} />
    <Note x={620} y={450} w={760} size={50} start={0}>
      some two numbers differ by exactly 1
    </Note>
    <X x={640} y={600} start={0} tex={T`P=\ ?`} size={90} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sc = pop(f, l(4, 0.3));
  const pairs = ['1-3', '1-4', '1-5', '2-4', '2-5', '3-5'];
  return (
    <>
      <X x={100} y={130} start={l(0, 0.3)} tex={T`5\times5\times5=125`} size={76} />
      <Note x={100} y={250} w={270} size={46} color={C.muted} start={l(0, 0.7)}>
        1 number
      </Note>
      <X x={400} y={235} start={l(0, 0.8)} tex={T`5`} size={64} />
      <Note x={100} y={350} w={270} size={46} color={C.muted} start={l(1, 0.05)}>
        2 numbers
      </Note>
      <X x={400} y={335} start={l(1, 0.1)} tex={T`10-4=6\text{ pairs}`} size={64} />
      {pairs.map((p, k) => (
        <Cell key={p} x={100 + k * 175} y={440} w={160} h={64} start={l(1, 0.25 + k * 0.04)} color={C.line}>
          <span style={{ fontSize: 48, fontWeight: 900 }}>{p}</span>
        </Cell>
      ))}
      <X x={1230} y={425} start={l(1, 0.55)} tex={T`8-2=6`} size={68} color={C.muted} />
      <X x={1230} y={335} start={l(1, 0.8)} tex={T`6\times6=36`} size={68} />
      <Note x={100} y={560} w={270} size={46} color={C.muted} start={l(2, 0.05)}>
        3 numbers
      </Note>
      <Chain y={545} start={l(2, 0.1)} n={5} x0={470} step={100} side={80} links={false} lit={(k) => (k % 2 === 1 ? PU : null)} />
      <X x={1230} y={550} start={l(2, 0.5)} tex={T`1\times6=6`} size={68} />
      <X x={100} y={690} start={l(3, 0.1)} tex={T`5+36+6=47`} size={76} />
      <X x={860} y={690} start={l(3, 0.5)} tex={T`125-47=78`} size={76} />
      {sc > 0.01 && (
        <div style={{ position: 'absolute', left: 1500, top: 655, width: 340, height: 200, boxSizing: 'border-box', background: GOOD, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transform: `scale(${sc})`, transformOrigin: 'right center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{78}{125}`} size={58} />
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
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cr = ease(f, l(0, 0.45), 14);
  return (
    <>
      <G b={l(1, 0)}>
        <Box x={160} y={300} w={760} start={l(0, 0.1)} color={C.line}>
          <span style={{ color: GREY }}>some pair works</span>
        </Box>
        {cr > 0 && (
          <svg style={{ position: 'absolute', left: 160, top: 300, width: 760, height: 110, opacity: cr }} viewBox="0 0 760 110">
            <line x1={30} y1={55} x2={30 + 700 * cr} y2={55} stroke={RD} strokeWidth={9} strokeLinecap="round" />
          </svg>
        )}
        <Box x={1000} y={300} w={760} start={l(0, 0.55)} color={PU}>
          <span style={{ color: PU }}>NO</span> pair works
        </Box>
      </G>
      <G a={l(1, 0)}>
        {SH.map((h, i) => (
          <Cell key={i} x={310 + i * 440} y={260} w={400} h={90} start={l(1, 0.1 + i * 0.12)} color={PU}>
            <span style={{ fontSize: 46, fontWeight: 900 }}>{h}</span>
          </Cell>
        ))}
        <Box x={360} y={460} w={1200} start={l(1, 0.65)} color={GR}>
          total − quiet
        </Box>
      </G>
      <SignOff start={l(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flip': Flip,
  'sol1-one-two': OneTwo,
  'sol1-three': Three,
  'sol1-total': Total,
  'sol2-pairs': Pairs,
  'sol2-fix': Fix,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three big dice 3, 6, 4 and a green arc from the 3 to the 4 ("1 apart"). No answer.
export const Thumb: React.FC = () => {
  const S = 180;
  const gap = 24;
  const x0 = 20;
  const y0 = 300;
  const cx = (i: number) => x0 + i * (S + gap) + S / 2;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Better', 'Than', <span key="a"><span style={{ color: C.violet }}>Half</span>?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 640 }}>
        <svg viewBox="0 0 620 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Arc x1={cx(0)} x2={cx(2)} y={y0 - 4} h={150} w={18} />
        </svg>
        {[3, 6, 4].map((v, i) => (
          <Die key={i} x={x0 + i * (S + gap)} y={y0} v={v} size={S} rot={[-5, 4, -3][i]} />
        ))}
        <div style={{ position: 'absolute', left: 0, top: 510, width: 620, textAlign: 'center', fontSize: 64, fontWeight: 900, color: '#0a8f60' }}>1 apart</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
