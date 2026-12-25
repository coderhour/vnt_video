import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-24-ava-writes-no-spaces';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const G1 = C.primary; // 1-digit numbers
export const G2 = C.violet; // 2-digit numbers
export const G3 = '#e08600'; // 3-digit numbers (amber, darker for text)
const TINT = ['rgba(12, 194, 129, 0.20)', 'rgba(123, 97, 255, 0.16)'];

export const col = (c: string, t: string) => `{\\color{${c}}${t}}`;

// ---------- the digit ribbon ----------

export type Item = { ch: string; num: number; k: number; last: boolean; spot: number; n: number };

/** Digits of the whole numbers from..to written in a row; spot0 = spot of the first digit. */
export const digitsOf = (from: number, to: number, spot0 = 1): Item[] => {
  const out: Item[] = [];
  let spot = spot0;
  for (let n = from; n <= to; n++) {
    const s = String(n);
    for (let k = 0; k < s.length; k++) out.push({ ch: s[k], num: n, k, last: k === s.length - 1, spot: spot++, n: n - from });
  }
  return out;
};

type Deco = { op?: number; ring?: string; color?: string; scale?: number };
type RibbonP = {
  x: number;
  y: number;
  items: Item[];
  cw?: number;
  size?: number;
  gap?: number; // extra gap between numbers
  deco?: (it: Item, i: number) => Deco;
  spotOp?: (it: Item, i: number) => number;
  spotLabel?: (it: Item) => string;
  spotSize?: number;
  tintOf?: (it: Item) => number;
};

