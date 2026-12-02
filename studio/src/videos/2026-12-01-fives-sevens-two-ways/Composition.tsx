import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-fives-sevens-two-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const FIVE = C.primary;
const SEVEN = C.violet;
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

const Chip: React.FC<{ x: number; y: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, color = C.violet, size = 44, center = false, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '8px 28px', fontSize: size, fontWeight: 900, color, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    {children}
  </div>
);

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; color?: string; r?: number }> = ({ x, y, w, h, color = C.green, r = 20 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: r }} />
);

// ---------- coin bars ----------
const W5 = 90;
const W7 = 126;
const TH = 64;
const X0 = 300;

const Tile: React.FC<{ x: number; y: number; k: 5 | 7; w: number; h: number; op?: number; dy?: number; size?: number }> = ({ x, y, k, w, h, op = 1, dy = 0, size = 44 }) => (
  <div style={{ position: 'absolute', left: x + 2, top: y + dy, width: w - 4, height: h, borderRadius: 12, background: k === 5 ? FIVE : SEVEN, color: '#fff', fontWeight: 900, fontSize: size, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op }}>
    {k}
  </div>
);

/** 13 fives + 1 seven (p = 0) trades into 6 fives + 6 sevens (p = 1); the bar length (72) never changes. */
const TradeRow: React.FC<{ x: number; y: number; p: number; w5?: number; h?: number; size?: number }> = ({ x, y, p, w5 = W5, h = TH, size = 44 }) => {
  const w7 = w5 * 1.4;
  const out = e01(p, 0, 0.45);
  const inn = e01(p, 0.45, 0.9);
  const mv = e01(p, 0.4, 1);
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => (
        <Tile key={`f${i}`} x={x + i * w5} y={y} k={5} w={w5} h={h} size={size} op={i < 6 ? 1 : 1 - out} dy={i < 6 ? 0 : -34 * out} />
      ))}
      <Tile x={x + (13 - 7 * mv) * w5} y={y} k={7} w={w7} h={h} size={size} />
      {Array.from({ length: 5 }, (_, j) => (
        <Tile key={`s${j}`} x={x + 6 * w5 + (j + 1) * w7} y={y} k={7} w={w7} h={h} size={size} op={inn} dy={34 * (1 - inn)} />
      ))}
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ m1?: number; width?: number; size?: number; fadeIn?: boolean; top?: number }> = ({ m1 = 1e9, width = 1560, size = 46, fadeIn = true, top = 120 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top, width, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(fadeIn ? fadeUp(f, 0) : {}) }}>
      For how many integers <Tex tex="n" size={size + 2} /> with <span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le n \le 100" size={size + 2} /></span> does{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex="5x + 7y = n" size={size + 2} /></span> have exactly <Tex tex="2" size={size + 2} /> solutions with <Tex tex="x" size={size + 2} /> and <Tex tex="y" size={size + 2} /> <Mark on={m1}>nonnegative</Mark> integers (whole numbers, zero allowed)?
    </div>
  );
};

