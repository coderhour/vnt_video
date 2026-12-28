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
import WORDS from './words.json';

export const SLUG = '2026-12-28-fours-sevens-two-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const FOUR = C.primary;
const SEVEN = C.violet;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Frame (scene-relative) of a spoken phrase in line i (words.json); throws if the phrase is not spoken there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const e01 = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

// ---------- generic helpers ----------
/** Fades its children in at `a` and (optionally) out at `b`. Children position themselves. */
const Show: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; x?: number; size?: number; color?: string; center?: boolean }> = ({ y, tex, x = 120, size = 56, color = C.ink, center = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Chip: React.FC<{ x: number; y: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, color = C.violet, size = 48, center = false, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '8px 28px', fontSize: size, fontWeight: 900, color, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    {children}
  </div>
);

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; color?: string; r?: number }> = ({ x, y, w, h, color = C.green, r = 20 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: r }} />
);

// ---------- tile bars: a "4" tile is 4u wide and a "7" tile 7u wide, so a bar's length is its total ----------
const W4 = 104;
const TH = 64;
const X0 = 310;
const BARW = 50 * (W4 / 4);

const Tile: React.FC<{ x: number; y: number; k: 4 | 7; w: number; h: number; op?: number; dy?: number; size?: number }> = ({ x, y, k, w, h, op = 1, dy = 0, size = 48 }) => (
  <div style={{ position: 'absolute', left: x + 2, top: y + dy, width: w - 4, height: h, borderRadius: 12, background: k === 4 ? FOUR : SEVEN, color: '#fff', fontWeight: 900, fontSize: size, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op }}>
    {k}
  </div>
);

/** 9 fours + 2 sevens (p = 0) trades into 2 fours + 6 sevens (p = 1); the bar length (50) never changes. */
const TradeRow: React.FC<{ x: number; y: number; p: number; w4?: number; h?: number; size?: number }> = ({ x, y, p, w4 = W4, h = TH, size = 48 }) => {
  const w7 = w4 * 1.75;
  const out = e01(p, 0, 0.45);
  const inn = e01(p, 0.45, 0.9);
  const mv = e01(p, 0.4, 1);
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => (
        <Tile key={`f${i}`} x={x + i * w4} y={y} k={4} w={w4} h={h} size={size} op={i < 2 ? 1 : 1 - out} dy={i < 2 ? 0 : -34 * out} />
      ))}
      {[0, 1].map((j) => (
        <Tile key={`o${j}`} x={x + (9 - 7 * mv) * w4 + j * w7} y={y} k={7} w={w7} h={h} size={size} />
      ))}
      {[2, 3, 4, 5].map((j) => (
        <Tile key={`s${j}`} x={x + 2 * w4 + j * w7} y={y} k={7} w={w7} h={h} size={size} op={inn} dy={34 * (1 - inn)} />
      ))}
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ m1?: number; width?: number; size?: number; fadeIn?: boolean; top?: number }> = ({ m1 = 1e9, width = 1560, size = 48, fadeIn = true, top = 120 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top, width, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(fadeIn ? fadeUp(f, 0) : {}) }}>
      How many positive integers <Tex tex="n \le 100" size={size + 2} /> can be written as{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex="4a + 7b" size={size + 2} /></span> with <Tex tex="a" size={size + 2} /> and <Tex tex="b" size={size + 2} /> <Mark on={m1}>nonnegative</Mark> integers in exactly <Tex tex="2" size={size + 2} /> ways?
    </div>
  );
};

const CHOICES = ['27', '28', '55', '64', '73'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number }> = ({ y, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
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
  const EQX = X0 + BARW + 24;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', ...fadeUp(f, 0, 8) }}>
        <Tex tex="4a + 7b = n" size={112} />
      </div>
      <div style={{ ...fadeUp(f, 0, 8) }}>
        <TradeRow x={X0} y={330} p={0} />
        <TradeRow x={X0} y={450} p={1} />
        <Eq x={EQX} y={322} tex="=50" size={58} />
        <Eq x={EQX} y={442} tex="=50" size={58} />
        <Eq x={50} y={326} tex="(9,\,2)" size={56} color={C.muted} />
        <Eq x={50} y={446} tex="(2,\,6)" size={56} color={C.muted} />
      </div>
      <Show a={at(scene, 0, 0.8)}>
        <Chip x={960} y={548} center color={C.green} size={48}>50 works in 2 ways</Chip>
      </Show>
      <Show a={at(scene, 1, 0.1)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.amber, transform: `scale(${pulse})` }}>?</div>
        <div style={{ position: 'absolute', left: 200, top: 780, width: 1520, textAlign: 'center', background: C.card, border: `6px solid ${C.line}`, borderRadius: 24, padding: '6px 0', fontSize: 56, fontWeight: 900, letterSpacing: 6 }}>1 2 3 4 5 6 7 … 100</div>
      </Show>
    </>
  );
};

