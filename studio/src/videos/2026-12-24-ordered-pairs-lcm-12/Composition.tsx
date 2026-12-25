import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ordered-pairs-lcm-12';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const GREEN_SOFT = 'rgba(12, 194, 129, 0.30)';
const VIOLET_SOFT = 'rgba(123, 97, 255, 0.26)';
const RED_SOFT = 'rgba(239, 67, 67, 0.14)';

// ---------- small helpers ----------

/** A maths expression that fades up at `start`. */
const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; center?: number }> = ({ x, y, tex, size = 64, color = C.ink, start, center }) => {
  const f = useCurrentFrame();
  const style: React.CSSProperties = center
    ? { position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }
    : { position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) };
  return (
    <div style={style}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const PromptText: React.FC<{ n: string; m1: number; m2: number }> = ({ n, m1, m2 }) => (
  <>
    How many <Mark on={m1}>ordered pairs (a, b)</Mark> of positive whole numbers have <Mark on={m2}>least common multiple {n}</Mark>?
  </>
);

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; n: string; m1: number; m2: number; start: number }> = ({ x, y, w, size, n, m1, m2, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '32px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <PromptText n={n} m1={m1} m2={m2} />
    </div>
  );
};

// ---------- exponent grid (axes are EXPONENTS, not divisor values) ----------

type CellKind = 'plain' | 'col' | 'row' | 'corner' | 'good' | 'miss';
const KC: Record<CellKind, { bg: string; bd: string }> = {
  plain: { bg: C.card, bd: C.line },
  col: { bg: GREEN_SOFT, bd: C.primary },
  row: { bg: VIOLET_SOFT, bd: C.violet },
  corner: { bg: `linear-gradient(135deg, rgba(12,194,129,0.55) 50%, rgba(123,97,255,0.5) 50%)`, bd: C.ink },
  good: { bg: GREEN_SOFT, bd: C.primary },
  miss: { bg: RED_SOFT, bd: C.red },
};

const ExpGrid: React.FC<{
  x: number;
  y: number;
  n: number;
  S: number;
  kind?: (c: number, r: number) => CellKind;
  pulse?: [number, number] | null;
  labels?: boolean;
  what?: string; // "twos" / "threes"
  colsOp?: number;
  rowsOp?: number;
  start?: number;
  op?: number;
  block?: { k: number; p: number } | null;
}> = ({ x, y, n, S, kind = () => 'plain', pulse = null, labels = true, what = 'twos', colsOp = 1, rowsOp = 1, start = 0, op = 1, block = null }) => {
  const f = useCurrentFrame();
  const g = ease(f, start, 12);
  return (
    <div style={{ opacity: op * g }}>
      {labels && (
        <>
          <div style={{ position: 'absolute', left: x - 100, width: n * S + 200, top: y - 150, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet, opacity: colsOp }}>
            {what} in a →
          </div>
          {range(n).map((c) => (
            <div key={c} style={{ position: 'absolute', left: x + c * S, width: S, top: y - 74, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: colsOp }}>
              {c}
            </div>
          ))}
          <div style={{ position: 'absolute', left: x - 125 - 200, width: 400, top: y + (n * S) / 2 - 30, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.blue, transform: 'rotate(90deg)', opacity: rowsOp }}>
            {what} in b →
          </div>
          {range(n).map((r) => (
            <div key={r} style={{ position: 'absolute', left: x - 64, width: 50, top: y + r * S + S / 2 - 33, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: rowsOp }}>
              {r}
            </div>
          ))}
        </>
      )}
      {range(n).flatMap((r) =>
        range(n).map((c) => {
          const k = kind(c, r);
          const isPulse = pulse && pulse[0] === c && pulse[1] === r;
          const sc = isPulse ? 1 + 0.09 * Math.sin(f / 3.2) : 1;
          return (
            <div
              key={`${c}-${r}`}
              style={{
                position: 'absolute',
                left: x + c * S + 4,
                top: y + r * S + 4,
                width: S - 8,
                height: S - 8,
                borderRadius: Math.min(16, S / 6),
                background: KC[k].bg,
                border: `${k === 'corner' ? 6 : 3}px solid ${KC[k].bd}`,
                transform: `scale(${sc})`,
                zIndex: isPulse ? 2 : 1,
                opacity: ease(f, start + (r + c) * 1.5, 10),
              }}
            />
          );
        }),
      )}
      {block && (
        <div style={{ position: 'absolute', left: x + 2, top: y + 2, width: block.k * S - 4, height: block.k * S - 4, border: `8px dashed ${C.red}`, borderRadius: 14, opacity: block.p, zIndex: 3 }} />
      )}
    </div>
  );
};

// ---------- divisor table (values) ----------

const TX = 480;
const TY = 410;
const TW = 200;
const TH = 110;
const cellX = (c: number) => TX + c * TW;
const cellY = (r: number) => TY + r * TH;
const VAL = (c: number, r: number) => 2 ** c * 3 ** r;

type Hl = { bg?: string; bd?: string; w?: number; s?: number };

