import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-perimeter-840-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e7;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa3b5';
const tOK = T`\;\textcolor{#21c45d}{\checkmark}`;
const tNO = T`\;\textcolor{#ef4343}{\times}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; bg?: string }> = ({ x, y, w, h, start, end = INF, color = C.line, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Equation parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};

/** Shows `a` until frame s, then `b` in the same place. */
const Swap: React.FC<{ x: number; y: number; s: number; a: string; b: string; size?: number; center?: boolean; start?: number; end?: number }> = ({ x, y, s, a, b, size = 60, center = false, start = 0, end = INF }) => (
  <>
    <Tx x={x} y={y} start={start} end={Math.min(end, s)} tex={a} size={size} center={center} />
    <Tx x={x} y={y} start={s} end={end} tex={b} size={size} center={center} />
  </>
);

// ---------- the shared 3:4:5 right triangle ----------
const Tri: React.FC<{ start?: number; end?: number }> = ({ start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <g transform="translate(0,-60)">
        <polygon points="360,780 360,420 840,780" fill="rgba(12,194,129,0.12)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M360 756 L384 756 L384 780" fill="none" stroke={C.ink} strokeWidth={4} />
      </g>
    </svg>
  );
};
const TriLabels: React.FC<{ a: string; b: string; c: string; start: number; end?: number; color?: string; size?: number }> = ({ a, b, c, start, end = INF, color = C.ink, size = 60 }) => (
  <>
    <Label x={262} y={505} start={start} end={end} size={size} color={color}>{a}</Label>
    <Label x={600} y={732} start={start} end={end} size={size} color={color}>{b}</Label>
    <Label x={668} y={440} start={start} end={end} size={size} color={color}>{c}</Label>
  </>
);

/** A small right triangle (legs vertical v, horizontal h); `flip` puts the right angle on the right. */
const SmallTri: React.FC<{ x: number; y: number; v: number; h: number; flip?: boolean; start: number; color?: string }> = ({ x, y, v, h, flip = false, start, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dir = flip ? -1 : 1;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, start, 10) }}>
      <polygon points={`${x},${y} ${x},${y - v} ${x + dir * h},${y}`} fill={flip ? 'rgba(123,97,255,0.14)' : 'rgba(12,194,129,0.14)'} stroke={color} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ marks?: Partial<Record<'right' | 'whole' | 'p' | 'once', number>> }> = ({ marks = {} }) => {
  const f = useCurrentFrame();
  const m = (k: 'right' | 'whole' | 'p' | 'once') => marks[k] ?? 1e6;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1300, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '30px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
        How many <Mark on={m('right')}>right</Mark> triangles with <Mark on={m('whole')}>whole-number</Mark> side lengths have perimeter <Mark on={m('p')}>840</Mark>?{' '}
        <Mark on={m('once')}>(Congruent triangles count once.)</Mark>
      </div>
    </>
  );
};
const CH: React.ReactNode[] = ['1', '7', '8', '9', '16'];

// ---------- intro ----------
const PCard: React.FC<{ y: number; n: string; start: number }> = ({ y, n, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1020, top: y, width: 800, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <span>P = {n}</span>
      <span style={{ width: 120, height: 120, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90 }}>?</span>
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tri />
    <TriLabels a="a" b="b" c="c" start={0} />
    <Tx x={600} y={230} start={0} tex={T`a + b + c = \;?`} size={84} center />
    <PCard y={190} n="840" start={at(scene, 0, 0.12)} />
    <PCard y={540} n="841" start={at(scene, 0, 0.3)} />
    <Chip x={1420} y={410} center start={at(scene, 0, 0.85)} color={VIO} size={60}>Guess first!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Win from={0}>
      <QCard />
    </Win>
    <Choices x={110} y={520} start={(i) => at(scene, 2, [0.34, 0.46, 0.58, 0.7, 0.86][i])} items={CH} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <QCard marks={{ whole: at(scene, 0, 0.1), p: at(scene, 0, 0.7), right: L2 + 20, once: L3 + 10 }} />
      <Choices x={110} y={470} start={() => 0} items={CH} />
      <Tx x={110} y={590} start={at(scene, 0, 0.3)} tex={T`a + b + c = 840`} size={72} />
      <Tx x={110} y={700} start={L2 + 40} tex={T`a^2 + b^2 = c^2`} size={72} />
      <SmallTri x={1090} y={830} v={180} h={240} start={L3 + 20} />
      <Label x={1360} y={730} start={L3 + 60} size={64} color={GREY}>=</Label>
      <SmallTri x={1700} y={830} v={240} h={180} flip start={L3 + 60} color={VIO} />
      <Chip x={1400} y={560} center start={L3 + 90} color={GRN} soft size={52}>counts once</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Choices x={110} y={520} start={() => 0} items={CH} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- sol1-scale ----------
const Scale: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const m = at(scene, 2, 0.1);
  return (
    <>
      <Tri />
      <TriLabels a="3" b="4" c="5" start={4} end={m} />
      <TriLabels a="210" b="280" c="350" start={m} color={VIO} />
      <Chip x={1100} y={190} start={at(scene, 0, 0.8)} color={GRN} size={64} end={L3}>P = 12</Chip>
      <Win from={L2} to={L3}>
        <Tx x={1000} y={330} start={L2 + 4} tex={T`840 \div 12 = 70`} size={84} />
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={1000} y={200} start={m} color={VIO} size={64}>× 70</Chip>
        <Tx x={1000} y={360} start={at(scene, 2, 0.45)} tex={T`210 + 280 + 350 = 840`} size={68} />
        <Chip x={1000} y={520} start={at(scene, 2, 0.8)} color={OK} size={56}>✓ triangle #1</Chip>
      </Win>
      <Win from={L4}>
        <Tx x={1000} y={260} start={L4 + 10} tex={T`\text{any triangle} = \textcolor{#7b61ff}{k} \times \text{basic}`} size={64} />
        <Chip x={1000} y={450} start={L5 + 6} color={GRN} soft size={52}>basic: no common factor</Chip>
        <Tx x={1000} y={580} start={L5 + 6} tex={T`3,\ 4,\ 5`} size={64} />
        <Tx x={1000} y={700} start={at(scene, 4, 0.55)} tex={T`6,\ 8,\ 10\ \ \div 2`} size={64} color={GREY} />
        <Chip x={1480} y={706} start={at(scene, 4, 0.7)} color={GREY} size={44}>not basic</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-recipe ----------
const RowY = [430, 545, 660];
const Recipe: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const rows = [T`m^2 - n^2`, T`2mn`, T`m^2 + n^2`];
  const lab = ['leg', 'leg', 'long side'];
  return (
    <>
      <Box x={90} y={150} w={880} h={620} start={at(scene, 0, 0.3)} />
      <Label x={530} y={175} start={at(scene, 0, 0.3)} size={60} color={VIO}>Euclid's recipe</Label>
      <Tx x={530} y={250} start={L2 + 20} tex={T`m > n`} size={64} center />
      <Label x={530} y={345} start={L2 + 70} size={40} color={C.muted}>whole numbers</Label>
      {rows.map((r, i) => (
        <div key={i}>
          <Label x={140} y={RowY[i] + 8} start={at(scene, 2, 0.22 + 0.3 * i)} center={false} size={44} color={C.muted}>{lab[i]}</Label>
          <Tx x={420} y={RowY[i]} start={at(scene, 2, 0.22 + 0.3 * i)} tex={r} size={62} />
        </div>
      ))}
      <Win from={L4} to={L5}>
        <Tx x={1100} y={250} start={L4 + 4} tex={T`m = 2,\ n = 1`} size={64} />
        <Tx x={1100} y={RowY[0]} start={at(scene, 3, 0.45)} tex={T`4 - 1 = 3`} size={62} />
        <Tx x={1100} y={RowY[1]} start={at(scene, 3, 0.6)} tex={T`2 \cdot 2 \cdot 1 = 4`} size={62} />
        <Tx x={1100} y={RowY[2]} start={at(scene, 3, 0.78)} tex={T`4 + 1 = 5`} size={62} />
        <Chip x={1100} y={760} start={at(scene, 3, 0.9)} color={OK} size={52}>✓ 3, 4, 5</Chip>
      </Win>
      <Win from={L5} to={L6}>
        <Chip x={1450} y={330} center start={at(scene, 4, 0.12)} color={GRN} soft size={50}>m, n share no factor</Chip>
        <Chip x={1450} y={480} center start={at(scene, 4, 0.5)} color={VIO} soft size={50}>one even, one odd</Chip>
      </Win>
      <Win from={L6}>
        <Tx x={1100} y={250} start={L6 + 4} tex={T`m = 3,\ n = 1`} size={64} color={RED} />
        <Tx x={1100} y={RowY[0]} start={at(scene, 5, 0.25)} tex={T`9 - 1 = 8`} size={62} color={RED} />
        <Tx x={1100} y={RowY[1]} start={at(scene, 5, 0.3)} tex={T`2 \cdot 3 \cdot 1 = 6`} size={62} color={RED} />
        <Tx x={1100} y={RowY[2]} start={at(scene, 5, 0.35)} tex={T`9 + 1 = 10`} size={62} color={RED} />
        <Tx x={1080} y={770} start={at(scene, 5, 0.58)} tex={T`6,\ 8,\ 10 = 2 \times (3,\ 4,\ 5)`} size={54} color={RED} />
        <Chip x={1560} y={256} start={at(scene, 5, 0.75)} color={RED} size={52}>repeat!</Chip>
      </Win>
    </>
  );
};

