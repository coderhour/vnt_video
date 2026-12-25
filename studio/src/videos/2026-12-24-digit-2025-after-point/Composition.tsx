import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Dots, Ribbon, Seg, col, digitsOf, G1, G2, G3, type Item } from '../2026-10-31-digit-2026/Composition';

export const SLUG = '2026-12-24-digit-2025-after-point';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const CH = ['0', '1', '2', '7', '8'];
const MONO = '"DejaVu Sans Mono", "Noto Sans Mono", monospace';

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number }> = ({ x = 80, y, start, tex, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 40 }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode; op?: number }> = ({ x, y, w, size = 46, children, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: op }}>{children}</div>
);
const Fade: React.FC<{ op: number; children: React.ReactNode }> = ({ op, children }) => (op <= 0 ? null : <div style={{ opacity: op, position: 'absolute', inset: 0 }}>{children}</div>);

/** The gray "0." in front of a ribbon whose first digit sits at x0. */
const Zero: React.FC<{ x: number; y: number; size?: number; op?: number }> = ({ x, y, size = 64, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, height: Math.round(size * 1.3), display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, fontFamily: MONO, color: C.muted, opacity: op }}>0.</div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Zero x={90} y={430} size={100} op={ease(f, 0, 8)} />
      <Ribbon x={260} y={430} items={digitsOf(1, 12)} cw={88} size={100} gap={8} deco={(it, i) => ({ op: ease(f, 2 + i * 2, 8) })} />
      <Dots x={260 + 15 * 88 + 11 * 8 + 4} y={430} size={100} op={ease(f, 34, 10)} />
      <Tag x={90} y={200} start={at(scene, 0, 0.45)} color={C.violet} size={84}>digit 2025 = ?</Tag>
    </>
  );
};