const Question: SceneComponent = () => (
  <>
    <QCard fadeIn={false} />
    <ChoiceRow y={600} start={() => -20} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard fadeIn={false} m1={at(scene, 0, 0.5)} />
    <ChoiceRow y={650} start={() => 0} />
    <Show a={at(scene, 0, 0.1)}>
      <Eq x={80} y={425} tex="a = \text{number of 4s}" size={56} color={FOUR} />
      <Eq x={840} y={425} tex="b = \text{number of 7s}" size={56} color={SEVEN} />
    </Show>
    <Show a={at(scene, 0, 0.6)}>
      <Chip x={1560} y={413} color={C.amber} size={48}>0 allowed</Chip>
    </Show>
    <Show a={at(scene, 1, 0.1)}>
      <Eq x={80} y={525} tex="(a,\,b) = \text{one way}" size={56} />
    </Show>
    <Show a={at(scene, 1, 0.6)}>
      <Chip x={920} y={513} color={C.green} size={48}>goal: exactly 2</Chip>
    </Show>
  </>
);

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={125} w={1000} size={56} weight={900} style={fadeUp(f, 6)}>How many <Tex tex="n" size={58} /> have exactly 2 ways?</Text>
      <QCard fadeIn={false} width={1200} size={48} top={250} />
      <ChoiceRow y={730} start={() => 0} size={48} />
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ----- solution 1: trade -----
const Trade: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 250;
  const R2 = 430;
  const EQX = X0 + BARW + 24;
  const tA = at(scene, 3, 0.05);
  const tB = at(scene, 4, 0.05);
  const fwd = ease(f, tA, 50);
  const back = ease(f, tB, 50);
  const p = fwd * (1 - back);
  const two = p > 0.5;
  const row2 = 1 - ease(f, tA - 2, 8);
  const r1 = wf(scene, 1, 'nine fours');
  const r2 = wf(scene, 1, 'two fours');
  return (
    <>
      <Show a={0} b={wf(scene, 0, 'fifty') - 10}>
        <Eq x={960} center y={112} tex="4a + 7b = n" size={96} />
      </Show>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'fifty')) }}>
        <Tex tex="n = 50" size={96} />
      </div>
      <Show a={r1}>
        <TradeRow x={X0} y={R1} p={p} />
        <Eq x={50} y={R1 - 4} tex={two ? '(2,\\,6)' : '(9,\\,2)'} size={56} color={C.muted} />
        <Eq x={EQX} y={R1 - 8} tex="=50" size={58} />
        <Eq x={X0} y={R1 + 78} tex={two ? '2\\cdot4 + 6\\cdot7 = 50' : '9\\cdot4 + 2\\cdot7 = 50'} size={56} />
      </Show>
      <div style={{ opacity: row2 }}>
        <Show a={r2}>
          <TradeRow x={X0} y={R2} p={1} />
          <Eq x={50} y={R2 - 4} tex="(2,\,6)" size={56} color={C.muted} />
          <Eq x={EQX} y={R2 - 8} tex="=50" size={58} />
          <Eq x={X0} y={R2 + 78} tex="2\cdot4 + 6\cdot7 = 50" size={56} />
        </Show>
      </div>
      {/* L2: equal-length brackets */}
      <Show a={wf(scene, 2, 'seven fours')} b={tA - 4}>
        <Boxed x={X0 + 2 * W4} y={R1 - 8} w={7 * W4} h={TH + 16} color={C.green} r={14} />
      </Show>
      <Show a={wf(scene, 2, 'twenty eight')} b={tA - 4}>
        <Eq x={X0 + 2 * W4 + 7 * W4 - 270} y={R1 + 78} tex="7 \times 4 = 28" size={56} color={C.green} />
      </Show>
      <Show a={wf(scene, 2, 'four sevens')} b={tA - 4}>
        <Boxed x={X0 + 2 * W4 + 2 * W4 * 1.75} y={R2 - 8} w={4 * W4 * 1.75} h={TH + 16} color={C.amber} r={14} />
        <Eq x={X0 + 2 * W4 + 2 * W4 * 1.75 + 4 * W4 * 1.75 - 270} y={R2 + 78} tex="4 \times 7 = 28" size={56} color={C.amber} />
      </Show>
      <Show a={at(scene, 3, 0.2)} b={tB - 4}>
        <Chip x={X0} y={R2 - 6} color={C.violet} size={48}>trade: a − 7, b + 4</Chip>
      </Show>
      <Show a={tB + 20} b={at(scene, 5, 0.0)}>
        <Chip x={X0} y={R2 - 6} color={C.amber} size={48}>trade back: a + 7, b − 4</Chip>
      </Show>
      <Show a={wf(scene, 5, 'fewer than four')}>
        <Boxed x={X0 - 10} y={R1 - 14} w={BARW + 20} h={TH + 28} color={C.green} r={18} />
        <Chip x={X0} y={R2 - 6} color={C.green} size={48}>bottom way: b ≤ 3</Chip>
      </Show>
    </>
  );
};