// ---------- sol1-perim ----------
const Perim: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L4 = at(scene, 3), L3 = at(scene, 2);
  return (
    <>
      <Swap x={110} y={190} s={at(scene, 0, 0.5)} a={T`(m^2 - n^2) + 2mn + (m^2 + n^2)`} b={T`(m^2 - \cancel{n^2}) + 2mn + (m^2 + \cancel{n^2})`} size={64} start={4} end={L4} />
      <EqSplit x={110} y={340} size={64} end={L4} parts={[[T`= 2m^2 + 2mn`, at(scene, 1, 0.1)], [T`= 2m(m + n)`, at(scene, 1, 0.65)]]} />
      <Chip x={1450} y={346} start={at(scene, 1, 0.7)} end={L4} color={VIO} size={44}>factor 2</Chip>
      <Tx x={110} y={500} start={L3 + 6} tex={T`P = 2\textcolor{#7b61ff}{k}\,m(m + n)`} size={72} />
      <Chip x={1030} y={510} start={at(scene, 2, 0.6)} end={L4} color={GRN} size={52}>always even</Chip>
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 1050, top: 640, width: 780, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', ...fadeUp(useCurrentFrame(), L4) }}>
          <span>P = 841</span>
          <span style={{ color: RED, opacity: ease(useCurrentFrame(), at(scene, 3, 0.3), 8) }}>odd → 0</span>
        </div>
        <div style={{ position: 'absolute', left: 1050, top: 430, width: 780, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', ...fadeUp(useCurrentFrame(), L4) }}>
          <span>P = 840</span>
          <span style={{ color: OK, opacity: ease(useCurrentFrame(), at(scene, 3, 0.7), 8) }}>wins!</span>
        </div>
      </Win>
      <EqSplit x={110} y={700} size={60} parts={[[T`2k\,m(m + n) = 840`, L5 + 6], [T`\Rightarrow`, at(scene, 4, 0.35)], [T`k\,m(m + n) = 420`, at(scene, 4, 0.55)]]} lastColor={GRN} />
    </>
  );
};

// ---------- sol1-rules ----------
const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L2 = at(scene, 1), L3 = at(scene, 2);
  const x0 = 360, x1 = 1560, y = 410;
  const xm = x0 + 120, x2m = x0 + 120 + 840;
  const xt = xm + 330;
  return (
    <>
      <Tx x={960} y={140} start={4} tex={T`t = m + n`} size={80} center />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * ease(f, at(scene, 0, 0.3), 20)} y2={y} stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" />
        {f > at(scene, 0, 0.5) && (
          <g opacity={ease(f, at(scene, 0, 0.5), 10)}>
            <circle cx={xm} cy={y} r={14} fill={GRN} />
            <circle cx={x2m} cy={y} r={14} fill={GRN} />
          </g>
        )}
        {f > at(scene, 0, 0.7) && (
          <g opacity={ease(f, at(scene, 0, 0.7), 10)}>
            <circle cx={xt} cy={y} r={18} fill={VIO} />
          </g>
        )}
      </svg>
      <Label x={xm} y={y + 30} start={at(scene, 0, 0.5)} size={56} color={GRN}>m</Label>
      <Label x={x2m} y={y + 30} start={at(scene, 0, 0.55)} size={56} color={GRN}>2m</Label>
      <Label x={xt} y={y - 90} start={at(scene, 0, 0.7)} size={60} color={VIO}>t</Label>
      <Chip x={500} y={525} center start={L2 + 20} color={VIO} soft size={52}>t is odd</Chip>
      <Chip x={1280} y={525} center start={at(scene, 1, 0.5)} color={GRN} soft size={52}>t, m share no factor</Chip>
      <Tx x={110} y={620} start={L3 + 4} tex={T`m\cdot t \mid 420 \;\Rightarrow\; m \mid 420`} size={64} />
      <Tx x={110} y={725} start={at(scene, 2, 0.5)} tex={T`m^2 < m\cdot t \le 420 \;\Rightarrow\; m \le 20`} size={64} />
    </>
  );
};