const Q1 = digitsOf(1, 12);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => ({ opacity: ease(f, at(scene, i), 10) });
  const opOf = (it: Item) => {
    if (it.num <= 3) return ease(f, at(scene, 0, 0.35 + it.num * 0.1), 8);
    if (it.num <= 9) return ease(f, at(scene, 0, 0.75 + (it.num - 4) * 0.03), 8);
    return ease(f, at(scene, 1, 0.3 + (it.num - 10) * 0.2), 8);
  };
  return (
    <>
      <QCard x={90} y={135} w={1740} op={ease(f, at(scene, 0) - 4, 10)}>
        <span style={s(0)}>Write the whole numbers 1, 2, 3, … after a decimal point: 0.123456789101112… </span>
        <span style={s(2)}>
          What is the <Mark on={at(scene, 2, 0.4)}>2025th digit</Mark> after the decimal point?
        </span>
      </QCard>
      <Zero x={90} y={400} op={ease(f, at(scene, 0, 0.2), 8)} />
      <Ribbon x={170} y={400} items={Q1} cw={80} size={64} deco={(it) => ({ op: opOf(it) })} />
      <Dots x={170 + 15 * 80 + 11 * 8 + 6} y={400} op={ease(f, at(scene, 1, 0.9), 10)} />
      <Tag x={90} y={590} start={at(scene, 2, 0.25)} color={C.violet} size={50}>2025th digit = ?</Tag>
      <Choices x={90} y={715} start={(i) => at(scene, 2, 0.45 + i * 0.1)} items={CH.map((c) => <Tex key={c} tex={c} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items = digitsOf(1, 12);
  const CW = 80;
  const G = 8;
  const X0 = 170;
  const ringed = (it: Item) => it.num === 10 && ease(f, at(scene, 0, 0.35), 10) > 0;
  return (
    <>
      <Zero x={90} y={190} size={64} />
      <Ribbon
        x={X0}
        y={190}
        items={items}
        cw={CW}
        gap={G}
        size={64}
        spotSize={48}
        deco={(it, i) => ({ op: ease(f, 4 + i, 6), ring: ringed(it) ? C.violet : undefined })}
        spotOp={(it) => ease(f, at(scene, 0, 0.05 + it.spot * 0.015), 8)}
      />
      <Dots x={X0 + 15 * CW + 11 * G + 6} y={190} />
      <Tag x={90} y={520} start={at(scene, 1, 0.15)} color={C.violet} size={54}>which number?</Tag>
      <Tag x={90} y={640} start={at(scene, 1, 0.55)} color={C.violet} size={54}>which digit of it?</Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={130} w={1050} size={44} op={ease(f, 6, 10)}>
        Write the whole numbers 1, 2, 3, … after a decimal point: 0.123456789101112… What is the 2025th digit?
      </QCard>
      <Zero x={90} y={520} />
      <Ribbon x={170} y={520} items={digitsOf(1, 11)} cw={80} gap={8} deco={(it, i) => ({ op: ease(f, 10 + i, 6) })} />
      <Dots x={170 + 13 * 80 + 10 * 8 + 6} y={520} />
      <Choices x={90} y={700} start={(i) => 12 + i * 4} items={CH.map((c) => <Tex key={c} tex={c} size={56} />)} />
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----

const BudgetBar: React.FC<{ y: number; g: number; p: number; r: number }> = ({ y, g, p, r }) => (
  <>
    <Text x={90} y={y - 62} w={900} size={44} weight={800} color={C.muted} style={{ opacity: ease(useCurrentFrame(), 4, 10), whiteSpace: 'nowrap' }}>digit budget: 2025 digits</Text>
    <Seg x={90} y={y} w={160} color={G1} label="9" op={g} r="28px 8px 8px 28px" />
    <Seg x={256} y={y} w={420} color={G2} label="180" op={p} />
    <Seg x={682} y={y} w={1148} color="rgba(120,130,150,0.18)" label="3-digit part: ?" op={r} txt={C.muted} r="8px 28px 28px 8px" size={46} />
  </>
);

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <BudgetBar y={250} g={ease(f, at(scene, 1, 0.5), 10)} p={ease(f, at(scene, 4, 0.4), 10)} r={ease(f, at(scene, 1, 0.1), 12)} />
      <Text x={90} y={350} w={900} size={34} weight={600} color={C.muted} style={{ opacity: ease(f, 6, 10) }}>(bar not to scale)</Text>
      <Eq y={420} start={at(scene, 1, 0.3)} tex={col(G1, '1\\text{ to }9:\\; 9\\times 1 = 9\\text{ digits}')} />
      <Eq y={510} start={at(scene, 2, 0.15)} tex={col(G2, '10\\text{ to }99:\\; 99-10+1 = 90\\text{ numbers}')} />
      <Text x={1150} y={522} w={720} size={48} weight={800} color={G2} style={{ ...fadeUp(f, at(scene, 3, 0.15)), whiteSpace: 'nowrap' }}>+1 counts both 10 and 99</Text>
      <Eq y={600} start={at(scene, 4, 0.1)} tex={col(G2, '90\\times 2 = 180\\text{ digits}')} />
      <Eq y={700} start={at(scene, 5, 0.2)} tex={`9+180 = ${col(C.ink, '189')}\\text{ digits used}`} size={60} />
    </>
  );
};

/** Zoom ribbon on one or two numbers around the answer spot. `ring` = which digit of which number gets the red ring at `ringAt`. */
const Zoom: React.FC<{ x: number; y: number; first: number; spot0: number; start: number; nextAt?: number; ringAt: number; ring: { next: boolean; k: number }; label: string }> = ({ x, y, first, spot0, start, nextAt, ringAt, ring, label }) => {
  const f = useCurrentFrame();
  const CW = 130;
  const GAP = 44;
  const items = [...digitsOf(first, first, spot0), ...(nextAt === undefined ? [] : digitsOf(first + 1, first + 1, spot0 + 3).map((d) => ({ ...d, n: 1 })))];
  const pulse = 0.6 + 0.4 * Math.sin(f / 5);
  const X0 = x + 70;
  const sx = (i: number) => X0 + i * CW + (i >= 3 ? GAP : 0);
  const idx = (ring.next ? 3 : 0) + ring.k;
  const rAt = ease(f, ringAt, 10);
  return (
    <>
      <Dots x={x} y={y} op={ease(f, start, 10)} />
      <Ribbon
        x={X0}
        y={y}
        items={items}
        cw={CW}
        gap={GAP}
        size={80}
        spotSize={48}
        tintOf={(it) => (it.num === first ? 0 : 1)}
        deco={(it, i) => {
          const base = it.num === first ? ease(f, start, 10) : ease(f, nextAt ?? 0, 10);
          return i === idx ? { op: base, color: rAt > 0 ? C.red : C.ink, ring: rAt > 0 ? C.red : undefined, scale: rAt > 0 ? 1 + 0.06 * pulse : undefined } : { op: base * (rAt > 0 ? 0.55 : 1) };
        }}
        spotOp={(it, i) => {
          if (it.num === first) return ease(f, start + 8 + i * 8, 10);
          return ease(f, (nextAt ?? 0) + 6, 10);
        }}
        spotLabel={(it) => String(it.spot)}
      />
      {nextAt !== undefined && <Dots x={X0 + 6 * CW + GAP + 8} y={y} op={ease(f, nextAt, 10)} />}
      {nextAt !== undefined && <div style={{ position: 'absolute', left: sx(3) - GAP / 2 - 3, top: y - 14, width: 6, height: 112, borderRadius: 3, background: C.muted, opacity: ease(f, nextAt, 10) }} />}
      <div style={{ position: 'absolute', left: sx(0), top: y - 70, width: 3 * CW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: G3, opacity: ease(f, start + 20, 10), whiteSpace: 'nowrap' }}>{first}</div>
      {nextAt !== undefined && <div style={{ position: 'absolute', left: sx(3), top: y - 70, width: 3 * CW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet, opacity: ease(f, nextAt + 6, 10), whiteSpace: 'nowrap' }}>{first + 1}</div>}
      <div style={{ position: 'absolute', left: sx(idx) - 60, top: y + 185, width: CW + 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.red, opacity: rAt, transform: `scale(${0.85 + 0.15 * pop(f, ringAt)})`, whiteSpace: 'nowrap' }}>{label}</div>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const sw = (i: number, p: number) => f >= at(scene, i, p);
  const answerAt = t(6, 1);
  return (
    <>
      <Eq y={120} start={t(0, 0.2)} tex={`2025 - 189 = ${col(C.ink, '1836')}\\text{ digits to go}`} />
      <Eq y={205} start={t(1, 0.35)} tex={`900\\text{ numbers}\\times 3 = 2700 > 1836`} />
      <Eq y={290} start={t(2, 0.2)} tex={sw(2, 0.6) ? `1836 \\div 3 = ${col(G3, '612')}\\text{ remainder } ${col(C.green, '0')}` : '1836 \\div 3'} />
      <Tag x={80} y={385} start={t(3, 0.4)} color={C.violet} size={44}>last digit of the 612th number</Tag>
      <Eq y={480} start={t(4, 0.25)} tex={`1\\text{st}\\to 100,\\; 2\\text{nd}\\to 101,\\; \\dots`} size={50} />
      <Text x={80} y={560} w={800} size={50} weight={900} color={G3} style={{ ...fadeUp(f, t(4, 0.6)), whiteSpace: 'nowrap' }}>number k is k + 99</Text>
      <Eq y={650} start={t(5, 0.2)} tex={`612 + 99 = ${col(C.red, '711')}`} />
      <Fade op={ease(f, t(5, 0.55), 10)}>
        <Zoom x={960} y={480} first={711} spot0={2023} start={t(5, 0.55)} ringAt={t(6, 0.05)} ring={{ next: false, k: 2 }} label="1" />
      </Fade>
      <Answer x={1740} y={700} value="1" start={answerAt} chime={CHIME} />
      <Confetti x={1740} y={700} start={answerAt} seed={5} />
      <Pill x={1180} y={780} color={C.green} style={{ ...fadeUp(f, t(6, 0.55)), fontSize: 50 }}>Choice B</Pill>
    </>
  );
};

// ----- Solution 2 -----

const TX0 = 100;
const SC = 1700 / 2289;
const X = (d: number) => TX0 + d * SC;
const TY = 330;

const Hundreds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const ds = [189, 489, 789, 1089, 1389, 1689, 1989];
  const jump = (i: number) => ease(f, t(2, 0.04 + i * 0.14), 12);
  const startOp = ease(f, t(1, 0.3), 10);
  const over = ease(f, t(3, 0.05), 14);
  const pinOp = ease(f, t(3, 0.55), 10);
  const label = (d: number, op: number, faded = false) => (
    <div key={d} style={{ position: 'absolute', left: X(d) - 115, top: TY + 28, width: 230, textAlign: 'center', whiteSpace: 'nowrap', opacity: op * (faded ? 0.4 : 1) }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: C.ink }}>{d}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: G3 }}>({Math.round((d - 189) / 3) + 99})</div>
    </div>
  );
  const arc = (a: number, b: number, op: number, faded = false) => {
    const x1 = X(a);
    const x2 = X(b);
    return (
      <g opacity={op * (faded ? 0.4 : 1)}>
        <path d={`M ${x1} ${TY} Q ${(x1 + x2) / 2} ${TY - 110} ${x2} ${TY}`} fill="none" stroke={faded ? C.muted : C.violet} strokeWidth={7} strokeLinecap="round" strokeDasharray={faded ? '12 10' : undefined} />
      </g>
    );
  };
  return (
    <>
      <Eq y={120} start={t(0, 0.3)} tex={`100\\text{ numbers}\\times 3\\text{ digits} = ${col(C.violet, '300')}\\text{ digits}`} />
      <Stage>
        <rect x={TX0 - 6} y={TY - 6} width={1712} height={12} rx={6} fill={C.line} />
        {ds.slice(0, -1).map((d, i) => <g key={d}>{arc(d, ds[i + 1], jump(i))}</g>)}
        {arc(1989, 2289, over, true)}
        {ds.map((d, i) => (
          <circle key={d} cx={X(d)} cy={TY} r={14} fill={i === 0 ? G3 : C.violet} opacity={i === 0 ? startOp : jump(i - 1)} />
        ))}
        <circle cx={X(2289)} cy={TY} r={14} fill={C.muted} opacity={over * 0.5} />
        <line x1={X(2025)} y1={TY - 130} x2={X(2025)} y2={TY} stroke={C.red} strokeWidth={6} opacity={pinOp} />
        <circle cx={X(2025)} cy={TY} r={11} fill={C.red} opacity={pinOp} />
      </Stage>
      {ds.slice(0, -1).map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: (X(d) + X(ds[i + 1])) / 2 - 70, top: TY - 140, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet, opacity: jump(i) }}>+300</div>
      ))}
      <div style={{ position: 'absolute', left: (X(1989) + X(2289)) / 2 - 70, top: TY - 140, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: over * 0.5 }}>+300</div>
      {label(189, startOp)}
      {ds.slice(1).map((d, i) => label(d, jump(i)))}
      {label(2289, over, true)}
      <div style={{ position: 'absolute', left: X(2025) - 90, top: TY - 195, width: 180, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.red, opacity: pinOp }}>2025</div>
      <Eq y={490} start={t(3, 0.3)} tex={`1989 < 2025 < 2289 \\;\\Rightarrow\\; \\text{the }700\\text{s}`} size={52} />
      <Eq y={555} start={t(4, 0.25)} tex={`2025 - 1989 = 36`} size={52} />
      <Eq y={620} start={t(4, 0.7)} tex={`36 = 3\\times 12`} size={52} />
      <Eq y={685} start={t(5, 0.25)} tex={`700,\\ \\dots,\\ 711 = 12\\text{ numbers}`} size={52} />
      <Eq y={750} start={t(5, 0.7)} tex={`711 \\to \\text{last digit } ${col(C.green, '1')}`} size={52} />
      <Text x={1000} y={560} w={880} size={44} weight={800} color={G3} style={{ opacity: startOp, whiteSpace: 'nowrap' }}>( ) = last number reached</Text>
      <Tag x={1000} y={660} start={t(6, 0.55)} color={C.violet} size={42}>big jumps first, then small steps</Tag>
    </>
  );
};