const DivTable: React.FC<{
  hdr?: [number, number];
  appear?: (c: number, r: number) => number;
  hl?: (c: number, r: number) => Hl;
  badges?: Record<number, { v: string; p: number }>;
  op?: number;
}> = ({ hdr = [1, 1], appear = () => 1, hl = (): Hl => ({}), badges = {}, op = 1 }) => (
  <div style={{ opacity: op }}>
    <div style={{ position: 'absolute', left: TX, width: 3 * TW, top: TY - 125, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.violet, opacity: hdr[0] }}>powers of 2 →</div>
    {range(3).map((c) => (
      <div key={c} style={{ position: 'absolute', left: cellX(c), width: TW, top: TY - 66, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: hdr[0] }}>
        {2 ** c}
      </div>
    ))}
    <div style={{ position: 'absolute', left: 40, width: 330, top: TY + TH - 30, fontSize: 48, fontWeight: 900, color: C.blue, opacity: hdr[1] }}>powers of 3 ↓</div>
    {range(2).map((r) => (
      <div key={r} style={{ position: 'absolute', left: TX - 170, width: 150, top: cellY(r) + 20, textAlign: 'right', fontSize: 52, fontWeight: 900, opacity: hdr[1] }}>
        ×{3 ** r}
      </div>
    ))}
    {range(2).flatMap((r) =>
      range(3).map((c) => {
        const h = hl(c, r);
        const a = appear(c, r);
        const b = badges[r * 3 + c];
        return (
          <div
            key={`${c}-${r}`}
            style={{
              position: 'absolute',
              left: cellX(c) + 4,
              top: cellY(r) + 4,
              width: TW - 8,
              height: TH - 8,
              borderRadius: 18,
              background: h.bg ?? C.card,
              border: `${h.w ?? 3}px solid ${h.bd ?? C.line}`,
              transform: `scale(${(h.s ?? 1) * (0.7 + 0.3 * a)})`,
              opacity: a,
              display: 'flex',
              alignItems: 'center',
              paddingLeft: 14,
              fontSize: 52,
              fontWeight: 900,
              zIndex: h.w && h.w > 3 ? 2 : 1,
            }}
          >
            {VAL(c, r)}
            {b && b.p > 0 && (
              <div style={{ position: 'absolute', right: 8, top: '50%', marginTop: -33, width: 66, height: 66, borderRadius: '50%', background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${b.p})` }}>
                {b.v}
              </div>
            )}
          </div>
        );
      }),
    )}
  </div>
);

const Arrow: React.FC<{ from: [number, number]; to: [number, number]; p: number; color?: string }> = ({ from, to, p, color = C.ink }) => {
  if (p <= 0) return null;
  const x2 = from[0] + (to[0] - from[0]) * p;
  const y2 = from[1] + (to[1] - from[1]) * p;
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const h = 30;
  return (
    <g stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={from[0]} y1={from[1]} x2={x2} y2={y2} />
      <path d={`M ${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L ${x2} ${y2} L ${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)}`} />
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 0, 'count');
  const t4 = wf(scene, 0, 'then by');
  const join = wf(scene, 0, 'twelve');
  const hi = ease(f, join, 12);
  const chip = (v: number, x: number, row: number, t: number, col: string) => {
    const s = pop(f, t, 30);
    const is12 = v === 12;
    return s > 0 ? (
      <div key={`${x}-${v}`} style={{ position: 'absolute', left: x, top: 240 + row * 145, width: 220, height: 115, borderRadius: 30, background: is12 && hi > 0.5 ? col : C.card, color: is12 && hi > 0.5 ? '#fff' : C.ink, border: `6px solid ${col}`, boxShadow: is12 ? `0 0 ${50 * hi}px ${col}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: `scale(${s})` }}>{v}</div>
    ) : null;
  };
  return (
    <>
      <Text x={480} y={140} w={360} size={60} weight={900} color={C.violet} align="left" style={{ ...fadeUp(f, t3), textAlign: 'center' }}>by 3s</Text>
      <Text x={1080} y={140} w={360} size={60} weight={900} color={C.primary} align="left" style={{ ...fadeUp(f, t4), textAlign: 'center' }}>by 4s</Text>
      {[3, 6, 9, 12].map((v, i) => chip(v, 550, i, t3 + 6 + i * 9, C.violet))}
      {[4, 8, 12].map((v, i) => chip(v, 1150, i + 1, t4 + 6 + i * 10, C.primary))}
      <div style={{ position: 'absolute', left: 770, top: 240 + 3 * 145 + 50, width: 380 * hi, height: 14, borderRadius: 7, background: C.ink }} />
    </>
  );
};

export const CHOICES = ['6', '9', '12', '15', '18'];
const choiceTex = CHOICES.map((c) => <Tex key={c} tex={c} size={50} />);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = wf(scene, 3, 'five choices');
  const k = f > pulse && f < pulse + 30 ? 1 + 0.06 * Math.sin(((f - pulse) / 30) * Math.PI) : 1;
  return (
    <>
      <PromptCard x={210} y={190} w={1500} size={56} n="12" m1={wf(scene, 1, 'ordered pairs')} m2={wf(scene, 2, 'twelve')} start={4} />
      <div style={{ transform: `scale(${k})`, transformOrigin: '960px 640px', position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.45)', transformOrigin: '0 0' }}>
          <Choices x={338} y={400} start={(i) => 12 + i * 5} items={choiceTex} />
        </div>
      </div>
      <Text x={960} y={110} w={1200} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, 0)}>
        Today's question
      </Text>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wf(scene, 1, 'take three');
  const t12 = wf(scene, 1, 'twelve');
  const rowsOut = 1 - ease(f, scene.lines[2].from, 10);
  const hi = ease(f, t12, 12);
  const box = (v: number, slot: number, y: number, t: number) => {
    const a = ease(f, t, 10);
    const is12 = v === 12;
    return (
      <div key={`${y}-${v}`} style={{ position: 'absolute', left: 620 + slot * 160, top: y, width: 130, height: 84, borderRadius: 16, textAlign: 'center', lineHeight: '84px', fontSize: 50, fontWeight: 900, background: is12 ? `rgba(12,194,129,${0.12 + 0.55 * hi})` : C.card, border: `${is12 && hi > 0.5 ? 6 : 3}px solid ${is12 && hi > 0.5 ? C.primary : C.line}`, opacity: a * rowsOut, transform: `scale(${0.8 + 0.2 * a})` }}>
        {v}
      </div>
    );
  };
  const pairChip = (txt: string, x: number, t: number) => {
    const s = pop(f, t, 30);
    return s > 0 ? (
      <div style={{ position: 'absolute', left: x, top: 356, width: 380, textAlign: 'center', background: C.card, borderRadius: 28, padding: '22px 0', fontSize: 84, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.09)', transform: `scale(${s})` }}>
        {txt}
      </div>
    ) : null;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 130, textAlign: 'center', fontSize: 48, fontWeight: 600, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}>
        How many <Mark on={wf(scene, 2, 'ordered')}>ordered</Mark> pairs (a, b) have least common multiple 12?
      </div>
      <div style={{ position: 'absolute', left: 240, top: 220, background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 54, fontWeight: 700, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 0, 'least common')) }}>
        <Mark on={wf(scene, 0, 'smallest number')}>LCM</Mark> = the smallest number both go into
      </div>
      <div style={{ position: 'absolute', left: 40, top: 352, width: 460, fontSize: 48, fontWeight: 900, color: C.violet, opacity: ease(f, t4, 10) * rowsOut, textAlign: 'right' }}>multiples of 3</div>
      <div style={{ position: 'absolute', left: 40, top: 472, width: 460, fontSize: 48, fontWeight: 900, color: C.primary, opacity: ease(f, t4 + 10, 10) * rowsOut, textAlign: 'right' }}>multiples of 4</div>
      {[3, 6, 9, 12].map((v, i) => box(v, i, 340, v === 12 ? t12 : t4 + 8 + i * 8))}
      {[4, 8, 12].map((v, i) => box(v, i + 1, 460, v === 12 ? t12 : t4 + 24 + i * 10))}
      <div style={{ position: 'absolute', left: 1280, top: 415, fontSize: 48, fontWeight: 900, color: C.primary, opacity: hi * rowsOut }}>first shared!</div>
      <div style={{ opacity: rowsOut }}>
        <Check x={540} y={565} start={wf(scene, 1, 'that pair counts')}>
          <Tex tex={'\\operatorname{lcm}(3, 4) = 12'} size={56} />
        </Check>
      </div>
      {pairChip('(3, 4)', 400, wf(scene, 2, 'three four'))}
      {pairChip('(4, 3)', 1140, wf(scene, 2, 'four three'))}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 540, textAlign: 'center', ...fadeUp(f, wf(scene, 2, 'different')) }}>
        <Pill x={0} y={0} color={C.red} style={{ position: 'static', display: 'inline-block', fontSize: 58, padding: '10px 44px' }}>
          2 different pairs
        </Pill>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.1)', transformOrigin: '0 0' }}>
        <Choices x={548} y={602} start={() => 6} items={choiceTex} />
      </div>
    </>
  );
};