export const Ribbon: React.FC<RibbonP> = ({ x, y, items, cw = 80, size = 64, gap = 8, deco, spotOp, spotLabel, spotSize = 48, tintOf }) => {
  const h = Math.round(size * 1.3);
  return (
    <>
      {items.map((it, i) => {
        const d = deco?.(it, i) ?? {};
        const op = d.op ?? 1;
        const left = x + i * cw + it.n * gap;
        const t = tintOf ? tintOf(it) : it.n % 2;
        const so = spotOp ? spotOp(it, i) : 0;
        return (
          <div key={i}>
            {op > 0 && (
              <div
                style={{
                  position: 'absolute',
                  left,
                  top: y,
                  width: cw,
                  height: h,
                  background: TINT[t],
                  borderRadius: `${it.k === 0 ? 16 : 2}px ${it.last ? 16 : 2}px ${it.last ? 16 : 2}px ${it.k === 0 ? 16 : 2}px`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: size,
                  fontWeight: 800,
                  fontFamily: '"DejaVu Sans Mono", "Noto Sans Mono", monospace',
                  color: d.color ?? C.ink,
                  opacity: op,
                  transform: d.scale ? `scale(${d.scale})` : undefined,
                  outline: d.ring ? `6px solid ${d.ring}` : undefined,
                  outlineOffset: 2,
                }}
              >
                {it.ch}
              </div>
            )}
            {so > 0 && (
              <div style={{ position: 'absolute', left, top: y + h + 6, width: cw, textAlign: 'center', fontSize: spotSize, fontWeight: 700, color: C.muted, opacity: so * (op > 0 ? 1 : 0) }}>
                {spotLabel ? spotLabel(it) : it.spot}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

export const Dots: React.FC<{ x: number; y: number; size?: number; op?: number }> = ({ x, y, size = 64, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, height: Math.round(size * 1.3), display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, color: C.muted, opacity: op }}>…</div>
);

// ---------- small helpers ----------

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string }> = ({ x = 80, y, start, tex, size = 54, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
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

/** Horizontal bar made of coloured segments (not to scale). */
export const Seg: React.FC<{ x: number; y: number; w: number; h?: number; color: string; label: string; op?: number; txt?: string; size?: number; r?: string }> = ({ x, y, w, h = 90, color, label, op = 1, txt = '#fff', size = 54, r = '10px' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: r, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: txt, opacity: op, whiteSpace: 'nowrap' }}>{label}</div>
);

// ---------- scenes ----------

const CH = ['1', '2', '6', '7', '8'];

const safeCount = (v: number) => {
  let n = Math.max(1, Math.floor(v));
  while (String(n).includes('7')) n++;
  return n;
};

// a pencil, tip at the lower left
const Pencil: React.FC<{ x: number; y: number; size?: number; op?: number }> = ({ x, y, size = 120, op = 1 }) => (
  <svg style={{ position: 'absolute', left: x, top: y, opacity: op }} width={size} height={size} viewBox="0 0 100 100">
    <g transform="rotate(45 50 50)">
      <rect x="40" y="6" width="20" height="60" rx="3" fill="#f5b83d" />
      <rect x="40" y="6" width="20" height="10" rx="3" fill="#ef4343" />
      <polygon points="40,66 60,66 50,92" fill="#f2d3a4" />
      <polygon points="45,80 55,80 50,92" fill="#333" />
    </g>
  </svg>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = scene.lines[0];
  const p = interpolate(f, [4, l0.frames - 12], [0, 1], clamp);
  const count = safeCount(Math.pow(10, 3.15 * p));
  const cOp = ease(f, 2, 8) * (1 - ease(f, l0.frames - 40, 8));
  const items = digitsOf(1, 12);
  const X0 = 110;
  const CW = 96;
  const G = 8;
  const shown = Math.min(items.length, Math.floor(f / 3.2));
  const penX = shown > 0 ? X0 + shown * CW + items[Math.min(shown, items.length) - 1].n * G + 6 : X0;
  return (
    <>
      <Ribbon x={X0} y={600} items={items} cw={CW} gap={G} size={80} deco={(it, i) => ({ op: ease(f, i * 3.2, 5) })} />
      <Dots x={X0 + items.length * CW + 11 * G + 4} y={600} size={80} op={ease(f, items.length * 3.2, 10)} />
      <Pencil x={penX - 10} y={680} op={ease(f, 2, 6)} />
      <Pill x={X0} y={470} color={C.violet} style={{ ...fadeUp(f, 6), fontSize: 46 }}>Ava writes</Pill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: cOp, filter: `blur(${p < 0.98 ? 3 : 0}px)` }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>digit #</div>
        <div style={{ fontSize: 190, fontWeight: 900, color: C.primary, lineHeight: 1.05 }}>{count}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', ...fadeUp(f, l0.frames - 28) }}>
        <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 60, padding: '10px 70px', fontSize: 150, fontWeight: 900 }}>2026th = ?</div>
      </div>
    </>
  );
};

const Q1 = digitsOf(1, 14);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
    const RX = 110;
  const RY = 420;
  const numX = (n: number) => RX + Q1.filter((it) => it.num < n).length * 80 + (n - 1) * 8; // left edge of number n
  return (
    <>
      <QCard x={90} y={128} w={1740} op={ease(f, 0, 10)}>
        <span>Ava writes 1, 2, 3, … in order with no spaces. </span>
        <span>After 9 comes 10, 11, 12. </span>
        <span>What is the <Mark on={at(scene, 3, 0.4)}>2026th digit</Mark> she writes?</span>
      </QCard>
      <Tag x={RX} y={338} start={at(scene, 1, 0.2)} color={C.primary} size={42}>Ava&apos;s row</Tag>
      <Ribbon x={RX} y={RY} items={Q1} cw={80} size={64} deco={(it, i) => ({ op: ease(f, 0, 10) })} />
      <Dots x={RX + 19 * 80 + 13 * 8 + 6} y={RY} op={ease(f, 0, 10)} />
      {[10, 11, 12].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: numX(n), top: RY + 92, width: 2 * 80 + 8, opacity: ease(f, at(scene, 2, 0.25 + i * 0.22), 10), textAlign: 'center' }}>
          <div style={{ height: 14, borderRadius: 7, background: G2 }} />
          <div style={{ fontSize: 48, fontWeight: 900, color: G2, marginTop: 4 }}>{n}</div>
        </div>
      ))}
      <Tag x={90} y={645} start={at(scene, 3, 0.25)} color={C.violet} size={50}>2026th digit = ?</Tag>
      <Choices x={90} y={755} start={(i) => at(scene, 4, 0.2 + i * 0.12)} items={CH.map((c) => <Tex key={c} tex={c} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items = digitsOf(1, 13);
  const CW = 68;
  const X0 = 110;
  const G = 8;
  const endX = X0 + 17 * CW + 12 * G + 6;
  const empty = (x: number, label: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: 470, width: 790, height: 190, borderRadius: 30, border: `6px dashed ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{label}</div>
  );
  return (
    <>
      <Ribbon
        x={X0}
        y={190}
        items={items}
        cw={CW}
        gap={G}
        size={56}
        deco={(it, i) => ({ op: ease(f, 4 + i, 6) })}
        spotOp={(it) => (it.spot === 1 || it.spot === 10 || it.spot === 11 ? ease(f, at(scene, 0, 0.1 + (it.spot === 1 ? 0 : it.spot === 10 ? 0.3 : 0.6)), 10) : 0)}
        spotSize={48}
      />
      <Dots x={endX} y={190} size={56} />
      {empty(110, 'which number?', at(scene, 1, 0.15))}
      {empty(1000, 'which digit of it?', at(scene, 1, 0.55))}
    </>
  );
};

const QTXT = <>Ava writes 1, 2, 3, … with no spaces: 123456789101112… What is the 2026th digit she writes?</>;

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={140} w={1050} size={46} op={ease(f, 6, 10)}>{QTXT}</QCard>
      <Ribbon x={90} y={520} items={digitsOf(1, 11)} cw={80} gap={8} deco={(it, i) => ({ op: ease(f, 10 + i, 6) })} />
      <Dots x={90 + 13 * 80 + 11 * 8} y={520} />
      <Choices x={90} y={700} start={(i) => 12 + i * 4} items={CH.map((c) => <Tex key={c} tex={c} size={56} />)} />
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----

// ----- Solution 1 -----

const BudgetBar: React.FC<{ y: number; g: number; p: number; r: number; h?: number }> = ({ y, g, p, r, h = 90 }) => (
  <>
    <Text x={90} y={y - 62} w={900} size={44} weight={800} color={C.muted} style={{ opacity: ease(useCurrentFrame(), 4, 10), whiteSpace: 'nowrap' }}>digit budget: 2026 digits</Text>
    <Seg x={90} y={y} w={160} h={h} color={G1} label="9" op={g} r="28px 8px 8px 28px" />
    <Seg x={256} y={y} w={420} h={h} color={G2} label="180" op={p} />
    <Seg x={682} y={y} w={1148} h={h} color="rgba(120,130,150,0.18)" label="3-digit part: ?" op={r} txt={C.muted} r="8px 28px 28px 8px" size={46} />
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

// zoom ribbon on the two numbers around the answer spot: `first` (3 digits, spots s0..s0+2) then `first+1`; the digit `tk` (0-based) of the next number is the target
const Zoom: React.FC<{ x: number; y: number; first: number; s0: number; tk: number; start: number; showAt: number; greenAt: number; lastSpots: boolean; note: string }> = ({ x, y, first, s0, tk, start, showAt, greenAt, lastSpots, note }) => {
  const f = useCurrentFrame();
  const CW = 130;
  const GAP = 44;
  const items = [...digitsOf(first, first, s0), ...digitsOf(first + 1, first + 1, s0 + 3).map((d) => ({ ...d, n: 1 }))];
  const pulse = 0.6 + 0.4 * Math.sin(f / 5);
  const green = f >= greenAt;
  const X0 = x + 70;
  const sx = (i: number) => X0 + i * CW + (i >= 3 ? GAP : 0);
  const tc = green ? C.green : C.violet;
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
        deco={(it) => {
          if (it.num === first) return { op: ease(f, start, 10) };
          const o = ease(f, showAt, 10);
          if (it.k === tk) return { op: o, color: green ? C.green : C.ink, ring: tc, scale: green ? 1.08 : 1 + 0.06 * Math.max(0, pulse) };
          return { op: o * 0.35 };
        }}
        spotOp={(it) => (it.num === first ? (lastSpots ? ease(f, start + 8 + (it.spot - s0) * 8, 10) : 0) : lastSpots ? (it.k === tk ? ease(f, showAt, 10) : 0) : ease(f, showAt + it.k * 6, 10))}
        spotLabel={(it) => String(it.spot)}
      />
      <Dots x={X0 + 6 * CW + GAP + 8} y={y} op={ease(f, showAt, 10)} />
      <div style={{ position: 'absolute', left: sx(3) - GAP / 2 - 3, top: y - 14, width: 6, height: 112, borderRadius: 3, background: C.muted, opacity: ease(f, showAt, 10) }} />
      <div style={{ position: 'absolute', left: sx(0), top: y - 70, width: 3 * CW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: G3, opacity: ease(f, start + 20, 10), whiteSpace: 'nowrap' }}>{first}</div>
      <div style={{ position: 'absolute', left: sx(3), top: y - 70, width: 3 * CW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: G3, opacity: ease(f, showAt + 6, 10), whiteSpace: 'nowrap' }}>{first + 1}</div>
      <div style={{ position: 'absolute', left: sx(3 + tk) - 270, top: y + 170, width: 540, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: tc, opacity: ease(f, showAt + 20, 10) }}>▲ {note}</div>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const answerAt = t(7, 0.9);
  const rowS = { fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' as const };
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 128, width: 700, height: 44, display: 'flex', gap: 6, opacity: ease(f, 4, 10) }}>
        <div style={{ width: 70, background: G1, borderRadius: '16px 6px 6px 16px' }} />
        <div style={{ width: 170, background: G2, borderRadius: 6 }} />
        <div style={{ flex: 1, background: 'rgba(120,130,150,0.2)', borderRadius: '6px 16px 16px 6px' }} />
      </div>
      <Text x={820} y={124} w={500} size={40} weight={800} color={C.muted} style={{ opacity: ease(f, t(0, 0.4), 10), whiteSpace: 'nowrap' }}>189 used</Text>
      <Eq y={185} start={t(0, 0.5)} tex={`2026 - 189 = ${col(C.ink, '1837')}`} />
      <Eq y={265} start={t(1, 0.4)} tex={`900\\times 3 = ${col(G3, '2700')}`} />
      <Tag x={560} y={268} start={t(1, 0.75)} color={C.violet} size={44}>2700 &gt; 1837</Tag>
      <Eq y={345} start={t(2, 0.5)} tex={`1837 \\div 3 = ${col(G3, '612')}\\;\\text{R}\\;${col(C.red, '1')}`} />
      <Tag x={90} y={428} start={t(3, 0.3)} color={C.violet} size={42}>612 full numbers + 1 digit</Tag>
      <div style={{ position: 'absolute', left: 90, top: 520, display: 'flex', flexDirection: 'column', gap: 6, ...fadeUp(f, t(4, 0.25)) }}>
        <div style={{ ...rowS, color: C.muted }}>place → number</div>
        <div style={{ ...rowS, color: G3, opacity: ease(f, t(4, 0.4), 10) }}>1 → 100</div>
        <div style={{ ...rowS, color: G3, opacity: ease(f, t(4, 0.6), 10) }}>2 → 101</div>
      </div>
      <Pill x={470} y={595} color={C.violet} style={{ ...fadeUp(f, t(4, 0.8)), fontSize: 60, whiteSpace: 'nowrap' }}>+ 99</Pill>
      <Eq y={745} start={t(5, 0.35)} tex={`612 + 99 = ${col(C.ink, '711')}`} />
      <Fade op={ease(f, t(6), 10)}>
        <Zoom x={900} y={290} first={711} s0={2023} tk={0} start={t(6, 0.0)} showAt={t(6, 0.5)} greenAt={t(7, 0.0)} lastSpots note="just one digit into the next number" />
      </Fade>
      <Answer x={1740} y={720} value="7" start={answerAt} chime={CHIME} />
      <Confetti x={1740} y={720} start={answerAt} seed={5} />
      <Pill x={1180} y={700} color={C.green} style={{ ...fadeUp(f, answerAt + 4), fontSize: 50 }}>Choice D</Pill>
    </>
  );
};

// ----- Solution 2 -----

const TX0 = 100;
const SC = 1700 / 2289;
const X = (d: number) => TX0 + d * SC;
const TY = 350;

const Hundreds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const ds = [189, 489, 789, 1089, 1389, 1689, 1989];
  const jump = (i: number) => ease(f, t(1, 0.3 + i * 0.1), 12);
  const startOp = ease(f, t(1, 0.1), 10);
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
    const d = `M ${x1} ${TY} Q ${(x1 + x2) / 2} ${TY - 110} ${x2} ${TY}`;
    return (
      <g opacity={op * (faded ? 0.4 : 1)}>
        <path d={d} fill="none" stroke={faded ? C.muted : C.violet} strokeWidth={7} strokeLinecap="round" strokeDasharray={faded ? '12 10' : undefined} pathLength={1} />
      </g>
    );
  };
  return (
    <>
      <Eq y={122} start={t(0, 0.3)} tex={`100\\text{ numbers}\\times 3\\text{ digits} = ${col(C.violet, '300')}\\text{ digits}`} />
      <Stage>
        <rect x={TX0 - 6} y={TY - 6} width={1712} height={12} rx={6} fill={C.line} />
        {ds.slice(0, -1).map((d, i) => <g key={d}>{arc(d, ds[i + 1], jump(i))}</g>)}
        {arc(1989, 2289, over, true)}
        {ds.map((d, i) => (
          <circle key={d} cx={X(d)} cy={TY} r={14} fill={i === 0 ? G3 : C.violet} opacity={i === 0 ? startOp : jump(i - 1)} />
        ))}
        <circle cx={X(2289)} cy={TY} r={14} fill={C.muted} opacity={over * 0.5} />
        <line x1={X(2026)} y1={TY - 130} x2={X(2026)} y2={TY} stroke={C.red} strokeWidth={6} opacity={pinOp} />
        <circle cx={X(2026)} cy={TY} r={11} fill={C.red} opacity={pinOp} />
      </Stage>
      {ds.slice(0, -1).map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: (X(d) + X(ds[i + 1])) / 2 - 70, top: TY - 140, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet, opacity: jump(i) }}>+300</div>
      ))}
      <div style={{ position: 'absolute', left: (X(1989) + X(2289)) / 2 - 70, top: TY - 140, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: over * 0.5 }}>+300</div>
      {label(189, startOp)}
      {ds.slice(1).map((d, i) => label(d, jump(i)))}
      {label(2289, over, true)}
      <div style={{ position: 'absolute', left: X(2026) - 90, top: TY - 195, width: 180, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.red, opacity: pinOp }}>2026</div>
      <Tag x={X(1989) - 200} y={TY + 175} start={t(2, 0.6)} color={G3} size={44}>end of 699</Tag>
      <Eq y={490} start={t(3, 0.3)} tex={`1989 < 2026 < 2289 \\;\\Rightarrow\\; \\text{the }700\\text{s}`} size={52} />
      <Eq y={555} start={t(4, 0.2)} tex={`2026 - 1989 = 37`} size={52} />
      <Eq y={620} start={t(4, 0.45)} tex={`37 = 3\\times 12 + 1`} size={52} />
      <Eq y={685} start={t(4, 0.7)} tex={`700,\\ \\dots,\\ 711 = 12\\text{ numbers}`} size={52} />
      <Eq y={750} start={t(5, 0.3)} tex={`712 \\to ${col(C.green, '7')}`} size={52} />
      <Text x={1000} y={620} w={880} size={44} weight={800} color={G3} style={{ opacity: startOp, whiteSpace: 'nowrap' }}>( ) = last number reached</Text>
    </>
  );
};

// ----- Traps -----

const Box: React.FC<{ i: number; d: string; state: 'none' | 'red'; op: number; fill?: string }> = ({ i, d, state, op, fill }) => (
  <div style={{ position: 'absolute', left: 90 + i * 150, top: 190, width: 130, height: 170, borderRadius: 24, background: state === 'red' ? 'rgba(239,67,67,0.16)' : fill ?? TINT[1], border: `6px solid ${state === 'red' ? C.red : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, fontFamily: '"DejaVu Sans Mono", monospace', color: state === 'red' ? C.red : C.ink, opacity: op }}>
    {d}
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const c613 = f >= t(2, 0.1) && f < t(3);
  const e718 = f >= t(5, 0.2);
  const digits = c613 ? ['6', '1', '3'] : e718 ? ['7', '1', '8'] : ['7', '1', '2'];
  const red = (i: number) => (c613 ? i === 0 : e718 ? i === 2 : i === 1 ? f >= t(0, 0.3) && f < t(1) : i === 2 ? f >= t(1, 0.3) && f < t(2) : false);
  const chipRed = (c: number) => [t(0, 0.3), t(1, 0.3), t(3, 0.4), 1e9, t(5, 0.6)][c] <= f;
  const card = (txt: React.ReactNode, y: number, start: number) => (
    <div style={{ position: 'absolute', left: 620, top: y, width: 1200, background: C.card, borderLeft: `12px solid ${C.red}`, borderRadius: 22, padding: '14px 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>{txt}</div>
  );
  return (
    <>
      <Text x={90} y={120} w={600} size={44} weight={800} color={C.muted} style={fadeUp(f, 4)}>the number</Text>
      {digits.map((d, i) => <Box key={i} i={i} d={d} state={red(i) ? 'red' : 'none'} op={ease(f, 4 + i * 4, 8)} fill={c613 ? TINT[0] : undefined} />)}
      <Text x={90} y={380} w={700} size={48} weight={700} color={C.muted} style={{ opacity: ease(f, 14, 10) * (c613 || e718 ? 0 : 1), whiteSpace: 'nowrap' }}>first · middle · last</Text>
      {f >= t(2, 0.2) && f < t(4) && card(f < t(3) ? <>the 613th three-digit number → 613 ?</> : <>the list starts at 100: 613 + 99 = 712</>, 200, t(2, 0.2))}
      {f >= t(4) && (
        <>
          <Eq x={620} y={185} start={t(4, 0.3)} size={50} tex={`${col(C.red, '80\\times 2 = 160')}\\quad\\text{vs}\\quad 90\\times 2 = 180`} />
          <Eq x={620} y={265} start={t(5, 0.1)} size={50} tex={`9 + 160 = ${col(C.red, '169')}`} />
          <Eq x={1180} y={265} start={t(5, 0.3)} size={50} tex={`\\text{20 less than }189`} />
          <Eq x={620} y={345} start={t(5, 0.35)} size={50} tex={`2026 - 169 = 1857 = 3\\times 619`} />
          <Eq x={620} y={425} start={t(5, 0.6)} size={50} tex={`619 + 99 = ${col(C.red, '718')}`} />
        </>
      )}
      <div style={{ position: 'absolute', left: 90, top: 560, display: 'flex', gap: 26 }}>
        {CH.map((c, i) => {
          const st = chipRed(i) ? 'red' : 'none';
          const color = st === 'red' ? C.red : C.ink;
          return (
            <div key={c} style={{ width: 210, height: 130, borderRadius: 26, background: st === 'red' ? 'rgba(239,67,67,0.14)' : C.card, border: `6px solid ${st === 'none' ? C.line : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 80, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 8 + i * 3, 10) }}>
              <span style={{ fontSize: 40, color: C.muted }}>{'ABCDE'[i]}</span>
              {c}
              {st === 'red' && <span style={{ fontSize: 56 }}>✗</span>}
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
        Ava starts over with the same row.<span style={{ opacity: ease(f, at(scene, 1), 10) }}> <Mark on={at(scene, 1, 0.3)}>What is the 800th digit she writes?</Mark></span>
      </QCard>
      <Ribbon x={90} y={520} items={digitsOf(1, 12)} cw={80} gap={8} deco={(it, i) => ({ op: ease(f, at(scene, 0, 0.2) + i * 2, 8) })} />
      <Dots x={90 + 15 * 80 + 12 * 8} y={520} />
      <Tag x={90} y={700} start={at(scene, 1, 0.5)} color={C.violet} size={50}>800th digit = ?</Tag>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={90} y={170} w={1000} size={48} op={ease(f, 6, 10)}>The same row of digits, 123456789101112… What is the 800th digit?</QCard>
      <Ribbon x={90} y={520} items={digitsOf(1, 11)} cw={80} gap={8} deco={(it, i) => ({ op: ease(f, 10 + i, 6) })} />
      <Dots x={90 + 13 * 80 + 11 * 8} y={520} />
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const done = t(4, 0.7);
  return (
    <>
      <Eq y={130} start={t(0, 0.4)} tex={`800 - 189 = ${col(C.ink, '611')}`} />
      <Eq y={225} start={t(1, 0.3)} tex={`611 \\div 3 = ${col(G3, '203')}\\;\\text{R}\\;${col(C.red, '2')}`} />
      <Eq y={320} start={t(2, 0.3)} tex={`203 + 99 = ${col(G3, '302')}`} />
      <Fade op={ease(f, t(3), 10)}>
        <Zoom x={900} y={290} first={302} s0={796} tk={1} start={t(3, 0.0)} showAt={t(3, 0.4)} greenAt={t(4, 0.0)} lastSpots={false} note="the second digit of the next number" />
      </Fade>
      <Answer x={1740} y={720} value="0" start={done} chime={CHIME} />
      <Confetti x={1740} y={720} start={done} seed={9} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sign = at(scene, 2, 0.9);
  const out = fadeTo(f, sign, 0, 12);
  const step = (i: number, label: string, color: string, y: number) => (
    <div style={{ position: 'absolute', left: 90, top: y, display: 'flex', alignItems: 'center', gap: 26, ...fadeUp(f, at(scene, i, 0.15)) }}>
      <div style={{ background: color, borderRadius: 28, padding: '14px 40px', fontSize: 54, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
  return (
    <>
      <Fade op={out}>
        <Text x={90} y={110} w={900} size={56} weight={900} color={C.primary} style={fadeUp(f, at(scene, 0, 0.3))}>The big idea</Text>
        <Seg x={90} y={220} w={180} h={100} color={G1} label="9" op={ease(f, at(scene, 0, 0.5), 12)} r="28px 8px 8px 28px" />
        <Seg x={276} y={220} w={380} h={100} color={G2} label="180" op={ease(f, at(scene, 0, 0.6), 12)} r="8px" />
        <Seg x={662} y={220} w={380} h={100} color={G3} label="3 each" op={ease(f, at(scene, 1, 0.0), 12)} r="8px 28px 28px 8px" />
        {step(0, '1. subtract what is used up', C.primary, 380)}
        {step(1, '2. divide: full numbers', C.violet, 500)}
        {step(2, '3. remainder → digit of the next number', C.red, 620)}
        <Text x={90} y={745} w={1700} size={44} weight={800} color={C.muted} style={{ ...fadeUp(f, at(scene, 2, 0.4)), whiteSpace: 'nowrap' }}>remainder 0 → last digit of the last full number</Text>
      </Fade>
      <SignOff start={sign} text="Keep counting!" />
      <Confetti x={960} y={380} start={sign + 4} seed={3} />
      {void range}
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-ava-writes-no-spaces-thumb`): the endless row, a pencil at its end and one far box "?"; no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No spaces,', <span style={{ color: C.red }}>ever</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: 4, lineHeight: 1.15, textAlign: 'center', width: 640, wordBreak: 'break-all', color: C.ink, position: 'absolute', top: 0 }}>
        123456789<br /><span style={{ color: C.violet }}>10</span>111213<span style={{ color: C.muted }}>&hellip;</span>
      </div>
      <Pencil x={500} y={175} size={190} />
      <div style={{ position: 'absolute', left: 30, top: 330, width: 170, height: 190, borderRadius: 28, border: `8px dashed ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: C.violet }}>?</div>
    </div>
  </ThumbFrame>
);