const CHOICES = ['25', '28', '30', '34', '35'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number }> = ({ y, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.sin(f / 6);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', ...fadeUp(f, 0, 8) }}>
        <Tex tex="5x + 7y = n" size={112} />
      </div>
      <Show a={at(scene, 0, 0.35)}>
        <TradeRow x={X0} y={330} p={0} />
        <TradeRow x={X0} y={450} p={1} />
        <Eq x={X0 + 14.4 * W5 + 24} y={322} tex="=72" size={58} />
        <Eq x={X0 + 14.4 * W5 + 24} y={442} tex="=72" size={58} />
        <Eq x={50} y={326} tex="(13,\,1)" size={50} color={C.muted} />
        <Eq x={50} y={446} tex="(6,\,6)" size={50} color={C.muted} />
      </Show>
      <Show a={at(scene, 0, 0.8)}>
        <Chip x={960} y={548} center color={C.green} size={48}>72 works in 2 ways</Chip>
      </Show>
      <Show a={at(scene, 1, 0.35)}>
        <div style={{ position: 'absolute', left: 330, top: 670, width: 500, textAlign: 'center', background: C.card, border: `6px solid ${FIVE}`, borderRadius: 28, padding: '16px 0', fontSize: 56, fontWeight: 900, color: FIVE }}>More than 30</div>
        <div style={{ position: 'absolute', left: 1090, top: 670, width: 500, textAlign: 'center', background: C.card, border: `6px solid ${SEVEN}`, borderRadius: 28, padding: '16px 0', fontSize: 56, fontWeight: 900, color: SEVEN }}>Fewer than 30</div>
        <div style={{ position: 'absolute', left: 840, top: 650, width: 240, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.amber, transform: `scale(${pulse})` }}>?</div>
      </Show>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow y={600} start={(i) => at(scene, i < 3 ? 4 : 5, i < 3 ? 0.05 + i * 0.3 : 0.05 + (i - 3) * 0.35)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard fadeIn={false} m1={at(scene, 0, 0.5)} />
      <ChoiceRow y={650} start={() => 0} />
      <Show a={at(scene, 0, 0.1)}>
        <Eq x={80} y={425} tex="x = \text{number of 5s}" size={54} color={FIVE} />
        <Eq x={860} y={425} tex="y = \text{number of 7s}" size={54} color={SEVEN} />
      </Show>
      <Show a={at(scene, 0, 0.6)}>
        <Chip x={1520} y={413} color={C.amber} size={44}>0 allowed</Chip>
      </Show>
      <Show a={at(scene, 1, 0.1)}>
        <Eq x={80} y={525} tex="(x,\,y) = \text{one solution}" size={54} />
      </Show>
      <Show a={at(scene, 1, 0.6)}>
        <Chip x={920} y={513} color={C.green} size={46}>goal: exactly 2</Chip>
      </Show>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={125} w={1000} size={56} weight={900} style={fadeUp(f, 6)}>How many <Tex tex="n" size={58} /> have exactly 2 ways?</Text>
      <QCard fadeIn={false} width={1080} size={38} top={250} />
      <ChoiceRow y={680} start={() => 0} size={46} />
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ----- solution 1: trade -----
const Trade: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 250;
  const R2 = 430;
  const tA = at(scene, 3, 0.05);
  const tB = at(scene, 4, 0.05);
  const fwd = ease(f, tA, 50);
  const back = ease(f, tB, 50);
  const p = fwd * (1 - back);
  const six = p > 0.5;
  const row2 = 1 - ease(f, tA - 2, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', ...fadeUp(f, 4) }}>
        <Tex tex="n = 72" size={96} />
      </div>
      <Show a={at(scene, 1, 0.1)}>
        <TradeRow x={X0} y={R1} p={p} />
        <Eq x={50} y={R1 - 4} tex={six ? '(6,\\,6)' : '(13,\\,1)'} size={50} color={C.muted} />
        <Eq x={X0 + 14.4 * W5 + 24} y={R1 - 8} tex="=72" size={58} />
        <Eq x={X0} y={R1 + 78} tex={six ? '6\\cdot5 + 6\\cdot7 = 72' : '13\\cdot5 + 1\\cdot7 = 72'} size={46} />
      </Show>
      <div style={{ opacity: row2 }}>
        <Show a={at(scene, 1, 0.55)}>
          <TradeRow x={X0} y={R2} p={1} />
          <Eq x={50} y={R2 - 4} tex="(6,\,6)" size={50} color={C.muted} />
          <Eq x={X0 + 14.4 * W5 + 24} y={R2 - 8} tex="=72" size={58} />
          <Eq x={X0} y={R2 + 78} tex="6\cdot5 + 6\cdot7 = 72" size={46} />
        </Show>
      </div>
      {/* L14: equal-length brackets */}
      <Show a={at(scene, 2, 0.15)} b={tA - 4}>
        <Boxed x={X0 + 6 * W5} y={R1 - 8} w={7 * W5} h={TH + 16} color={C.green} r={14} />
        <Eq x={X0 + 6 * W5 + 20} y={R1 + 78} tex="7 \times 5 = 35" size={50} color={C.green} />
        <Boxed x={X0 + 6 * W5 + W7} y={R2 - 8} w={5 * W7} h={TH + 16} color={C.amber} r={14} />
        <Eq x={X0 + 6 * W5 + W7 + 20} y={R2 + 78} tex="5 \times 7 = 35" size={50} color={C.amber} />
      </Show>
      <Show a={at(scene, 3, 0.2)} b={tB - 4}>
        <Chip x={X0} y={R2 - 6} color={C.violet} size={46}>trade: x − 7, y + 5</Chip>
      </Show>
      <Show a={tB + 20} b={at(scene, 5, 0.0)}>
        <Chip x={X0} y={R2 - 6} color={C.amber} size={46}>trade back: x + 7, y − 5</Chip>
      </Show>
      <Show a={at(scene, 5, 0.1)}>
        <Boxed x={X0 - 10} y={R1 - 14} w={14.4 * W5 + 20} h={TH + 28} color={C.green} r={18} />
        <Chip x={X0} y={R2 - 6} color={C.green} size={46}>bottom solution: y ≤ 4</Chip>
      </Show>
    </>
  );
};

const BCOL = [C.primary, C.violet, C.blue, C.amber, '#e14ea0'];
const Bottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tbl = 1 - ease(f, at(scene, 3, 0) - 6, 10);
  const cx = (i: number) => 560 + i * 200;
  const rows: { y: number; label: string; vals: number[]; start: number; col: boolean }[] = [
    { y: 130, label: 'sevens y', vals: [0, 1, 2, 3, 4], start: at(scene, 0, 0.08), col: false },
    { y: 250, label: '7y', vals: [0, 7, 14, 21, 28], start: at(scene, 0, 0.5), col: false },
    { y: 370, label: '÷ 5 leaves', vals: [0, 2, 4, 1, 3], start: at(scene, 1, 0.15), col: true },
  ];
  const nodes = [
    { x: 80, tex: '(x_0,\\,y_0)', lab: 'bottom', s: at(scene, 3, 0.08) },
    { x: 560, tex: '(x_0 - 7,\\,y_0 + 5)', lab: 'one trade', s: at(scene, 3, 0.35) },
    { x: 1130, tex: '(x_0 - 14,\\,y_0 + 10)', lab: 'two trades', s: at(scene, 3, 0.6) },
  ];
  const z1 = at(scene, 4, 0.3);
  return (
    <>
      <div style={{ opacity: tbl }}>
        {rows.map((r, ri) => (
          <Show key={ri} a={r.start}>
            <div style={{ position: 'absolute', left: 60, top: r.y + 16, width: 460, textAlign: 'right', fontSize: 44, fontWeight: 800, color: C.muted }}>{r.label}</div>
            {r.vals.map((v, i) => (
              <div key={i} style={{ position: 'absolute', left: cx(i), top: r.y, width: 160, height: 90, borderRadius: 20, background: r.col ? BCOL[i] : C.card, color: r.col ? '#fff' : C.ink, border: r.col ? 'none' : `4px solid ${C.line}`, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
            ))}
          </Show>
        ))}
        <Show a={at(scene, 1, 0.65)} b={at(scene, 2, 0.1)}>
          <Chip x={cx(0)} y={490} color={C.green} size={46}>all different!</Chip>
        </Show>
        <Show a={at(scene, 2, 0.1)}>
          <Text x={80} y={500} w={1700} size={46} weight={800} style={{}}>
            5x adds multiples of 5, so the remainder never changes
          </Text>
        </Show>
        <Show a={at(scene, 2, 0.55)}>
          <Chip x={80} y={600} color={C.violet} size={48}>n’s remainder → the y of the bottom</Chip>
        </Show>
      </div>
      {/* chain */}
      {nodes.map((nd, i) => (
        <Show key={i} a={nd.s}>
          <div style={{ position: 'absolute', left: nd.x, top: 130, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${i === 2 ? C.line : C.violet}`, borderRadius: 20, padding: '8px 22px' }}>
            <Tex tex={nd.tex} size={50} />
          </div>
          <div style={{ position: 'absolute', left: nd.x, top: 222, fontSize: 38, fontWeight: 800, color: C.muted }}>{nd.lab}</div>
        </Show>
      ))}
      <Show a={at(scene, 3, 0.45)}>
        <Eq x={420} y={136} tex="\to" size={50} color={C.muted} />
      </Show>
      <Show a={at(scene, 3, 0.7)}>
        <Eq x={1060} y={136} tex="\to" size={50} color={C.muted} />
        <Eq x={1640} y={136} tex="\to\ \cdots" size={50} color={C.muted} />
      </Show>
      <Show a={at(scene, 4, 0.05)}>
        <Text x={80} y={300} w={1700} size={46} weight={800}>Each trade uses up 7 fives.</Text>
      </Show>
      <Show a={at(scene, 4, 0.5)}>
        <Chip x={80} y={375} color={C.green} size={46}>exactly 2 solutions = exactly 1 trade</Chip>
        <Boxed x={60} y={110} w={1040} h={164} color={C.green} />
      </Show>
      {/* number line of x0 */}
      <Show a={at(scene, 5, 0.1)}>
        {[
          { a: 0, b: 7, c: C.red, t: '0 trades' },
          { a: 7, b: 14, c: C.green, t: '1 trade' },
          { a: 14, b: 18, c: C.red, t: '2+ trades' },
        ].map((s, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 300 + s.a * 78, top: 570, width: (s.b - s.a) * 78 - 4, height: 40, borderRadius: 14, background: s.c, opacity: 0.88 }} />
            <div style={{ position: 'absolute', left: 300 + s.a * 78, top: 505, width: (s.b - s.a) * 78, textAlign: 'center', fontSize: 42, fontWeight: 900, color: s.c }}>{s.t}</div>
          </div>
        ))}
        {[0, 7, 14].map((v) => (
          <div key={v} style={{ position: 'absolute', left: 300 + v * 78 - 40, top: 614, width: 80, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.muted }}>{v}</div>
        ))}
        <div style={{ position: 'absolute', left: 80, top: 520, fontSize: 40, fontWeight: 800, color: C.muted, width: 200 }}>fives x₀</div>
      </Show>
      <Show a={at(scene, 6, 0.2)}>
        <Eq x={300 + 7 * 78 - 10} y={700} tex="7 \le x_0 \le 13" size={64} color={C.green} />
        <Boxed x={300 + 7 * 78 - 40} y={684} w={500} h={110} color={C.green} />
      </Show>
    </>
  );
};

// ----- grid -----
const GX = 400;
const GW = 135;
const GY = 236;
const GH = 100;
const val = (c: number, r: number) => 5 * (7 + c) + 7 * r;

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cellStart = (c: number, r: number) => {
    if (c === 0 && r === 0) return at(scene, 1, 0.05);
    if (c === 6 && r === 4) return at(scene, 1, 0.3);
    return at(scene, 1, 0.45 + 0.1 * r) + c * 2;
  };
  return (
    <>
      <Show a={at(scene, 0, 0.1)}>
        <div style={{ position: 'absolute', left: GX, top: 116, fontSize: 40, fontWeight: 900, color: FIVE }}>fives x₀ (7 to 13)</div>
        {Array.from({ length: 7 }, (_, c) => (
          <div key={c} style={{ position: 'absolute', left: GX + c * GW, top: 184, width: GW, textAlign: 'center', fontSize: 44, fontWeight: 900, color: FIVE }}>{7 + c}</div>
        ))}
      </Show>
      <Show a={at(scene, 0, 0.5)}>
        <div style={{ position: 'absolute', left: 40, top: 236, width: 220, textAlign: 'right', fontSize: 40, fontWeight: 900, color: SEVEN, lineHeight: 1.15 }}>sevens y₀<br />(0 to 4)</div>
        {Array.from({ length: 5 }, (_, r) => (
          <div key={r} style={{ position: 'absolute', left: GX - 80, top: GY + 20 + r * GH, width: 70, textAlign: 'center', fontSize: 44, fontWeight: 900, color: SEVEN }}>{r}</div>
        ))}
      </Show>
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => {
          const s = cellStart(c, r);
          const o = ease(f, s, 10);
          const hi = (c === 0 && r === 0) || (c === 6 && r === 4);
          const ringed = c === 6 && r === 1 && f >= at(scene, 1, 0.93);
          if (o <= 0) return null;
          return (
            <div key={`${c}-${r}`} style={{ position: 'absolute', left: GX + c * GW + 4, top: GY + r * GH + 4, width: GW - 8, height: GH - 8, borderRadius: 18, background: hi ? C.green : C.card, color: hi ? '#fff' : C.ink, border: ringed ? `6px solid ${C.amber}` : `3px solid ${C.line}`, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
              {val(c, r)}
            </div>
          );
        }),
      )}
      <Show a={at(scene, 1, 0.95)}>
        <Chip x={GX + 6 * GW - 280} y={GY + 5 * GH + 14} color={C.amber} size={40}>72 = (13, 1)</Chip>
      </Show>
      <Show a={at(scene, 2, 0.15)}>
        <Eq x={1400} y={220} tex="93 \le 100" size={58} />
        <Eq x={1400} y={300} tex="\checkmark" size={64} color={C.green} />
      </Show>
      <Show a={at(scene, 3, 0.1)}>
        <Text x={1400} y={375} w={480} size={40} weight={800} color={C.violet}>one bottom per n, so no repeats</Text>
      </Show>
      <Show a={at(scene, 4, 0.25)}>
        <Eq x={1400} y={500} tex="7 \times 5 = 35" size={60} color={C.green} />
      </Show>
      <Answer x={1640} y={735} value="E" start={at(scene, 4, 0.96)} chime={CHIME} />
    </>
  );
};

// ----- solution 2: windows -----
const NX = (n: number) => 140 + n * 16.4;
const AXY = 740;
const WY = (r: number) => 400 + r * 66;
const Windows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowShow = [at(scene, 4, 0.15), at(scene, 7, 0.1), at(scene, 8, 0.1), at(scene, 8, 0.25), at(scene, 8, 0.4)];
  const rangeShow: (number | undefined)[] = [at(scene, 4, 0.75), at(scene, 7, 0.4), undefined, undefined, at(scene, 9, 0.4)];
  const dotStart = [at(scene, 5, 0.1), at(scene, 7, 0.45), at(scene, 8, 0.2), at(scene, 8, 0.35), at(scene, 8, 0.5)];
  return (
    <>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.1), 12)}>
          <line x1={NX(0)} y1={AXY} x2={NX(100)} y2={AXY} stroke={C.muted} strokeWidth={5} />
          {Array.from({ length: 21 }, (_, i) => i * 5).map((n) => (
            <line key={n} x1={NX(n)} y1={AXY - (n % 10 === 0 ? 14 : 7)} x2={NX(n)} y2={AXY + (n % 10 === 0 ? 14 : 7)} stroke={C.muted} strokeWidth={n % 10 === 0 ? 5 : 3} />
          ))}
          {Array.from({ length: 11 }, (_, i) => i * 10).map((n) => (
            <text key={n} x={NX(n)} y={AXY + 62} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle">{n}</text>
          ))}
        </g>
        {/* tick lines for y = 5 and y = 10 */}
        {[{ n: 35, s: at(scene, 3, 0.25), out: at(scene, 6, 0) }, { n: 70, s: at(scene, 4, 0.05), out: at(scene, 6, 0) }].map((t) => (
          <line key={t.n} x1={NX(t.n)} y1={AXY} x2={NX(t.n)} y2={375} stroke={C.violet} strokeWidth={6} strokeDasharray="10 8" opacity={ease(f, t.s, 10) * (1 - ease(f, t.out, 10))} />
        ))}
        {/* windows */}
        {[0, 1, 2, 3, 4].map((r) => {
          const s = 35 + 7 * r;
          const o = ease(f, rowShow[r], 12);
          const hiLast = r === 4 ? ease(f, at(scene, 9, 0.1), 10) : 0;
          return (
            <g key={r} opacity={o}>
              <rect x={NX(s)} y={WY(r)} width={NX(s + 34) - NX(s)} height={50} rx={14} fill={r === 4 && hiLast > 0 ? C.green : C.primary} opacity={0.35 + 0.25 * hiLast} stroke={C.green} strokeWidth={4} />
              {Array.from({ length: 7 }, (_, k) => (
                <circle key={k} cx={NX(s + 5 * k)} cy={WY(r) + 25} r={12} fill={C.ink} opacity={ease(f, dotStart[r] + k * 4, 8)} />
              ))}
            </g>
          );
        })}
        {/* the 100 marker */}
        <line x1={NX(100)} y1={AXY} x2={NX(100)} y2={WY(0) - 20} stroke={C.red} strokeWidth={6} strokeDasharray="12 8" opacity={ease(f, at(scene, 9, 0.05), 10)} />
        <text x={NX(100)} y={WY(0) - 30} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle" opacity={ease(f, at(scene, 9, 0.05), 10)}>100</text>
      </Stage>
      {/* top equations */}
      <Show a={at(scene, 0, 0.3)} b={at(scene, 5, 0)}>
        <Eq x={120} y={118} tex="n \text{ is a multiple of } 5" size={50} />
      </Show>
      <Show a={at(scene, 1, 0.25)} b={at(scene, 5, 0)}>
        <Eq x={120} y={190} tex="\Rightarrow\ 7y \text{ is a multiple of } 5,\ \ y = 0, 5, 10, \dots" size={50} />
      </Show>
      <Show a={at(scene, 2, 0.25)} b={at(scene, 5, 0)}>
        <Eq x={120} y={262} tex="7y \le n" size={50} />
        <Eq x={760} y={262} tex="x = (n - 7y) / 5" size={50} />
      </Show>
      {/* tick labels */}
      <Show a={at(scene, 3, 0.15)} b={at(scene, 6, 0)}>
        <Eq x={120} y={332} tex="y = 0:\ \text{always}" size={42} color={C.muted} />
      </Show>
      <Show a={at(scene, 3, 0.35)} b={at(scene, 6, 0)}>
        <Eq x={NX(35)} y={332} center tex="y = 5 \text{ needs } n \ge 35" size={42} color={C.violet} />
      </Show>
      <Show a={at(scene, 4, 0.1)} b={at(scene, 6, 0)}>
        <Eq x={NX(70)} y={332} center tex="y = 10 \text{ needs } n \ge 70" size={42} color={C.violet} />
      </Show>
      <Show a={at(scene, 4, 0.35)}>
        <div style={{ position: 'absolute', left: NX(70) + 20, top: WY(0) + 2, fontSize: 44, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>exactly 2</div>
      </Show>
      {/* row labels */}
      {[0, 1, 2, 3, 4].map((r) => (
        <Show key={r} a={rowShow[r] + 6}>
          <div style={{ position: 'absolute', left: 80, top: WY(r) + 3, width: NX(35 + 7 * r) - 120, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
            {f >= (rangeShow[r] ?? 1e9) ? `${35 + 7 * r}–${69 + 7 * r}  · ` : ''}{f >= at(scene, 8, 0.6) ? '35 long, 7 dots' : '7 dots'}
          </div>
        </Show>
      ))}
      {/* L36 remainder chip */}
      <Show a={at(scene, 6, 0.15)} b={at(scene, 8, 0.05)}>
        <Eq x={120} y={118} tex="n\text{ leaves } 0,\ 2,\ 4,\ 1,\ 3 \text{ when divided by } 5" size={48} />
        <Eq x={120} y={190} tex="y \text{ starts at } 0,\ 1,\ 2,\ 3,\ 4" size={48} color={C.violet} />
      </Show>
      <Show a={at(scene, 7, 0.1)} b={at(scene, 8, 0.05)}>
        <Eq x={120} y={262} tex="y = 6 \text{ needs } 42,\quad y = 11 \text{ needs } 77" size={46} color={C.violet} />
      </Show>
      <Show a={at(scene, 9, 0.35)}>
        <Eq x={NX(82)} y={WY(0) - 90} center tex="97 < 100\ \checkmark" size={46} color={C.green} />
      </Show>
      <Show a={at(scene, 10, 0.2)} b={at(scene, 11, 0.1)}>
        <Eq x={960} y={140} center tex="5 \times 7 = 35" size={80} color={C.green} />
      </Show>
      <Show a={at(scene, 10, 0.5)}>
        <Eq x={1230} y={152} tex="\checkmark" size={72} color={C.green} />
      </Show>
      <Show a={at(scene, 11, 0.2)}>
        <Chip x={960} y={150} center color={C.violet} size={46}>limit might cut a window? Use windows.</Chip>
      </Show>
    </>
  );
};

// ----- traps -----
const MiniGrid: React.FC<{ x: number; y: number; badCol?: number; badRow?: number }> = ({ x, y, badCol, badRow }) => (
  <>
    {Array.from({ length: 5 }, (_, r) =>
      Array.from({ length: 7 }, (_, c) => {
        const bad = c === badCol || r === badRow;
        return <div key={`${c}-${r}`} style={{ position: 'absolute', left: x + c * 40, top: y + r * 30, width: 36, height: 26, borderRadius: 6, background: bad ? C.red : C.line, opacity: bad ? 0.85 : 1 }} />;
      }),
    )}
  </>
);

const TrapCard: React.FC<{ x: number; y: number; start: number; tag: string; tex: string; note: string; texSize?: number; children?: React.ReactNode }> = ({ x, y, start, tag, tex, note, texSize = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 250, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 18, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>{tag}</div>
      <div style={{ position: 'absolute', left: 130, top: 16, whiteSpace: 'nowrap' }}><Tex tex={tex} size={texSize} /></div>
      <div style={{ position: 'absolute', left: 30, bottom: 12, fontSize: 38, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{note}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TrapCard x={80} y={120} start={at(scene, 0, 0.45)} tag="D" tex="x \ge 1,\ y \ge 1 \to 34" note="but 0 is allowed" />
      <TrapCard x={980} y={120} start={at(scene, 2, 0.35)} tag="C" tex="6 \times 5 = 30" note="grid stopped at 12 fives">
        <MiniGrid x={520} y={86} badCol={6} />
      </TrapCard>
      <TrapCard x={80} y={400} start={at(scene, 3, 0.3)} tag="B" tex="7 \times 4 = 28" note="dropped the 0-sevens row">
        <MiniGrid x={520} y={86} badRow={0} />
      </TrapCard>
      <TrapCard x={980} y={400} start={at(scene, 4, 0.3)} tag="A" tex="35 \div 7 = 5,\ \ 5 \times 5 = 25" note="every 7th, not every 5th" texSize={44} />
      <div style={{ position: 'absolute', left: 80, top: 680, width: 1740, height: 120, background: C.card, border: `6px solid ${C.green}`, borderRadius: 28, display: 'flex', alignItems: 'center', paddingLeft: 40, fontSize: 48, fontWeight: 900, color: C.green, ...fadeUp(f, at(scene, 1, 0.1)), opacity: ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 2, 0.2), 10)) }}>
        <Mark on={at(scene, 1, 0.3)}>nonnegative</Mark>&nbsp;means x = 0 or y = 0 is allowed
      </div>
    </>
  );
};

// ----- variant -----
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 150, width: 1560, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 52, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many <Tex tex="n" size={54} /> with <span style={{ whiteSpace: 'nowrap' }}><Tex tex="1 \le n \le" size={54} /> <Mark on={at(scene, 1, 0.3)}><Tex tex="25" size={54} /></Mark></span> does{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Mark on={at(scene, 0, 0.5)}><Tex tex="3x + 4y = n" size={54} /></Mark></span> have exactly <Tex tex="2" size={54} /> solutions in nonnegative integers (whole numbers, zero allowed)?
    </div>
  );
};

const VGX = 380;
const VGW = 170;
const VGY = 400;
const VGH = 90;
const VROWS = [[12, 15, 18, 21], [16, 19, 22, 25], [20, 23, 26, 29]];
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cellStart = (c: number, r: number) => (r < 2 ? at(scene, 2 + r, 0.3 + c * 0.17) : at(scene, 4, 0.1 + c * 0.14));
  const bad = (r: number, c: number) => VROWS[r][c] > 25;
  const strike = (r: number, c: number) => (bad(r, c) ? ease(f, at(scene, 4, 0.5 + 0.12 * (c - 2)), 12) : 0);
  const counts = [4, 4, 2];
  return (
    <>
      <Show a={at(scene, 0, 0.15)}>
        <Eq x={960} center y={118} tex="4 \times 3 = 3 \times 4 = 12" size={72} color={C.violet} />
      </Show>
      <Show a={at(scene, 1, 0.1)}>
        <div style={{ position: 'absolute', left: VGX, top: 262, fontSize: 40, fontWeight: 900, color: FIVE, whiteSpace: 'nowrap' }}>threes x₀ (4 to 7)</div>
        {[0, 1, 2, 3].map((c) => (
          <div key={c} style={{ position: 'absolute', left: VGX + c * VGW, top: 322, width: VGW, textAlign: 'center', fontSize: 44, fontWeight: 900, color: FIVE }}>{4 + c}</div>
        ))}
      </Show>
      <Show a={at(scene, 1, 0.45)}>
        <div style={{ position: 'absolute', left: 40, top: 395, width: 230, textAlign: 'right', fontSize: 40, fontWeight: 900, color: SEVEN, lineHeight: 1.15 }}>fours y₀<br />(0 to 2)</div>
        {[0, 1, 2].map((r) => (
          <div key={r} style={{ position: 'absolute', left: VGX - 80, top: VGY + 20 + r * VGH, width: 70, textAlign: 'center', fontSize: 44, fontWeight: 900, color: SEVEN }}>{r}</div>
        ))}
      </Show>
      {VROWS.map((row, r) =>
        row.map((v, c) => {
          const o = ease(f, cellStart(c, r), 10);
          const s = strike(r, c);
          if (o <= 0) return null;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: VGX + c * VGW + 4, top: VGY + r * VGH + 4, width: VGW - 8, height: VGH - 8, borderRadius: 18, background: s > 0.5 ? 'rgba(239,67,67,0.14)' : C.card, border: `4px solid ${s > 0.5 ? C.red : C.line}`, color: s > 0.5 ? C.red : C.ink, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, textDecoration: s > 0.5 ? 'line-through' : 'none' }}>
              {v}
            </div>
          );
        }),
      )}
      <Show a={at(scene, 4, 0.8)}>
        <Chip x={VGX + 2 * VGW + 10} y={VGY + 3 * VGH + 14} color={C.red} size={40}>more than 25</Chip>
      </Show>
      {counts.map((n, r) => (
        <Show key={r} a={r < 2 ? at(scene, 2 + r, 0.9) : at(scene, 4, 0.45)}>
          <div style={{ position: 'absolute', left: VGX + 4 * VGW + 20, top: VGY + r * VGH + 8, fontSize: 52, fontWeight: 900, color: C.green }}>{n}</div>
        </Show>
      ))}
      <Show a={at(scene, 5, 0.25)}>
        <Eq x={1260} y={400} tex="4 + 4 + 2 = 10" size={64} color={C.green} />
      </Show>
      <Answer x={1520} y={650} value="10" start={at(scene, 5, 0.96)} chime={CHIME} />
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={125} w={1000} size={56} weight={900} style={fadeUp(f, 6)}>Try the variant!</Text>
      <div style={{ position: 'absolute', left: 80, top: 260, width: 1080, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        For how many <Tex tex="n" size={46} /> with <Tex tex="1 \le n \le 25" size={46} /> does <Tex tex="3x + 4y = n" size={46} /> have exactly <Tex tex="2" size={46} /> solutions in whole numbers, zero allowed?
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = [
    { n: 1, t: 'Find a trade that keeps the total', c: C.violet },
    { n: 2, t: 'Count bottoms with room for 1 trade', c: C.green },
    { n: 3, t: 'Check the limit', c: C.amber },
  ];
  return (
    <>
      <Show a={at(scene, 0, 0.1)}>
        <Eq x={960} center y={125} tex="7 \times 5 = 5 \times 7" size={80} color={C.violet} />
        {Array.from({ length: 7 }, (_, i) => <Tile key={i} x={560 + i * 80} y={290} k={5} w={80} h={60} />)}
        {Array.from({ length: 5 }, (_, i) => <Tile key={i} x={560 + i * 112} y={370} k={7} w={112} h={60} />)}
      </Show>
      {steps.map((s, i) => (
        <Show key={i} a={at(scene, 1, 0.1 + 0.28 * i)}>
          <div style={{ position: 'absolute', left: 80 + i * 600, top: 520, width: 560, height: 220, background: C.card, border: `6px solid ${s.c}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 24, top: 20, width: 64, height: 64, borderRadius: '50%', background: s.c, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</div>
            <div style={{ position: 'absolute', left: 30, top: 100, width: 500, fontSize: 40, fontWeight: 800, lineHeight: 1.2 }}>{s.t}</div>
          </div>
        </Show>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-trade': Trade,
  'sol1-bottom': Bottom,
  'sol1-grid': GridScene,
  sol2: Windows,
  traps: Traps,
  variant: VariantQ,
  try2: PauseV,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the equation + two equal-length coin bars for 72. No 35, no choices.
export const Thumb: React.FC = () => {
  const w5 = 38;
  const w7 = w5 * 1.4;
  const h = 58;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span style={{ color: C.red }}>Twice?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center' }}>
          <Tex tex="5x + 7y = n" size={92} />
        </div>
        <div style={{ position: 'absolute', left: 8, top: 250 }}>
          <div style={{ position: 'absolute', left: 0, top: 0 }}>
            {Array.from({ length: 13 }, (_, i) => <Tile key={i} x={i * w5} y={0} k={5} w={w5} h={h} size={30} />)}
            <Tile x={13 * w5} y={0} k={7} w={w7} h={h} size={30} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 90 }}>
            {Array.from({ length: 6 }, (_, i) => <Tile key={i} x={i * w5} y={0} k={5} w={w5} h={h} size={30} />)}
            {Array.from({ length: 6 }, (_, i) => <Tile key={i} x={6 * w5 + i * w7} y={0} k={7} w={w7} h={h} size={30} />)}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center' }}>
          <Tex tex="72 = \text{two ways}" size={58} color={C.muted} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