const makePause = (seconds: number, n: string, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={100} y={170} w={1000} size={54} n={n} m1={9999} m2={9999} start={4} />
      {withChoices && <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.3)', transformOrigin: '0 0' }}><Choices x={138} y={470} start={() => 6} items={choiceTex} /></div>}
      {!withChoices && (
        <div style={{ position: 'absolute', left: 100, top: 560, fontSize: 60, fontWeight: 900, color: C.violet, ...fadeUp(f, 10) }}>
          Same idea. New number!
        </div>
      )}
      <Countdown scene={scene} seconds={seconds} x={1500} y={490} tick={TICK} />
    </>
  );
};

const Node: React.FC<{ x: number; y: number; w?: number; color: string; fill?: boolean; start: number; children: React.ReactNode }> = ({ x, y, w = 110, color, fill, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w === 110 ? 110 : 150, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${color}`, background: fill ? color : C.card, color: fill ? '#fff' : C.ink, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>{children}</div>
  );
};

const Divisors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hdr: [number, number] = [ease(f, wf(scene, 2, 'powers of two'), 12), ease(f, wf(scene, 2, 'powers of three'), 12)];
  const appear = (c: number, r: number) => ease(f, wf(scene, 2, 'six factors') + (r * 3 + c) * 6, 10);
  return (
    <>
      <Text x={TX} y={125} w={1300} size={54} weight={800} style={fadeUp(f, wf(scene, 0, 'since'))}>
        a and b are factors of 12
      </Text>
      <Ex x={TX} y={198} tex={'12 = 4 \\times 3'} size={60} start={wf(scene, 1, 'four times three')} />
      <Ex x={TX + 360} y={198} tex={'= 2\\cdot2 \\times 3'} size={60} start={wf(scene, 1, 'two times two')} />
      <div style={{ opacity: 1 - ease(f, scene.lines[2].from - 6, 10) }}>
        <Stage>
          <Arrow from={[640, 520]} to={[800, 590]} p={ease(f, wf(scene, 0, 'go into'), 14)} />
          <Arrow from={[1280, 520]} to={[1120, 590]} p={ease(f, wf(scene, 0, 'go into'), 14)} />
        </Stage>
        <Node x={520} y={400} color={C.violet} start={wf(scene, 0, 'a')}>a</Node>
        <Node x={1290} y={400} color={C.blue} start={wf(scene, 0, 'b')}>b</Node>
        <Node x={810} y={540} w={300} color={C.ink} fill start={wf(scene, 0, 'twelve')}>12</Node>
      </div>
      <DivTable hdr={hdr} appear={appear} />
    </>
  );
};

const Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colOn = ease(f, wf(scene, 0, 'multiple of four'), 12);
  const rowOn = ease(f, wf(scene, 1, 'multiple of three'), 12);
  const t2 = wf(scene, 2, 'two');
  const t4 = wf(scene, 3, 'four');
  const t12 = wf(scene, 4, 'twelve');
  const sel: [number, number] | null = f >= t12 ? [2, 1] : f >= t4 ? [2, 0] : f >= t2 ? [1, 0] : null;
  const row3 = [wf(scene, 3, 'three six'), wf(scene, 3, 'six'), wf(scene, 3, 'twelve')];
  const allAt = wf(scene, 4, 'any of the six');
  const hl = (c: number, r: number): Hl => {
    const inCol = c === 2 && colOn > 0;
    const inRow = r === 1 && rowOn > 0;
    const gC = `rgba(12,194,129,${0.3 * colOn})`;
    const vC = `rgba(123,97,255,${0.26 * rowOn})`;
    const out: Hl = {};
    if (inCol && inRow) {
      out.bg = `linear-gradient(135deg, ${gC}, ${vC})`;
      out.bd = C.ink;
    } else if (inCol) {
      out.bg = gC;
      out.bd = C.primary;
    } else if (inRow) {
      out.bg = vC;
      out.bd = C.violet;
    }
    if (r === 1 && f >= row3[c] && f < t12) {
      out.bd = C.violet;
      out.w = 9;
    }
    if (f >= allAt + (r * 3 + c) * 2) {
      out.bd = C.primary;
      out.w = 8;
    }
    if (sel && sel[0] === c && sel[1] === r) {
      out.bd = C.ink;
      out.w = 10;
      out.s = 1.08;
    }
    if (c === 2 && r === 1 && f >= wf(scene, 2, 'only') && f < t4) {
      out.bd = C.primary;
      out.w = 9;
    }
    return out;
  };
  const badges: Record<number, { v: string; p: number }> = {
    1: { v: '1', p: pop(f, wf(scene, 2, 'works'), 30) },
    2: { v: '3', p: pop(f, wf(scene, 3, 'three partners'), 30) },
    5: { v: '6', p: pop(f, wf(scene, 4, 'six factors'), 30) },
  };
  // The partners of the chosen a, written out as they are spoken.
  const partners =
    f >= t12 ? (f >= allAt ? 'any of the 6' : '')
    : f >= t4 ? (f >= row3[2] ? '3, 6 or 12' : f >= row3[1] ? '3, 6' : f >= row3[0] ? '3' : '')
    : f >= wf(scene, 2, 'only') ? '12' : '';
  const noteOp = 1 - ease(f, scene.lines[1].from - 6, 8);
  const selAt = f >= t12 ? t12 : f >= t4 ? t4 : t2;
  return (
    <>
      <DivTable hl={hl} badges={badges} />
      <div style={{ opacity: noteOp }}>
        <Ex x={1210} y={260} tex={'\\operatorname{lcm}(2, 2) = 2'} size={64} start={wf(scene, 0, 'one from each')} />
        <Text x={1680} y={264} w={200} size={56} weight={900} color={C.red} style={fadeUp(f, wf(scene, 0, "won't do"))}>not 12</Text>
      </div>
      <Pill x={1210} y={420} color={C.primary} style={{ fontSize: 48, opacity: colOn }}>multiple of 4 (two 2s)</Pill>
      <Pill x={1210} y={520} color={C.violet} style={{ fontSize: 48, opacity: rowOn }}>multiple of 3 (one 3)</Pill>
      {sel && (
        <div style={{ position: 'absolute', left: 1210, top: 630, whiteSpace: 'nowrap', ...fadeUp(f, selAt, 8) }}>
          <Tex tex={`a = ${VAL(sel[0], sel[1])}`} size={64} />
          {partners && <span style={{ marginLeft: 44, fontSize: 54, fontWeight: 900, color: C.primary }}>b: {partners}</span>}
        </div>
      )}
      <Text x={1210} y={730} w={660} size={48} weight={700} color={C.muted} style={fadeUp(f, wf(scene, 2, 'works'))}>
        badge = partners for b
      </Text>
    </>
  );
};

const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'one');
  const t36 = wf(scene, 1, 'three');
  const b: Record<number, { v: string; p: number }> = { 1: { v: '1', p: 1 }, 2: { v: '3', p: 1 }, 5: { v: '6', p: 1 } };
  b[0] = { v: '1', p: pop(f, wf(scene, 0, 'one partner'), 30) };
  b[3] = { v: '2', p: pop(f, wf(scene, 1, 'two partners'), 30) };
  b[4] = { v: '2', p: pop(f, wf(scene, 1, 'two partners') + 6, 30) };
  const flashAt = wf(scene, 1, 'multiple of four');
  const hl = (c: number, r: number): Hl => {
    const out: Hl = {};
    const i = r * 3 + c;
    if (i === 0 && f >= t1 && f < t36) {
      out.bd = C.ink;
      out.w = 10;
      out.s = 1.08;
    }
    if (i === 5 && f >= wf(scene, 0, 'one partner') && f < t36) {
      // the one partner of 1
      out.bd = C.primary;
      out.w = 10;
      out.bg = GREEN_SOFT;
    }
    if ((i === 3 || i === 4) && f >= t36) {
      out.bd = C.violet;
      out.w = 9;
    }
    if (c === 2 && f >= flashAt && f < flashAt + 45) {
      out.bd = C.primary;
      out.w = 9;
      if (r === 0) out.bg = GREEN_SOFT;
    }
    return out;
  };
  return (
    <>
      <DivTable badges={b} hl={hl} />
      <Text x={1210} y={430} w={660} size={48} weight={700} color={C.muted} style={fadeUp(f, 0)}>
        badge = partners for b
      </Text>
    </>
  );
};

const FULL: Record<number, { v: string; p: number }> = {};
['1', '1', '3', '2', '2', '6'].forEach((v, i) => (FULL[i] = { v, p: 1 }));

const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = [wf(scene, 0, 'top row'), wf(scene, 1, 'bottom row')];
  const hl = (_c: number, r: number): Hl => (f >= on[r] ? { bd: C.primary, w: 6, bg: 'rgba(12,194,129,0.10)' } : {});
  const fade = 1 - ease(f, scene.lines[2].from + 6, 10);
  const end = lineEnd(scene, 3);
  return (
    <>
      <DivTable badges={FULL} hl={hl} />
      <div style={{ opacity: fade }}>
        <Ex x={1210} y={cellY(0) + 20} tex={'1{+}1{+}3'} size={64} start={wf(scene, 0, 'one plus one')} />
        <Ex x={1475} y={cellY(0) + 20} tex={'= 5'} size={64} start={wf(scene, 0, 'five')} />
        <Ex x={1210} y={cellY(1) + 20} tex={'2{+}2{+}6'} size={64} start={wf(scene, 1, 'two plus two')} />
        <Ex x={1475} y={cellY(1) + 20} tex={'= 10'} size={64} start={wf(scene, 1, 'ten')} />
      </div>
      <Ex x={1240} y={235} tex={'5 + 10'} size={72} start={wf(scene, 2, 'five plus ten')} />
      <Ex x={1530} y={235} tex={'= 15'} size={72} color={C.green} start={wf(scene, 3, 'fifteen')} />
      <Answer x={1600} y={600} value="D" start={end} chime={CHIME} />
      <Confetti x={1600} y={600} start={end} seed={5} />
    </>
  );
};

const Maxrule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = ease(f, wf(scene, 2, 'most of each'), 14);
  const G = (v: string) => (hi > 0.4 ? `\\textcolor{#0cc281}{\\mathbf{${v}}}` : v);
  return (
    <>
      <Text x={250} y={140} w={1400} size={56} weight={800} style={fadeUp(f, wf(scene, 0, 'twos'))}>
        Look at each prime on its own: 2 and 3
      </Text>
      <Ex x={300} y={270} tex={`4 = 2^{${G('2')}} \\cdot 3^{0}`} size={86} start={wf(scene, 1, 'four has')} />
      <Ex x={300} y={410} tex={`6 = 2^{1} \\cdot 3^{${G('1')}}`} size={86} start={wf(scene, 1, 'six has')} />
      <Ex x={300} y={580} tex={`\\text{lcm} = 2^{${G('2')}} \\cdot 3^{${G('1')}}`} size={86} start={wf(scene, 2, 'two twos')} />
      <Ex x={910} y={580} tex={'= 12'} size={86} start={wf(scene, 2, 'twelve')} />
      <Text x={300} y={730} w={1300} size={50} weight={800} color={C.primary} style={fadeUp(f, wf(scene, 2, 'one three'))}>
        two 2s from the 4, one 3 from the 6
      </Text>
    </>
  );
};

const G2X = 420;
const G2Y = 320;
const G2S = 120;
const good3 = (c: number, r: number): CellKind => (c === 2 || r === 2 ? 'good' : 'miss');
const good2 = (c: number, r: number): CellKind => (c === 0 && r === 0 ? 'miss' : 'good');
const lit3 = (c: number, r: number): CellKind => (c === 2 || r === 2 ? 'good' : 'plain');

const Grid2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCol = wf(scene, 3, 'last column');
  const tRow = wf(scene, 3, 'bottom row');
  const tCorner = wf(scene, 3, 'corner');
  const t5 = wf(scene, 3, 'five');
  const kind = (c: number, r: number): CellKind => {
    if (f >= t5) return good3(c, r);
    if (c === 2 && r === 2 && f >= tCorner) return 'corner';
    if (c === 2 && f >= tCol) return 'col';
    if (r === 2 && f >= tRow) return 'row';
    return 'plain';
  };
  const pulse: [number, number] | null = f >= tCorner && f < t5 ? [2, 2] : null;
  return (
    <>
      <ExpGrid x={G2X} y={G2Y} n={3} S={G2S} kind={kind} pulse={pulse} what="twos" start={wf(scene, 0, 'grid')} colsOp={ease(f, wf(scene, 0, 'across'), 12)} rowsOp={ease(f, wf(scene, 1, 'down'), 12)} block={{ k: 2, p: ease(f, t5, 12) }} />
      <Ex x={1010} y={270} tex={'3 \\times 3 = 9'} size={72} start={wf(scene, 1, 'nine')} />
      <Ex x={1010} y={400} tex={'\\text{bigger} = 2'} size={72} start={wf(scene, 2, 'two')} />
      <Text x={1010} y={515} w={850} size={50} weight={700} color={C.muted} style={fadeUp(f, wf(scene, 2, 'at least'))}>
        at least one has both 2s
      </Text>
      <Ex x={1010} y={620} tex={'3 + 3'} size={72} start={wf(scene, 3, 'three plus three')} />
      <Ex x={1201} y={620} tex={'{} - 1'} size={72} start={wf(scene, 3, 'in both')} />
      <Ex x={1378} y={620} tex={'= 5'} size={72} color={C.green} start={t5} />
    </>
  );
};

const Grid3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const miss = wf(scene, 1, 'zero and zero');
  const lit = wf(scene, 1, 'only one');
  const S = 140;
  return (
    <>
      <ExpGrid x={G2X} y={G2Y} n={2} S={S} kind={f >= lit ? good2 : () => 'plain'} what="threes" start={wf(scene, 0, 'threes')} colsOp={ease(f, wf(scene, 0, 'zero or one'), 12)} rowsOp={ease(f, wf(scene, 0, 'zero or one') + 8, 12)} />
      <div style={{ position: 'absolute', left: G2X, width: S, top: G2Y + 36, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.red, zIndex: 3, opacity: ease(f, miss, 10) }}>miss</div>
      <Ex x={1010} y={270} tex={'2 \\times 2 = 4'} size={72} start={wf(scene, 0, 'two by two')} />
      <Ex x={1010} y={450} tex={'4 - 1'} size={72} start={wf(scene, 1, 'four minus one')} />
      <Ex x={1220} y={450} tex={'= 3'} size={72} color={C.green} start={wf(scene, 1, 'is three')} />
    </>
  );
};

const Multiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <ExpGrid x={300} y={300} n={3} S={90} kind={good3} labels={false} start={wf(scene, 0, 'twos')} />
      <ExpGrid x={720} y={300} n={2} S={90} kind={good2} labels={false} start={wf(scene, 0, 'threes')} />
      <Text x={435} y={220} w={300} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'twos'))}>twos</Text>
      <Text x={810} y={220} w={300} size={52} weight={900} color={C.blue} align="center" style={fadeUp(f, wf(scene, 0, 'threes'))}>threes</Text>
      <Ex x={310} y={610} tex={'5 \\text{ ways}'} size={64} color={C.violet} start={wf(scene, 0, 'five shirts')} />
      <Ex x={690} y={610} tex={'3 \\text{ ways}'} size={64} color={C.blue} start={wf(scene, 0, 'three pairs')} />
      <Ex x={1150} y={370} tex={'5 \\times 3'} size={96} start={wf(scene, 1, 'five times three')} />
      <Ex x={1470} y={370} tex={'= 15'} size={96} color={C.green} start={wf(scene, 1, 'fifteen')} />
      <Sequence from={lineEnd(scene, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Text x={1130} y={550} w={720} size={52} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 2, 'number is big'))}>
        Big number? One small grid per prime. No huge table!
      </Text>
    </>
  );
};