// ----- Traps -----

const NUMS: { d: string[]; bad?: number; good?: number; note: string }[] = [
  { d: ['7', '1', '1'], bad: 0, note: 'first digit of 711: right number, wrong digit' },
  { d: ['7', '1', '1'], good: 2, note: 'no remainder: finish the number, take its last digit' },
  { d: ['7', '1', '2'], bad: 2, note: '100 + 612 = 712: one number too far' },
  { d: ['7', '1', '2'], bad: 2, note: '100 is already number 1: 100 + 612 − 1 = 711' },
  { d: ['7', '1', '0'], bad: 2, note: 'stopped one number early: 710 ends in 0' },
  { d: ['7', '1', '1'], note: '711 has no 8' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  let li = 0;
  for (let i = 0; i < NUMS.length; i++) if (f >= t(i)) li = i;
  const cur = NUMS[li];
  const chipState = (c: number): 'none' | 'red' | 'green' => {
    if (c === 3) return f >= t(0, 0.3) ? 'red' : 'none';
    if (c === 1) return f >= t(1, 0.5) ? 'green' : 'none';
    if (c === 2) return f >= t(2, 0.4) ? 'red' : 'none';
    if (c === 0) return f >= t(4, 0.3) ? 'red' : 'none';
    return f >= t(5, 0.3) ? 'red' : 'none';
  };
  return (
    <>
      <Text x={90} y={120} w={600} size={44} weight={800} color={C.muted} style={fadeUp(f, 4)}>the number</Text>
      {cur.d.map((d, i) => {
        const bad = cur.bad === i;
        const good = cur.good === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 90 + i * 150, top: 190, width: 130, height: 170, borderRadius: 24, background: good ? 'rgba(33,196,93,0.2)' : bad ? 'rgba(239,67,67,0.16)' : 'rgba(123, 97, 255, 0.16)', border: `6px solid ${good ? C.green : bad ? C.red : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, fontFamily: MONO, color: good ? C.green : bad ? C.red : C.ink, opacity: ease(f, 4 + i * 4, 8) }}>
            {d}
          </div>
        );
      })}
      <div key={li} style={{ position: 'absolute', left: 600, top: 215, width: 1230, background: C.card, borderLeft: `12px solid ${cur.good !== undefined ? C.green : C.red}`, borderRadius: 22, padding: '14px 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, t(li, 0.15), 10) }}>
        {cur.note}
      </div>
      <div style={{ position: 'absolute', left: 90, top: 560, display: 'flex', gap: 26 }}>
        {CH.map((c, i) => {
          const st = chipState(i);
          const color = st === 'red' ? C.red : st === 'green' ? C.green : C.ink;
          return (
            <div key={c} style={{ width: 210, height: 130, borderRadius: 26, background: st === 'red' ? 'rgba(239,67,67,0.14)' : st === 'green' ? 'rgba(33,196,93,0.2)' : C.card, border: `6px solid ${st === 'none' ? C.line : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 80, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 8 + i * 3, 10) }}>
              <span style={{ fontSize: 40, color: C.muted }}>{'ABCDE'[i]}</span>
              {c}
              {st === 'red' && <span style={{ fontSize: 56 }}>✗</span>}
              {st === 'green' && <span style={{ fontSize: 56 }}>✓</span>}
            </div>
          );
        })}
      </div>
    </>
  );
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={90} y={130} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 40 }}>Your turn</Pill>
      <QCard x={90} y={230} w={1500} size={50} op={ease(f, at(scene, 0) - 4, 10)}>
        The same long decimal.<span style={{ opacity: ease(f, at(scene, 1), 10) }}> <Mark on={at(scene, 1, 0.3)}>What is the 650th digit?</Mark></span>
      </QCard>
      <Zero x={90} y={520} />
      <Ribbon x={170} y={520} items={digitsOf(1, 12)} cw={80} gap={8} deco={(it, i) => ({ op: ease(f, at(scene, 0, 0.2) + i * 2, 8) })} />
      <Dots x={170 + 15 * 80 + 11 * 8 + 6} y={520} />
      <Tag x={90} y={700} start={at(scene, 1, 0.5)} color={C.violet} size={50}>650th digit = ?</Tag>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={170} w={1000} size={48} op={ease(f, 6, 10)}>The same decimal, 0.123456789101112… What is the 650th digit?</QCard>
      <Zero x={90} y={520} />
      <Ribbon x={170} y={520} items={digitsOf(1, 11)} cw={80} gap={8} deco={(it, i) => ({ op: ease(f, 10 + i, 6) })} />
      <Dots x={170 + 13 * 80 + 10 * 8 + 6} y={520} />
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const done = t(4, 1);
  return (
    <>
      <Eq y={130} start={t(0, 0.4)} tex={`650 - 189 = ${col(C.ink, '461')}`} />
      <Eq y={225} start={t(1, 0.3)} tex={`461 \\div 3 = ${col(G3, '153')}\\text{ remainder } ${col(C.red, '2')}`} />
      <Eq y={320} start={t(2, 0.3)} tex={`153 + 99 = ${col(G3, '252')}\\text{ is full}`} />
      <Fade op={ease(f, t(2, 0.5), 10)}>
        <Zoom x={900} y={520} first={252} spot0={646} start={t(2, 0.5)} nextAt={t(3, 0.6)} ringAt={t(4, 0.05)} ring={{ next: true, k: 1 }} label="5" />
      </Fade>
      <Answer x={1740} y={300} value="5" start={done} chime={CHIME} />
      <Confetti x={1740} y={300} start={done} seed={9} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 3), 0, 12);
  const step = (i: number, label: string, color: string, y: number) => (
    <div style={{ position: 'absolute', left: 90, top: y, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, at(scene, i, 0.15)) }}>
      <div style={{ background: color, borderRadius: 28, padding: '14px 40px', fontSize: 54, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
  return (
    <>
      <Fade op={out}>
        <Text x={90} y={110} w={900} size={56} weight={900} color={C.primary} style={fadeUp(f, at(scene, 0, 0.1))}>The big idea</Text>
        <Seg x={90} y={230} w={180} h={100} color={G1} label="9" op={ease(f, at(scene, 0, 0.3), 12)} r="28px 8px 8px 28px" />
        <Seg x={276} y={230} w={380} h={100} color={G2} label="180" op={ease(f, at(scene, 0, 0.5), 12)} r="8px" />
        <Seg x={662} y={230} w={380} h={100} color={G3} label="3 each" op={ease(f, at(scene, 1, 0.0), 12)} r="8px 28px 28px 8px" />
        {step(0, '1. subtract what is used up', C.primary, 400)}
        {step(1, '2. divide by the digits per number', C.violet, 520)}
        {step(2, '3. remainder 0 → last digit reached', C.red, 640)}
      </Fade>
      <SignOff start={at(scene, 3, 0.1)} text="Go hunt that digit!" />
      <Confetti x={960} y={380} start={at(scene, 3, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  blocks: Blocks,
  'three-digit': Three,
  hundreds: Hundreds,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the long decimal fading to a "?" tile; no answer, no 711.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Far', <span style={{ color: C.red }}>Out?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: 2, fontFamily: MONO, color: C.ink, WebkitMaskImage: 'linear-gradient(to right, #000 55%, transparent)', maskImage: 'linear-gradient(to right, #000 55%, transparent)', width: 440, whiteSpace: 'nowrap', overflow: 'hidden' }}>
        <span style={{ color: C.muted }}>0.</span>1234<span style={{ color: C.violet }}>56789</span>10
      </div>
      <div style={{ background: C.primary, color: '#fff', borderRadius: 28, width: 170, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900 }}>?</div>
    </div>
  </ThumbFrame>
);