// ---------- sol1-search ----------
type Cell = { t: number; ok: boolean; at: number };
const SCol = [40, 1240];
const SOff = [180, 230];
const CW = 312, CSTEP = 316;
const Cellv: React.FC<{ x: number; y: number; start: number; m: number; t: number; ok: boolean }> = ({ x, y, start, m, t, ok }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: 96, boxSizing: 'border-box', whiteSpace: 'nowrap', background: ok ? 'rgba(33,196,93,0.12)' : 'rgba(239,67,67,0.10)', border: `4px solid ${col}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>
      <Tex tex={`${t} \\!\\to\\! ${m * t}${ok ? tOK : tNO}`} size={50} />
    </div>
  );
};
const Search: SceneComponent = ({ scene }) => {
  type Row = { m: number; col: number; r: number; at: number; cells: Cell[]; none?: boolean };
  const A = (i: number, t: number) => at(scene, i, t);
  const rows: Row[] = [
    { m: 2, col: 0, r: 0, at: A(0, 0.05), cells: [{ t: 3, ok: true, at: A(0, 0.55) }] },
    { m: 3, col: 0, r: 1, at: A(1, 0.0), cells: [{ t: 5, ok: true, at: A(1, 0.25) }] },
    { m: 4, col: 0, r: 2, at: A(1, 0.42), cells: [{ t: 5, ok: true, at: A(1, 0.68) }, { t: 7, ok: true, at: A(1, 0.88) }] },
    { m: 5, col: 0, r: 3, at: A(2, 0.0), cells: [{ t: 7, ok: true, at: A(2, 0.3) }, { t: 9, ok: false, at: A(2, 0.62) }] },
    { m: 6, col: 0, r: 4, at: A(3, 0.0), cells: [{ t: 7, ok: true, at: A(3, 0.14) }, { t: 9, ok: false, at: A(3, 0.28) }, { t: 11, ok: false, at: A(3, 0.4) }] },
    { m: 7, col: 0, r: 5, at: A(3, 0.5), cells: [{ t: 9, ok: false, at: A(3, 0.62) }, { t: 11, ok: false, at: A(3, 0.75) }, { t: 13, ok: false, at: A(3, 0.88) }] },
    { m: 10, col: 1, r: 0, at: A(4, 0.05), cells: [], none: true },
    { m: 12, col: 1, r: 1, at: A(4, 0.15), cells: [], none: true },
    { m: 14, col: 1, r: 2, at: A(4, 0.3), cells: [{ t: 15, ok: true, at: A(4, 0.42) }] },
    { m: 15, col: 1, r: 3, at: A(4, 0.55), cells: [], none: true },
    { m: 20, col: 1, r: 4, at: A(4, 0.7), cells: [{ t: 21, ok: true, at: A(4, 0.82) }] },
  ];
  return (
    <>
      <Tx x={960} y={108} start={4} tex={T`m \mid 420,\ m \le 20\qquad \text{cell: } t \to m\cdot t`} size={52} center />
      {rows.map((r) => {
        const x = SCol[r.col], y = 190 + r.r * 110;
        return (
          <div key={r.m}>
            <Tx x={x} y={y + 12} start={r.at} tex={`m = ${r.m}`} size={52} />
            {r.cells.map((c) => (
              <Cellv key={c.t} x={x + SOff[r.col] + r.cells.indexOf(c) * CSTEP} y={y} start={c.at} m={r.m} t={c.t} ok={c.ok} />
            ))}
            {r.none && <Label x={x + SOff[r.col]} y={y + 18} start={r.at + 6} center={false} size={50} color={GREY}>none</Label>}
          </div>
        );
      })}
    </>
  );
};

// ---------- sol1-answer ----------
// k and the basic triple (p, q, r); the row shows k × (p, q, r) = (kp, kq, kr).
const TRIS: [number, number, number, number][] = [
  [70, 3, 4, 5], [28, 5, 12, 13], [21, 8, 15, 17], [15, 7, 24, 25],
  [12, 20, 21, 29], [10, 12, 35, 37], [2, 28, 195, 197], [1, 40, 399, 401],
];
const Answer1: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = at(scene, 3, 0.72);
  return (
    <>
      <Win from={0} to={L4}>
        <Tx x={110} y={170} start={6} tex={T`m = 14,\ n = 1`} size={66} />
        <Tx x={110} y={290} start={at(scene, 1, 0.12)} tex={T`2 \cdot 14 \cdot 1 = 28`} size={62} />
        <Tx x={110} y={400} start={at(scene, 1, 0.3)} tex={T`14^2 - 1 = 195`} size={62} />
        <Tx x={110} y={510} start={at(scene, 1, 0.62)} tex={T`14^2 + 1 = 197`} size={62} />
        <Tx x={960} y={250} start={at(scene, 1, 0.88)} tex={T`(28,\ 195,\ 197)`} size={72} color={GRN} />
        <Tx x={960} y={380} start={L3 + 6} tex={T`k = \dfrac{420}{14 \cdot 15} = 2`} size={64} color={VIO} />
        <Tx x={960} y={540} start={at(scene, 2, 0.4)} tex={T`\times 2 = (56,\ 390,\ 394)`} size={64} />
        <Tx x={960} y={680} start={at(scene, 2, 0.7)} tex={T`56 + 390 + 394 = 840${tOK}`} size={60} />
      </Win>
      <Win from={L4}>
        <Label x={330} y={300} start={at(scene, 3, 0.05)} size={52} color={C.muted}>Choice C</Label>
        <Badge x={330} y={500} value="8" start={end} />
        <Confetti x={330} y={500} start={end} seed={11} />
        <Label x={1130} y={150} start={at(scene, 3, 0.05)} size={44} color={C.muted} w={1000}>k × basic = (a, b, c)</Label>
        {TRIS.map(([k, p, q, r], i) => (
          <Tx key={k} x={640} y={215 + i * 76} start={at(scene, 3, 0.08 + i * 0.07)} tex={`${k} \\times (${p},\\ ${q},\\ ${r}) = (${k * p},\\ ${k * q},\\ ${k * r})`} size={48} />
        ))}
      </Win>
      <Chime start={at(scene, 3, 0.97)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const L3 = L(2), L6 = L(6);
  const p = (v: number) => 300 + (v / 840) * 1320;
  return (
    <>
      <Win from={0} to={L(3) + 40}>
        <Tx x={960} y={170} start={4} tex={T`c = 840 - a - b`} size={68} center />
        <Tx x={960} y={290} start={L(1, 0.05)} tex={T`(840 - a - b)^2 = a^2 + b^2`} size={64} center />
        <Swap x={960} y={410} s={L(1, 0.55)} a={T`840^2 + a^2 + b^2 - 1680a - 1680b + 2ab = a^2 + b^2`} b={T`840^2 + \cancel{a^2} + \cancel{b^2} - 1680a - 1680b + 2ab = \cancel{a^2} + \cancel{b^2}`} size={52} center start={L(1, 0.3)} />
        <Tx x={960} y={530} start={L(1, 0.85)} tex={T`840^2 - 1680a - 1680b + 2ab = 0`} size={60} center />
        <Tx x={960} y={650} start={L3 + 10} tex={T`352800 - 840a - 840b + ab = 0`} size={60} center />
        <Tx x={960} y={770} start={L3 + 60} tex={T`840^2 - 840a - 840b + ab = 352800`} size={60} center />
      </Win>
      <Win from={L(3) + 30} to={L6}>
        <EqSplit x={960} y={290} center size={72} parts={[[T`(840 - a)(840 - b)`, L(3) + 40], [T`= \dfrac{840^2}{2}`, L(4) + 4]]} />
        <Tx x={960} y={520} start={L(5, 0.1)} tex={T`= 352\,800`} size={84} color={GRN} center />
      </Win>
      <Win from={L6}>
        <Tx x={960} y={140} start={L6 + 4} tex={T`(840 - a)(840 - b) = 352\,800`} size={56} center />
        <Tx x={960} y={290} start={L6 + 20} tex={T`a < b + c \;\Rightarrow\; a < 420`} size={68} center />
        <Tx x={960} y={410} start={L(6, 0.55)} tex={T`\text{same for } b:\ b < 420`} size={60} center />
        {f > L(7, 0.15) && (
          <>
            <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, L(7, 0.15), 12) }}>
              <line x1={p(0)} y1={650} x2={p(840)} y2={650} stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" />
              <rect x={p(420)} y={620} width={p(840) - p(420)} height={60} rx={14} fill="rgba(12,194,129,0.3)" stroke={GRN} strokeWidth={5} />
              <circle cx={p(560)} cy={650} r={16} fill={VIO} />
              <circle cx={p(630)} cy={650} r={16} fill={VIO} />
            </svg>
            <Label x={p(420)} y={700} start={L(7, 0.15)} size={52}>420</Label>
            <Label x={p(840)} y={700} start={L(7, 0.15)} size={52}>840</Label>
            <Label x={(p(420) + p(840)) / 2} y={555} start={L(7, 0.3)} size={50} color={GRN}>both factors live here</Label>
          </>
        )}
      </Win>
    </>
  );
};

// ---------- sol2-pairs ----------
const PAIRS: [number, number][] = [[441, 800], [450, 784], [480, 735], [490, 720], [504, 700], [525, 672], [560, 630], [588, 600]];
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const hi = L2 + 8;
  return (
    <>
      <Win from={0} to={L4}>
        {PAIRS.map(([a, b], i) => {
          const col = i < 4 ? 0 : 1, r = i % 4;
          const x = 120 + col * 520, y = 160 + r * 105;
          const s = at(scene, 0, 0.12 + i * 0.09);
          const isHi = i === 6;
          return (
            <div key={i}>
              {isHi && f >= hi && (
                <div style={{ position: 'absolute', left: x - 20, top: y - 10, width: 440, height: 92, borderRadius: 24, background: 'rgba(33,196,93,0.16)', border: `5px solid ${OK}`, opacity: ease(f, hi, 8) }} />
              )}
              <Tx x={x} y={y} start={s} tex={T`${a} \times ${b}`.replace('${a}', String(a)).replace('${b}', String(b))} size={60} />
            </div>
          );
        })}
        <Tx x={110} y={620} start={L2 + 30} tex={T`a = 840 - 630 = 210`} size={56} />
        <Tx x={960} y={620} start={at(scene, 1, 0.6)} tex={T`b = 840 - 560 = 280`} size={56} />
        <Tx x={110} y={720} start={L3 + 10} tex={T`210,\ 280,\ 350 = 70 \times (3,\ 4,\ 5)`} size={60} />
        <Chip x={1560} y={300} center start={at(scene, 2, 0.6)} color={GRN} size={52}>8 pairs = 8 triangles</Chip>
        <Label x={1560} y={170} start={4} size={44} color={C.muted}>pairs of factors</Label>
      </Win>
      <Win from={L4}>
        <Box x={130} y={190} w={800} h={470} start={L4 + 4} color={GRN} />
        <Box x={990} y={190} w={800} h={470} start={L4 + 4} color={VIO} />
        <Label x={530} y={215} start={L4 + 8} size={56} color={GRN}>Euclid's recipe</Label>
        <Label x={1390} y={215} start={L4 + 8} size={56} color={VIO}>Factor pairs</Label>
        <Label x={530} y={330} start={at(scene, 3, 0.3)} size={50} w={700}>Pick it when you remember the recipe: it is fast.</Label>
        <Label x={1390} y={330} start={at(scene, 3, 0.45)} size={50} w={700}>Pick it when you forget it: slower, no formula.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to: number; head: string; tex: string; note: string; note2: string; s1: number; s2: number }> = ({ from, to, head, tex, note, note2, s1, s2 }) => (
  <Win from={from} to={to}>
    <Box x={260} y={160} w={1400} h={600} start={from + 2} color={RED} />
    <Label x={960} y={190} start={from + 6} size={84} color={RED}>{head}</Label>
    <Tx x={960} y={340} start={s1} tex={tex} size={84} center color={RED} />
    <Label x={960} y={500} start={s1 + 10} size={50} w={1200}>{note}</Label>
    <Tx x={960} y={620} start={s2} tex={note2} size={60} center />
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard from={L(0)} to={L(2)} head="A: 1" tex={T`\text{only basic:}\ (40,\ 399,\ 401)`} note="m = 20, n = 1, k = 1" note2={T`40 + 399 + 401 = 840`} s1={L(1, 0.05)} s2={L(1, 0.7)} />
      <TrapCard from={L(2)} to={L(3)} head="B: 7" tex={T`8 - 1 = 7`} note="the list stopped early and missed the giant" note2={T`(40,\ 399,\ 401)`} s1={L(2, 0.4)} s2={L(2, 0.75)} />
      <TrapCard from={L(3)} to={L(5)} head="D: 9" tex={T`8 + 1 = 9`} note="m = 3, n = 1 sneaks in a repeat" note2={T`(6,\ 8,\ 10) \times 35 = (210,\ 280,\ 350)`} s1={L(3, 0.5)} s2={L(4, 0.45)} />
      <TrapCard from={L(5)} to={INF} head="E: 16" tex={T`8 \times 2 = 16`} note="each triangle counted twice" note2={T`(a,\ b)\ \text{and}\ (b,\ a)`} s1={L(5, 0.4)} s2={L(5, 0.7)} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1300, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '30px 44px', fontSize: 56, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>
      Your turn: how many right triangles with whole-number sides have perimeter <span style={{ color: VIO, fontWeight: 900 }}>120</span>?
    </div>
  );
};
const Variant: SceneComponent = () => (
  <>
    <VCard />
    <Tx x={110} y={480} start={30} tex={T`P = 120`} size={96} color={VIO} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Tx x={110} y={480} start={0} tex={T`P = 120`} size={96} color={VIO} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L4 = L(3);
  const cols = [450, 960, 1470];
  const pairs = [T`m = 2,\ t = 3`, T`m = 3,\ t = 5`, T`m = 4,\ t = 5`];
  const ks = [T`k = 10`, T`k = 4`, T`k = 3`];
  const tri = [T`30,\ 40,\ 50`, T`20,\ 48,\ 52`, T`24,\ 45,\ 51`];
  const end = L(3, 0.45);
  return (
    <>
      <Win from={0} to={L4}>
        <Tx x={960} y={150} start={6} tex={T`k\cdot m\cdot t = 60`} size={76} center />
        <Tx x={960} y={290} start={L(0, 0.55)} tex={T`m^2 < 60 \;\Rightarrow\; m \le 7`} size={68} center />
        {pairs.map((p, i) => (
          <Chip key={i} x={cols[i]} y={440} center start={L(1, [0.35, 0.6, 0.85][i])} color={OK} soft size={46}>
            <Tex tex={p} size={46} color={OK} />
          </Chip>
        ))}
        {tri.map((t, i) => (
          <div key={i}>
            <Tx x={cols[i]} y={570} start={L(2, [0.02, 0.36, 0.7][i])} tex={ks[i]} size={56} center color={VIO} />
            <Tx x={cols[i]} y={680} start={L(2, [0.12, 0.46, 0.8][i])} tex={t} size={58} center />
          </div>
        ))}
      </Win>
      <Win from={L4}>
        <Badge x={960} y={440} value="3" start={L4 + 4} />
        <Confetti x={960} y={440} start={end} seed={5} />
      </Win>
      <Chime start={L(3, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Tx x={960} y={380} start={at(scene, 0, 0.2)} tex={T`\text{right triangle} = \textcolor{#7b61ff}{k} \times \text{basic}`} size={92} center />
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Tx x={960} y={260} start={L2 + 6} tex={T`P = 2\textcolor{#7b61ff}{k}\,m(m + n)`} size={100} center />
        <Chip x={960} y={460} center start={at(scene, 1, 0.5)} color={GRN} size={64}>hunt divisors</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-scale': Scale,
  'sol1-recipe': Recipe,
  'sol1-perim': Perim,
  'sol1-rules': Rules,
  'sol1-search': Search,
  'sol1-answer': Answer1,
  sol2: Sol2,
  'sol2-pairs': Pairs,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3:4:5 triangle and the perimeter question. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="u" style={{ color: VIO }}>Fit?</span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600">
      <polygon points="90,70 90,340 450,340" fill="rgba(12,194,129,0.14)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
      <path d="M90 306 L124 306 L124 340" fill="none" stroke={C.ink} strokeWidth={6} />
      <text x={36} y={215} fontSize={72} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">a</text>
      <text x={250} y={420} fontSize={72} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">b</text>
      <text x={300} y={170} fontSize={72} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">c</text>
      <text x={20} y={520} fontSize={70} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">a + b + c = 840</text>
      <text x={500} y={170} fontSize={170} fontWeight={900} fill={VIO} fontFamily="Nunito, sans-serif">?</text>
    </svg>
  </ThumbFrame>
);