// ---------- common traps ----------

const TrapCard: React.FC<{ start: number; end: number; letter: string; val: string; good?: boolean; children?: React.ReactNode }> = ({ start, end, letter, val, good, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  const col = good ? C.green : C.red;
  return (
    <div style={{ position: 'absolute', left: 260, top: 140, width: 1400, height: 650, background: C.card, border: `6px solid ${col}`, borderRadius: 36, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      {letter && (
        <div style={{ position: 'absolute', left: 36, top: 24, display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 84, height: 84, borderRadius: '50%', background: col, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
          <div style={{ fontSize: 96, fontWeight: 900, color: col }}>{val}</div>
        </div>
      )}
      {children}
    </div>
  );
};

const Rel: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, children, style }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>{children}</div>;
};

const Chip: React.FC<{ children: React.ReactNode; border?: string; size?: number; bg?: string }> = ({ children, border = C.line, size = 54, bg = C.bg }) => (
  <div style={{ display: 'inline-block', background: bg, border: `4px solid ${border}`, borderRadius: 20, padding: '8px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
);

/** Twos grid (3×3) and threes grid (2×2) of a trap card (card coordinates). `mark` sits on the twos corner. */
const Pair: React.FC<{ start: number; kind: (c: number, r: number) => CellKind; mark?: string; t?: number }> = ({ start, kind, mark = '', t = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <ExpGrid x={90} y={220} n={3} S={90} kind={kind} labels={false} start={start} />
      <ExpGrid x={500} y={265} n={2} S={90} kind={good2} labels={false} start={start} />
      <div style={{ position: 'absolute', left: 90, width: 270, top: 505, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, start, 10) }}>twos</div>
      <div style={{ position: 'absolute', left: 500, width: 180, top: 505, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, start, 10) }}>threes</div>
      {mark && <div style={{ position: 'absolute', left: 270, top: 400, width: 90, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: mark === '✗' ? 80 : 50, fontWeight: 900, color: C.red, zIndex: 4, transform: `scale(${pop(f, t, 30)})` }}>{mark}</div>}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = wf(scene, 0, 'choice a');
  const s = (i: number) => scene.lines[i].from;
  const count = wf(scene, 0, 'counted');
  const onlyA = wf(scene, 1, 'only a');
  const blink = f >= onlyA && Math.floor((f - onlyA) / 10) % 2 === 0;
  const cross = wf(scene, 2, 'left out');
  const twice = wf(scene, 3, 'twice');
  const corner = (c: number, r: number): CellKind => (c === 2 && r === 2 ? 'plain' : lit3(c, r));
  const onlyCol = (c: number, r: number): CellKind => (c === 2 ? 'col' : r === 2 && blink ? 'row' : 'plain');
  const hit = wf(scene, 4, 'count the corner');
  const cross4 = (c: number, r: number): CellKind => (c === 2 && r === 2 ? 'corner' : c === 2 ? 'col' : r === 2 ? 'row' : 'plain');
  return (
    <>
      <Text x={960} y={330} w={1500} size={86} weight={900} align="center" style={{ opacity: ease(f, 6, 12) * (1 - ease(f, sA - 4, 8)) }}>
        Each wrong answer is a <span style={{ color: C.red }}>trap</span>
      </Text>

      <TrapCard start={sA} end={s(1)} letter="A" val="6">
        {[1, 2, 3, 4, 6, 12].map((d, i) => (
          <div key={d} style={{ position: 'absolute', left: 90 + i * 210, top: 240, opacity: ease(f, count + i * 5, 8) }}>
            <Chip size={64}>{d}</Chip>
          </div>
        ))}
        <Rel x={90} y={440} start={wf(scene, 0, 'not pairs')} style={{ fontSize: 66, fontWeight: 900, color: C.red }}>
          6 factors, not 6 pairs
        </Rel>
      </TrapCard>

      <TrapCard start={s(1)} end={s(2)} letter="B" val="9">
        <Pair start={s(1) + 6} kind={onlyCol} />
        <Rel x={830} y={250} start={wf(scene, 1, 'three times three')}>
          <Tex tex={'3 \\times 3 = 9'} size={84} color={C.red} />
        </Rel>
        <Rel x={760} y={430} start={onlyA} style={{ fontSize: 54, fontWeight: 900, color: C.violet }}>
          b can bring them too!
        </Rel>
      </TrapCard>

      <TrapCard start={s(2)} end={s(3)} letter="C" val="12">
        <Pair start={s(2) + 6} kind={corner} mark="✗" t={cross} />
        <Rel x={830} y={300} start={wf(scene, 2, 'four times three')}>
          <Tex tex={'4 \\times 3 = 12'} size={84} color={C.red} />
        </Rel>
      </TrapCard>

      <TrapCard start={s(3)} end={s(4)} letter="E" val="18">
        <Pair start={s(3) + 6} kind={lit3} mark="×2" t={twice} />
        <Rel x={830} y={230} start={wf(scene, 3, 'six times')}>
          <Tex tex={'3 + 3 = 6'} size={72} color={C.red} />
        </Rel>
        <Rel x={830} y={370} start={wf(scene, 3, 'times three')}>
          <Tex tex={'6 \\times 3 = 18'} size={84} color={C.red} />
        </Rel>
      </TrapCard>

      <TrapCard start={s(4)} end={99999} letter="" val="" good>
        <ExpGrid x={180} y={160} n={3} S={110} kind={cross4} pulse={f >= hit && f < hit + 38 ? [2, 2] : null} labels={false} start={s(4) + 6} />
        <Rel x={640} y={230} start={hit} style={{ fontSize: 90, fontWeight: 900 }}>
          Corner:
        </Rel>
        <Rel x={640} y={350} start={wf(scene, 4, 'exactly once')} style={{ fontSize: 90, fontWeight: 900, color: C.green }}>
          exactly once
        </Rel>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={210} y={300} w={1500} size={60} n="30" m1={wf(scene, 0, 'ordered pairs')} m2={wf(scene, 0, 'thirty')} start={4} />
      <Text x={960} y={170} w={1200} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>
        Your turn!
      </Text>
    </>
  );
};

const VY = 360;
const VS = 120;

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const miss = wf(scene, 1, 'minus one miss');
  const t3 = wf(scene, 2, "that's three");
  const end = lineEnd(scene, 4);
  const grids = [
    { x: 250, name: 'twos', col: C.violet, start: wf(scene, 1, 'twos'), bad: miss, res: wf(scene, 1, "that's three") },
    { x: 840, name: 'threes', col: C.blue, start: wf(scene, 2, 'threes'), bad: t3, res: t3 },
    { x: 1430, name: 'fives', col: C.primary, start: wf(scene, 2, 'fives'), bad: t3, res: t3 },
  ];
  return (
    <>
      <Ex x={0} y={125} tex={'30 = 2 \\times 3 \\times 5'} size={72} start={wf(scene, 0, 'two times three')} center={1} />
      {grids.map((g) => (
        <div key={g.name}>
          <Text x={g.x + VS} y={VY - 90} w={300} size={56} weight={900} color={g.col} align="center" style={fadeUp(f, g.start)}>{g.name}</Text>
          <ExpGrid x={g.x} y={VY} n={2} S={VS} kind={f >= g.bad ? good2 : () => 'plain'} labels={false} start={g.start} />
          <div style={{ position: 'absolute', left: g.x, width: VS, top: VY + 26, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.red, zIndex: 3, opacity: ease(f, g.bad, 10) }}>✗</div>
          <Ex x={g.x} y={VY + 2 * VS + 18} tex={'4 - 1'} size={64} start={g.name === 'twos' ? wf(scene, 1, 'minus one') : g.res} />
          <Ex x={g.x + 185} y={VY + 2 * VS + 18} tex={'= 3'} size={64} color={C.green} start={g.res} />
        </div>
      ))}
      <Ex x={580} y={735} tex={'3 \\times 3 \\times 3'} size={96} start={wf(scene, 3, 'three times three')} />
      <Ex x={1090} y={720} tex={'= 27'} size={120} color={C.green} start={wf(scene, 4, 'twenty seven')} />
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1240} y={690} start={end} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const thumbs = 1 - ease(f, scene.lines[2].from, 10);
  const t0 = wf(scene, 0, 'each prime');
  return (
    <>
      <div style={{ opacity: thumbs }}>
        <Text x={960} y={130} w={1700} size={62} weight={900} align="center" style={fadeUp(f, t0)}>
          Each prime: the LCM keeps the <span style={{ color: C.primary }}>bigger</span> power
        </Text>
        <Ex x={0} y={270} tex={'\\text{bigger of } 2^{2} \\text{ and } 2^{1} = 2^{2}'} size={84} start={wf(scene, 0, 'bigger')} center={1} />
        <ExpGrid x={470} y={460} n={3} S={80} kind={good3} labels={false} start={wf(scene, 1, 'grid')} />
        <Ex x={560} y={720} tex={'5'} size={72} color={C.violet} start={wf(scene, 1, 'count')} />
        <Ex x={800} y={540} tex={'\\times'} size={90} start={wf(scene, 1, 'multiply')} />
        <ExpGrid x={940} y={500} n={2} S={80} kind={good2} labels={false} start={wf(scene, 1, 'each prime')} />
        <Ex x={1000} y={720} tex={'3'} size={72} color={C.blue} start={wf(scene, 1, 'count')} />
        <Ex x={1240} y={540} tex={'= 15'} size={96} color={C.green} start={wf(scene, 1, 'multiply')} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.25)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, '12', true),
  divisors: Divisors,
  partners: Partners,
  fill: Fill,
  total1: Total1,
  maxrule: Maxrule,
  grid2: Grid2,
  grid3: Grid3,
  multiply: Multiply,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, '30', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: 3 and 4 feed into 12, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['3 and 4.', 'Who', <span style={{ color: C.red }}>Else?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      {[{ x: 150, v: 3, c: C.violet }, { x: 510, v: 4, c: C.primary }].map((p) => (
        <g key={p.v}>
          <rect x={p.x - 90} y={20} width={180} height={160} rx={36} fill={C.card} stroke={p.c} strokeWidth={12} />
          <text x={p.x} y={106} fontSize={110} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{p.v}</text>
        </g>
      ))}
      <Arrow from={[170, 205]} to={[255, 295]} p={1} />
      <Arrow from={[490, 205]} to={[405, 295]} p={1} />
      <rect x={150} y={320} width={360} height={230} rx={56} fill={C.ink} />
      <text x={330} y={442} fontSize={160} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">12</text>
    </svg>
  </ThumbFrame>
);