const BCOL = [C.primary, C.violet, C.blue, C.amber];
const Bottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tbl = 1 - ease(f, at(scene, 3, 0) - 6, 10);
  const cx = (i: number) => 560 + i * 200;
  const s0 = wf(scene, 0, 'zero to three');
  const rows: { y: number; label: string; vals: number[]; starts: number[]; col: boolean }[] = [
    { y: 130, label: 'sevens b', vals: [0, 1, 2, 3], starts: [s0, s0, s0, s0], col: false },
    { y: 250, label: '7b', vals: [0, 7, 14, 21], starts: sq(scene, 0, 'zero seven fourteen twenty', 'make'), col: false },
    { y: 370, label: '÷ 4 leaves', vals: [0, 3, 2, 1], starts: sq(scene, 1, 'zero three two one', 'remainders'), col: true },
  ];
  const nodes = [
    { x: 80, tex: '(a_0,\\,b_0)', lab: 'bottom', s: at(scene, 3, 0.08) },
    { x: 500, tex: '(a_0 - 7,\\,b_0 + 4)', lab: 'one trade', s: at(scene, 3, 0.35) },
    { x: 1180, tex: '(a_0 - 14,\\,b_0 + 8)', lab: 'two trades', s: at(scene, 3, 0.6) },
  ];
  return (
    <>
      <div style={{ opacity: tbl }}>
        {rows.map((r, ri) => (
          <div key={ri}>
            <Show a={r.starts[0]}>
              <div style={{ position: 'absolute', left: 60, top: r.y + 16, width: 460, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted }}>{r.label}</div>
            </Show>
            {r.vals.map((v, i) => (
              <Show key={i} a={r.starts[i]}>
                <div style={{ position: 'absolute', left: cx(i), top: r.y, width: 160, height: 90, borderRadius: 20, background: r.col ? BCOL[i] : C.card, color: r.col ? '#fff' : C.ink, border: r.col ? 'none' : `4px solid ${C.line}`, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
              </Show>
            ))}
          </div>
        ))}
        <Show a={wf(scene, 1, 'all different')} b={at(scene, 2, 0.1)}>
          <Chip x={cx(0)} y={490} color={C.green} size={48}>all different!</Chip>
        </Show>
        <Show a={at(scene, 2, 0.1)}>
          <Text x={80} y={500} w={1700} size={48} weight={800} style={{}}>
            4a adds multiples of 4, so the remainder never changes
          </Text>
        </Show>
        <Show a={at(scene, 2, 0.55)}>
          <Chip x={80} y={600} color={C.violet} size={48}>n’s remainder → the b of the bottom</Chip>
        </Show>
      </div>
      {/* chain */}
      {nodes.map((nd, i) => (
        <Show key={i} a={nd.s}>
          <div style={{ position: 'absolute', left: nd.x, top: 148, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${i === 2 ? C.line : C.violet}`, borderRadius: 20, padding: '8px 22px' }}>
            <Tex tex={nd.tex} size={50} />
          </div>
          <div style={{ position: 'absolute', left: nd.x, top: 238, fontSize: 48, fontWeight: 800, color: C.muted }}>{nd.lab}</div>
        </Show>
      ))}
      <Show a={at(scene, 3, 0.45)}>
        <Eq x={350} y={154} tex="\to" size={56} color={C.muted} />
      </Show>
      <Show a={at(scene, 3, 0.7)}>
        <Eq x={1060} y={154} tex="\to" size={56} color={C.muted} />
        <Eq x={1690} y={154} tex="\to\cdots" size={56} color={C.muted} />
      </Show>
      <Show a={at(scene, 4, 0.05)}>
        <Text x={80} y={320} w={1700} size={48} weight={800}>Each trade uses up 7 fours.</Text>
      </Show>
      <Show a={at(scene, 4, 0.5)}>
        <Chip x={80} y={395} color={C.green} size={48}>exactly 2 ways = exactly 1 trade</Chip>
        <Boxed x={60} y={130} w={960} h={180} color={C.green} />
      </Show>
      {/* number line of a0 */}
      <Show a={at(scene, 5, 0.1)}>
        {[
          { a: 0, b: 7, c: C.red, t: '0 trades' },
          { a: 7, b: 14, c: C.green, t: '1 trade' },
          { a: 14, b: 18, c: C.red, t: '2+ trades' },
        ].map((s, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 300 + s.a * 78, top: 570, width: (s.b - s.a) * 78 - 4, height: 40, borderRadius: 14, background: s.c, opacity: 0.88 }} />
            <div style={{ position: 'absolute', left: 300 + s.a * 78, top: 505, width: (s.b - s.a) * 78, textAlign: 'center', fontSize: 48, fontWeight: 900, color: s.c }}>{s.t}</div>
          </div>
        ))}
        {[0, 7, 14].map((v) => (
          <div key={v} style={{ position: 'absolute', left: 300 + v * 78 - 40, top: 614, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{v}</div>
        ))}
        <div style={{ position: 'absolute', left: 80, top: 520, fontSize: 48, fontWeight: 800, color: C.muted, width: 200 }}>fours a₀</div>
      </Show>
      <Show a={wf(scene, 6, 'seven to thirteen')}>
        <Eq x={300 + 7 * 78 - 10} y={690} tex="7 \le a_0 \le 13" size={64} color={C.green} />
        <Boxed x={300 + 7 * 78 - 40} y={684} w={454} h={110} color={C.green} />
      </Show>
    </>
  );
};

// ----- grid -----
const GX = 400;
const GW = 135;
const GY = 236;
const GH = 100;
const val = (c: number, r: number) => 4 * (7 + c) + 7 * r;

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSmall = wf(scene, 1, 'twenty eight');
  const tBig = wf(scene, 1, 'seventy three');
  const cellStart = (c: number, r: number) => {
    if (c === 0 && r === 0) return tSmall;
    if (c === 6 && r === 3) return tBig;
    return at(scene, 2, 0.05 + 0.15 * r) + c * 2;
  };
  return (
    <>
      <Show a={at(scene, 0, 0.1)}>
        <div style={{ position: 'absolute', left: GX, top: 116, fontSize: 48, fontWeight: 900, color: FOUR }}>fours a₀ (7 to 13)</div>
        {Array.from({ length: 7 }, (_, c) => (
          <div key={c} style={{ position: 'absolute', left: GX + c * GW, top: 184, width: GW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: FOUR }}>{7 + c}</div>
        ))}
      </Show>
      <Show a={at(scene, 0, 0.5)}>
        <div style={{ position: 'absolute', left: 20, top: 236, width: 270, textAlign: 'right', fontSize: 48, fontWeight: 900, color: SEVEN, lineHeight: 1.15 }}>sevens b₀<br />(0 to 3)</div>
        {Array.from({ length: 4 }, (_, r) => (
          <div key={r} style={{ position: 'absolute', left: GX - 80, top: GY + 20 + r * GH, width: 70, textAlign: 'center', fontSize: 48, fontWeight: 900, color: SEVEN }}>{r}</div>
        ))}
      </Show>
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => {
          const s = cellStart(c, r);
          const o = ease(f, s, 10);
          const hi = (c === 0 && r === 0) || (c === 6 && r === 3);
          const ringed = c === 2 && r === 2 && f >= at(scene, 2, 0.55);
          if (o <= 0) return null;
          return (
            <div key={`${c}-${r}`} style={{ position: 'absolute', left: GX + c * GW + 4, top: GY + r * GH + 4, width: GW - 8, height: GH - 8, borderRadius: 18, background: hi ? C.green : C.card, color: hi ? '#fff' : C.ink, border: ringed ? `6px solid ${C.amber}` : `3px solid ${C.line}`, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
              {val(c, r)}
            </div>
          );
        }),
      )}
      <Show a={at(scene, 2, 0.6)}>
        <Chip x={GX + 2 * GW - 70} y={GY + 4 * GH + 14} color={C.amber} size={48}>50: (9, 2)</Chip>
      </Show>
      <Show a={tSmall + 10}>
        <Eq x={1400} y={236} tex="7\cdot4 + 0\cdot7" size={56} />
      </Show>
      <Show a={tBig}>
        <Eq x={1400} y={316} tex="13\cdot4 + 3\cdot7" size={56} />
      </Show>
      <Show a={wf(scene, 2, 'at most')}>
        <Eq x={1400} y={396} tex="73 \le 100\ \checkmark" size={56} color={C.green} />
      </Show>
      <Show a={at(scene, 3, 0.1)}>
        <Text x={1400} y={480} w={450} size={48} weight={800} color={C.violet}>one bottom per n, so no repeats</Text>
      </Show>
      <Show a={wf(scene, 4, 'twenty eight')}>
        <Eq x={1000} y={655} tex="7 \times 4 = 28" size={60} color={C.green} />
      </Show>
      <Answer x={1640} y={735} value="B" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

// ----- solution 2: windows -----
const NX = (n: number) => 140 + n * 16.4;
const AXY = 740;
const WY = (r: number) => 420 + r * 62;
const Windows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowShow = [wf(scene, 4, 'n from'), wf(scene, 7, 'thirty five'), wf(scene, 8, 'every window'), wf(scene, 8, 'long')];
  const rangeShow = [wf(scene, 4, 'fifty five'), wf(scene, 7, 'sixty two'), wf(scene, 8, 'twenty eight'), wf(scene, 9, 'seventy six')];
  const dotStart = [wf(scene, 5, 'every fourth'), wf(scene, 7, 'seven numbers'), wf(scene, 8, 'every window', 0, 4), wf(scene, 8, 'long', 0, 4)];
  const tLong = wf(scene, 8, 'twenty eight');
  const tick = [{ n: 28, s: wf(scene, 3, 'four sevens'), out: at(scene, 6, 0) }, { n: 56, s: wf(scene, 4, 'fifty six'), out: at(scene, 6, 0) }];
  return (
    <>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.1), 12)}>
          <line x1={NX(0)} y1={AXY} x2={NX(100)} y2={AXY} stroke={C.muted} strokeWidth={5} />
          {Array.from({ length: 21 }, (_, i) => i * 5).map((n) => (
            <line key={n} x1={NX(n)} y1={AXY - (n % 10 === 0 ? 14 : 7)} x2={NX(n)} y2={AXY + (n % 10 === 0 ? 14 : 7)} stroke={C.muted} strokeWidth={n % 10 === 0 ? 5 : 3} />
          ))}
          {Array.from({ length: 11 }, (_, i) => i * 10).map((n) => (
            <text key={n} x={NX(n)} y={AXY + 62} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle">{n}</text>
          ))}
        </g>
        {/* tick lines for b = 4 and b = 8 */}
        {tick.map((t) => (
          <line key={t.n} x1={NX(t.n)} y1={AXY} x2={NX(t.n)} y2={412} stroke={C.violet} strokeWidth={6} strokeDasharray="10 8" opacity={ease(f, t.s, 10) * (1 - ease(f, t.out, 10))} />
        ))}
        {/* windows */}
        {[0, 1, 2, 3].map((r) => {
          const s = 28 + 7 * r;
          const o = ease(f, rowShow[r], 12);
          const hiLast = r === 3 ? ease(f, wf(scene, 9, 'last window'), 10) : 0;
          return (
            <g key={r} opacity={o}>
              <rect x={NX(s)} y={WY(r)} width={NX(s + 27) - NX(s)} height={50} rx={14} fill={r === 3 && hiLast > 0 ? C.green : C.primary} opacity={0.35 + 0.25 * hiLast} stroke={C.green} strokeWidth={4} />
              {Array.from({ length: 7 }, (_, k) => (
                <circle key={k} cx={NX(s + 4 * k)} cy={WY(r) + 25} r={12} fill={C.ink} opacity={ease(f, dotStart[r] + k * 4, 8)} />
              ))}
            </g>
          );
        })}
        {/* the 100 marker */}
        <line x1={NX(100)} y1={AXY} x2={NX(100)} y2={WY(0) - 20} stroke={C.red} strokeWidth={6} strokeDasharray="12 8" opacity={ease(f, wf(scene, 9, 'last window'), 10)} />
        <text x={NX(100)} y={WY(0) - 30} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" opacity={ease(f, wf(scene, 9, 'last window'), 10)}>100</text>
      </Stage>
      {/* top equations */}
      <Show a={at(scene, 0, 0.3)} b={at(scene, 5, 0)}>
        <Eq x={120} y={118} tex="n \text{ is a multiple of } 4" size={56} />
      </Show>
      <Show a={at(scene, 1, 0.25)} b={at(scene, 5, 0)}>
        <Eq x={120} y={190} tex="\Rightarrow\ 7b \text{ is a multiple of } 4,\ \ b = 0, 4, 8, \dots" size={56} />
      </Show>
      <Show a={at(scene, 2, 0.25)} b={at(scene, 5, 0)}>
        <Eq x={120} y={262} tex="7b \le n" size={56} />
        <Eq x={760} y={262} tex="a = (n - 7b) / 4" size={56} />
      </Show>
      {/* tick labels */}
      <Show a={wf(scene, 3, 'zero sevens')} b={at(scene, 6, 0)}>
        <Eq x={120} y={332} tex="b = 0:\ \text{always}" size={56} color={C.muted} />
      </Show>
      <Show a={wf(scene, 3, 'twenty eight')} b={at(scene, 6, 0)}>
        <Eq x={NX(28) + 14} y={332} tex="b = 4:\ n \ge 28" size={56} color={C.violet} />
      </Show>
      <Show a={wf(scene, 4, 'fifty six')} b={at(scene, 6, 0)}>
        <Eq x={NX(56) + 14} y={332} tex="b = 8:\ n \ge 56" size={56} color={C.violet} />
      </Show>
      <Show a={wf(scene, 4, 'exactly two')}>
        <div style={{ position: 'absolute', left: NX(56) + 20, top: WY(0) + 2, fontSize: 48, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>exactly 2</div>
      </Show>
      {/* row labels */}
      {[0, 1, 2, 3].map((r) => (
        <Show key={r} a={rowShow[r] + 6}>
          <div style={{ position: 'absolute', left: 80, top: WY(r) + 3, width: NX(28 + 7 * r) - 120, textAlign: 'right', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>
            {[f >= rangeShow[r] ? `${28 + 7 * r}–${55 + 7 * r}` : '', f >= tLong ? '28 long' : ''].filter(Boolean).join(' · ')}
          </div>
        </Show>
      ))}
      <Show a={wf(scene, 5, 'seven numbers')} b={at(scene, 6, 0)}>
        <Eq x={120} y={190} tex="28 \div 4 = 7" size={56} color={C.green} />
      </Show>
      {/* L6 remainder chip */}
      <Show a={at(scene, 6, 0.15)} b={at(scene, 8, 0.05)}>
        <Eq x={120} y={118} tex="n\text{ leaves } 0,\ 3,\ 2,\ 1 \text{ when divided by } 4" size={56} />
        <Eq x={120} y={190} tex="b \text{ starts at } 0,\ 1,\ 2,\ 3" size={56} color={C.violet} />
      </Show>
      <Show a={wf(scene, 7, 'thirty five')} b={at(scene, 8, 0.05)}>
        <Eq x={120} y={262} tex="b = 5 \text{ needs } 35,\quad b = 9 \text{ needs } 63" size={56} color={C.violet} />
      </Show>
      <Show a={wf(scene, 9, 'fits')}>
        <Eq x={NX(80)} y={WY(0) - 100} center tex="76 < 100\ \checkmark" size={56} color={C.green} />
      </Show>
      <Show a={wf(scene, 10, 'twenty eight')} b={at(scene, 11, 0.1)}>
        <Eq x={960} y={140} center tex="4 \times 7 = 28" size={80} color={C.green} />
      </Show>
      <Show a={wf(scene, 10, 'again')}>
        <Eq x={1230} y={152} tex="\checkmark" size={72} color={C.green} />
      </Show>
      <Show a={wf(scene, 11, 'pick')}>
        <Chip x={960} y={150} center color={C.violet} size={48}>limit might cut a window? Use windows.</Chip>
      </Show>
    </>
  );
};

// ----- traps -----
/** The grid of boxes in miniature: 7 columns by 4 rows; one box struck out (bad) or ringed (ring). */
const MiniGrid: React.FC<{ x: number; y: number; bad?: [number, number]; ring?: [number, number] }> = ({ x, y, bad, ring }) => (
  <>
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 7 }, (_, c) => {
        const b = bad !== undefined && bad[0] === c && bad[1] === r;
        const g = ring !== undefined && ring[0] === c && ring[1] === r;
        return <div key={`${c}-${r}`} style={{ position: 'absolute', left: x + c * 40, top: y + r * 30, width: 36, height: 26, borderRadius: 6, background: b ? C.red : g ? C.amber : C.line, opacity: b ? 0.85 : 1 }} />;
      }),
    )}
  </>
);

const TrapCard: React.FC<{ x: number; y: number; start: number; texAt?: number; tag: string; tex: string; note: string; texSize?: number; children?: React.ReactNode }> = ({ x, y, start, texAt, tag, tex, note, texSize = 56, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 250, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 18, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900 }}>{tag}</div>
      <div style={{ opacity: ease(f, texAt ?? start, 10) }}>
        <div style={{ position: 'absolute', left: 150, top: 12, whiteSpace: 'nowrap' }}><Tex tex={tex} size={texSize} /></div>
        {children}
      </div>
      <div style={{ position: 'absolute', left: 30, bottom: 12, fontSize: 48, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={80} y={120} start={at(scene, 0, 0.05)} texAt={wf(scene, 1, 'twenty eight')} tag="A" tex="7 \times 4 - 1 = 27" note="exactly 1 way">
      <MiniGrid x={520} y={100} bad={[0, 0]} />
    </TrapCard>
    <TrapCard x={980} y={120} start={at(scene, 2, 0.1)} tag="C" tex="27 + 28 = 55" note="1 way or 2 ways" />
    <TrapCard x={80} y={400} start={at(scene, 3, 0.1)} tag="D" tex="28 + 36 = 64" note="at least 2 ways">
      <Show a={wf(scene, 3, 'three or four')}>
        <div style={{ position: 'absolute', left: 150, top: 96, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>36 have 3 or 4 ways</div>
      </Show>
    </TrapCard>
    <TrapCard x={980} y={400} start={at(scene, 4, 0.1)} texAt={wf(scene, 4, 'seventy three')} tag="E" tex="\text{biggest} = 73" note="how many ≠ how big">
      <MiniGrid x={520} y={100} ring={[6, 3]} />
    </TrapCard>
  </>
);

// ----- variant -----
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 150, width: 1690, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 52, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      How many positive integers <span style={{ whiteSpace: 'nowrap' }}><Tex tex="n \le" size={54} /> <Mark on={wf(scene, 0, 'thirty')}><Tex tex="30" size={54} /></Mark></span> can be written as{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Mark on={wf(scene, 0, 'three a')}><Tex tex="3a + 5b" size={54} /></Mark></span>, with <Tex tex="a" size={54} /> and <Tex tex="b" size={54} /> nonnegative integers, in exactly <Tex tex="2" size={54} /> ways?
    </div>
  );
};

const VGX = 380;
const VGW = 170;
const VGY = 400;
const VGH = 90;
const VROWS = [[15, 18, 21, 24, 27], [20, 23, 26, 29, 32], [25, 28, 31, 34, 37]];
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r0 = sq(scene, 2, 'fifteen eighteen twenty twenty twenty');
  const r1 = sq(scene, 3, 'twenty twenty twenty twenty thirty');
  const r2 = [...sq(scene, 4, 'twenty twenty'), ...[0, 1, 2].map((k) => wf(scene, 4, 'the rest') + 6 * k)];
  const starts = [r0, r1, r2];
  const bad = (r: number, c: number) => VROWS[r][c] > 30;
  const strike = (r: number, c: number) => (bad(r, c) ? ease(f, r === 1 ? wf(scene, 3, 'too big') : wf(scene, 4, 'too big'), 12) : 0);
  const counts = [5, 4, 2];
  const cs = sq(scene, 5, 'five four two');
  return (
    <>
      <Show a={wf(scene, 0, 'fifteen')}>
        <Eq x={960} center y={118} tex="5 \times 3 = 3 \times 5 = 15" size={72} color={C.violet} />
      </Show>
      <Show a={wf(scene, 1, 'zero to two')}>
        <div style={{ position: 'absolute', left: VGX, top: 262, fontSize: 48, fontWeight: 900, color: FOUR, whiteSpace: 'nowrap' }}>threes a₀ (5 to 9)</div>
        {[0, 1, 2, 3, 4].map((c) => (
          <div key={c} style={{ position: 'absolute', left: VGX + c * VGW, top: 322, width: VGW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: FOUR }}>{5 + c}</div>
        ))}
      </Show>
      <Show a={wf(scene, 1, 'zero to two')}>
        <div style={{ position: 'absolute', left: 40, top: 395, width: 230, textAlign: 'right', fontSize: 48, fontWeight: 900, color: SEVEN, lineHeight: 1.15 }}>fives b₀<br />(0 to 2)</div>
        {[0, 1, 2].map((r) => (
          <div key={r} style={{ position: 'absolute', left: VGX - 80, top: VGY + 20 + r * VGH, width: 70, textAlign: 'center', fontSize: 48, fontWeight: 900, color: SEVEN }}>{r}</div>
        ))}
      </Show>
      {VROWS.map((row, r) =>
        row.map((v, c) => {
          const o = ease(f, starts[r][c], 10);
          const s = strike(r, c);
          if (o <= 0) return null;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: VGX + c * VGW + 4, top: VGY + r * VGH + 4, width: VGW - 8, height: VGH - 8, borderRadius: 18, background: s > 0.5 ? 'rgba(239,67,67,0.14)' : C.card, border: `4px solid ${s > 0.5 ? C.red : C.line}`, color: s > 0.5 ? C.red : C.ink, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, textDecoration: s > 0.5 ? 'line-through' : 'none' }}>
              {v}
            </div>
          );
        }),
      )}
      <Show a={wf(scene, 4, 'too big')}>
        <Chip x={VGX + 2 * VGW + 10} y={VGY + 3 * VGH + 14} color={C.red} size={48}>more than 30</Chip>
      </Show>
      {counts.map((n, r) => (
        <Show key={r} a={cs[r]}>
          <div style={{ position: 'absolute', left: VGX + 5 * VGW + 20, top: VGY + r * VGH + 8, fontSize: 52, fontWeight: 900, color: C.green }}>{n}</div>
        </Show>
      ))}
      <Show a={cs[0]}>
        <Eq x={1400} y={400} tex="5 + 4 + 2" size={64} color={C.green} />
      </Show>
      <Show a={wf(scene, 5, 'eleven')}>
        <Eq x={1400} y={490} tex="= 11" size={64} color={C.green} />
      </Show>
      <Answer x={1720} y={690} value="11" start={lineEnd(scene, 5)} chime={CHIME} />
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={80} y={125} w={1000} size={56} weight={900} style={fadeUp(f, 6)}>Try the variant!</Text>
      <div style={{ position: 'absolute', left: 80, top: 260, width: 1200, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        How many positive integers <Tex tex="n \le 30" size={50} /> can be written as <Tex tex="3a + 5b" size={50} />, with <Tex tex="a" size={50} /> and <Tex tex="b" size={50} /> nonnegative integers, in exactly <Tex tex="2" size={50} /> ways?
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const steps = [
    { n: 1, t: 'Find a trade that keeps the total', c: C.violet },
    { n: 2, t: 'Count bottoms with room for 1 trade', c: C.green },
    { n: 3, t: 'Check the limit', c: C.amber },
  ];
  return (
    <>
      <Show a={at(scene, 0, 0.1)}>
        <Eq x={960} center y={125} tex="7 \times 4 = 4 \times 7" size={80} color={C.violet} />
        {Array.from({ length: 7 }, (_, i) => <Tile key={i} x={560 + i * 80} y={290} k={4} w={80} h={60} />)}
        {Array.from({ length: 4 }, (_, i) => <Tile key={i} x={560 + i * 140} y={370} k={7} w={140} h={60} />)}
      </Show>
      {steps.map((s, i) => (
        <Show key={i} a={at(scene, 1, 0.1 + 0.28 * i)}>
          <div style={{ position: 'absolute', left: 80 + i * 600, top: 500, width: 560, height: 270, background: C.card, border: `6px solid ${s.c}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 24, top: 20, width: 64, height: 64, borderRadius: '50%', background: s.c, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</div>
            <div style={{ position: 'absolute', left: 30, top: 96, width: 500, fontSize: 48, fontWeight: 800, lineHeight: 1.2 }}>{s.t}</div>
          </div>
        </Show>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation + two equal-length tile bars for 50. No 28, no choices.
export const Thumb: React.FC = () => {
  const w4 = 44;
  const w7 = w4 * 1.75;
  const h = 58;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Build 50', <span style={{ color: C.red }}>Again</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center' }}>
          <Tex tex="4a + 7b = n" size={92} />
        </div>
        <div style={{ position: 'absolute', left: 45, top: 250 }}>
          <div style={{ position: 'absolute', left: 0, top: 0 }}>
            {Array.from({ length: 9 }, (_, i) => <Tile key={i} x={i * w4} y={0} k={4} w={w4} h={h} size={30} />)}
            {[0, 1].map((j) => <Tile key={j} x={9 * w4 + j * w7} y={0} k={7} w={w7} h={h} size={30} />)}
          </div>
          <div style={{ position: 'absolute', left: 0, top: 90 }}>
            {Array.from({ length: 2 }, (_, i) => <Tile key={i} x={i * w4} y={0} k={4} w={w4} h={h} size={30} />)}
            {Array.from({ length: 6 }, (_, i) => <Tile key={i} x={2 * w4 + i * w7} y={0} k={7} w={w7} h={h} size={30} />)}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 410, textAlign: 'center' }}>
          <Tex tex="50:\ \text{two ways}" size={58} color={C.muted} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
