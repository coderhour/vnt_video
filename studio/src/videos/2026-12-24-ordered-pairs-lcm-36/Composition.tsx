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

export const SLUG = '2026-12-24-ordered-pairs-lcm-36';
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
    How many <Mark on={m1}>ordered pairs</Mark> of positive whole numbers <span style={{ whiteSpace: 'nowrap' }}>(a, b)</span> have <Mark on={m2}>least common multiple {n}</Mark>?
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

const TX = 470;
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
    <div style={{ position: 'absolute', left: 40, width: 330, top: TY + TH * 1.5 - 28, fontSize: 48, fontWeight: 900, color: C.blue, opacity: hdr[1] }}>powers of 3 ↓</div>
    {range(3).map((r) => (
      <div key={r} style={{ position: 'absolute', left: TX - 170, width: 150, top: cellY(r) + 20, textAlign: 'right', fontSize: 52, fontWeight: 900, opacity: hdr[1] }}>
        ×{3 ** r}
      </div>
    ))}
    {range(3).flatMap((r) =>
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

// ---------- number line: jumps of 4 (above) and of 9 (below) ----------

const Jumps: React.FC<{ x: number; y: number; w: number; p4: number; p9: number; h4: number; h9: number; sw: number }> = ({ x, y, w, p4, p9, h4, h9, sw }) => {
  const u = w / 36;
  const arcs = (step: number, p: number, h: number, dir: number, color: string) =>
    range(36 / step).map((i) => {
      const q = Math.max(0, Math.min(1, p * (36 / step) - i));
      if (q <= 0) return null;
      const a = x + i * step * u;
      const b = a + step * u;
      return (
        <g key={`${step}-${i}`}>
          <path d={`M ${a} ${y} Q ${(a + b) / 2} ${y + dir * 2 * h} ${b} ${y}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - q} />
          {q >= 1 && <circle cx={b} cy={y} r={sw * 1.3} fill={color} />}
        </g>
      );
    });
  return (
    <g>
      <line x1={x} y1={y} x2={x + w} y2={y} stroke={C.ink} strokeWidth={sw * 0.7} strokeLinecap="round" />
      {range(37).map((i) => (
        <line key={i} x1={x + i * u} x2={x + i * u} y1={y - sw} y2={y + sw} stroke={C.ink} strokeWidth={3} />
      ))}
      {arcs(4, p4, h4, -1, C.primary)}
      {arcs(9, p9, h9, 1, C.violet)}
      <circle cx={x} cy={y} r={sw * 1.5} fill={C.ink} />
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(1, (f - 8) / 70));
  const t36 = wf(scene, 0, 'thirty six');
  const land = pop(f, t36, 30);
  const beat = f > t36 + 10 ? 1 + 0.06 * Math.sin((f - t36 - 10) / 4) : 1;
  return (
    <>
      <Text x={240} y={175} w={700} size={64} weight={900} color={C.primary} style={fadeUp(f, 4)}>jumps of 4</Text>
      <Text x={240} y={720} w={700} size={64} weight={900} color={C.violet} style={fadeUp(f, 10)}>jumps of 9</Text>
      <Stage>
        <Jumps x={240} y={470} w={1440} p4={p} p9={p} h4={110} h9={190} sw={10} />
      </Stage>
      <div style={{ position: 'absolute', left: 130, top: 430, fontSize: 60, fontWeight: 900 }}>0</div>
      {land > 0 && (
        <div style={{ position: 'absolute', left: 1710, top: 405, width: 160, height: 130, borderRadius: 32, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, transform: `scale(${land * beat})` }}>36</div>
      )}
    </>
  );
};

export const CHOICES = ['9', '16', '25', '36', '81'];
const choiceTex = CHOICES.map((c) => <Tex key={c} tex={c} size={50} />);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = wf(scene, 3, 'five choices');
  const k = f > pulse && f < pulse + 30 ? 1 + 0.06 * Math.sin(((f - pulse) / 30) * Math.PI) : 1;
  return (
    <>
      <PromptCard x={210} y={190} w={1500} size={56} n="36" m1={wf(scene, 1, 'ordered pairs')} m2={wf(scene, 2, 'thirty six')} start={4} />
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
  const t4 = wf(scene, 1, 'take four');
  const t36 = wf(scene, 1, 'thirty six');
  const rowsOut = 1 - ease(f, scene.lines[2].from, 10);
  const hi = ease(f, t36, 12);
  const box = (v: number, y: number, t: number) => {
    const a = ease(f, t, 10);
    const is36 = v === 36;
    return (
      <div key={v} style={{ position: 'absolute', left: 540 + (v / 4 - 1) * 126, top: y, width: 116, height: 84, borderRadius: 16, textAlign: 'center', lineHeight: '84px', fontSize: 50, fontWeight: 900, background: is36 ? `rgba(12,194,129,${0.12 + 0.55 * hi})` : C.card, border: `${is36 && hi > 0.5 ? 6 : 3}px solid ${is36 && hi > 0.5 ? C.primary : C.line}`, opacity: a * rowsOut, transform: `scale(${0.8 + 0.2 * a})` }}>
        {v}
      </div>
    );
  };
  const pairChip = (txt: string, x: number, t: number) => {
    const s = pop(f, t, 30);
    return s > 0 ? (
      <div style={{ position: 'absolute', left: x, top: 355, width: 380, textAlign: 'center', background: C.card, borderRadius: 28, padding: '22px 0', fontSize: 84, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.09)', transform: `scale(${s})` }}>
        {txt}
      </div>
    ) : null;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 130, textAlign: 'center', fontSize: 48, fontWeight: 600, whiteSpace: 'nowrap', ...fadeUp(f, 0) }}>
        How many <Mark on={wf(scene, 2, 'ordered')}>ordered</Mark> pairs (a, b) have least common multiple 36?
      </div>
      <div style={{ position: 'absolute', left: 240, top: 220, background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 54, fontWeight: 700, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, wf(scene, 0, 'least common')) }}>
        <Mark on={wf(scene, 0, 'smallest number')}>LCM</Mark> = the smallest number both go into
      </div>
      <div style={{ position: 'absolute', left: 40, top: 352, width: 460, fontSize: 48, fontWeight: 900, color: C.primary, opacity: ease(f, t4, 10) * rowsOut, textAlign: 'right' }}>multiples of 4</div>
      <div style={{ position: 'absolute', left: 40, top: 472, width: 460, fontSize: 48, fontWeight: 900, color: C.violet, opacity: ease(f, t4 + 10, 10) * rowsOut, textAlign: 'right' }}>multiples of 9</div>
      {range(9).map((i) => box((i + 1) * 4, 340, i === 8 ? t36 : t4 + 8 + i * 6))}
      {range(4).map((i) => box((i + 1) * 9, 460, i === 3 ? t36 : t4 + 20 + i * 10))}
      <div style={{ position: 'absolute', left: 1400, top: 565, fontSize: 48, fontWeight: 900, color: C.primary, opacity: hi * rowsOut }}>first shared!</div>
      <div style={{ opacity: rowsOut }}>
        <Check x={540} y={565} start={wf(scene, 1, 'that pair counts')}>
          <Tex tex={'\\operatorname{lcm}(4, 9) = 36'} size={56} />
        </Check>
      </div>
      {pairChip('(4, 9)', 400, wf(scene, 2, 'four nine'))}
      {pairChip('(9, 4)', 1140, wf(scene, 2, 'nine four'))}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 540, textAlign: 'center', ...fadeUp(f, wf(scene, 2, 'different')) }}>
        <Pill x={0} y={0} color={C.red} style={{ position: 'static', display: 'inline-block', fontSize: 58, padding: '10px 44px' }}>
          2 different pairs
        </Pill>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.1)', transformOrigin: '0 0' }}>
        <Choices x={548} y={596} start={() => 6} items={choiceTex} />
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

const Divisors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hdr: [number, number] = [ease(f, wf(scene, 2, 'powers of two'), 12), ease(f, wf(scene, 2, 'powers of three'), 12)];
  const appear = (c: number, r: number) => ease(f, wf(scene, 2, 'nine factors') + (r * 3 + c) * 6, 10);
  return (
    <>
      <Text x={TX} y={125} w={1300} size={54} weight={800} style={fadeUp(f, wf(scene, 0, 'since'))}>
        a and b are factors of 36
      </Text>
      <Ex x={TX} y={198} tex={'36 = 4 \\times 9'} size={60} start={wf(scene, 1, 'four times nine')} />
      <Ex x={TX + 360} y={198} tex={'= 2\\cdot2 \\times 3\\cdot3'} size={60} start={wf(scene, 1, 'two times two')} />
      <DivTable hdr={hdr} appear={appear} />
    </>
  );
};

const Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colOn = ease(f, wf(scene, 0, 'multiple of four'), 12);
  const rowOn = ease(f, wf(scene, 1, 'multiple of nine'), 12);
  const t6 = wf(scene, 2, 'six');
  const t4 = wf(scene, 3, 'four');
  const t36 = wf(scene, 4, 'thirty six');
  const sel: [number, number] | null = f >= t36 ? [2, 2] : f >= t4 ? [2, 0] : f >= t6 ? [1, 1] : null;
  const row3 = [wf(scene, 3, 'nine eighteen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'thirty six')];
  const allAt = wf(scene, 4, 'any of the nine');
  const hl = (c: number, r: number): Hl => {
    const inCol = c === 2 && colOn > 0;
    const inRow = r === 2 && rowOn > 0;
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
    if (r === 2 && f >= row3[c] && f < t36) {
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
    if (c === 2 && r === 2 && f >= wf(scene, 2, 'only') && f < t4) {
      out.bd = C.primary;
      out.w = 9;
    }
    return out;
  };
  const badges: Record<number, { v: string; p: number }> = {
    [1 * 3 + 1]: { v: '1', p: pop(f, wf(scene, 2, 'works'), 30) },
    [0 * 3 + 2]: { v: '3', p: pop(f, wf(scene, 3, 'three partners'), 30) },
    [2 * 3 + 2]: { v: '9', p: pop(f, wf(scene, 4, 'nine factors'), 30) },
  };
  const noteOp = 1 - ease(f, scene.lines[1].from - 6, 8);
  const selAt = f >= t36 ? t36 : f >= t4 ? t4 : t6;
  return (
    <>
      <DivTable hl={hl} badges={badges} />
      <div style={{ opacity: noteOp }}>
        <Rel x={1210} y={205} start={wf(scene, 0, 'one from each')} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Chip size={60} border={C.red}>(2, 2)</Chip>
          <span style={{ fontSize: 80, fontWeight: 900, color: C.red, opacity: ease(f, wf(scene, 0, "won't do"), 8) }}>✗</span>
        </Rel>
        <Ex x={1210} y={320} tex={'\\operatorname{lcm}(2, 2) = 2'} size={56} start={wf(scene, 0, 'one from each')} />
      </div>
      <Pill x={1210} y={420} color={C.primary} style={{ fontSize: 48, opacity: colOn }}>multiple of 4 (two 2s)</Pill>
      <Pill x={1210} y={520} color={C.violet} style={{ fontSize: 48, opacity: rowOn }}>multiple of 9 (two 3s)</Pill>
      {sel && (
        <div style={{ position: 'absolute', left: 1210, top: 630, whiteSpace: 'nowrap', ...fadeUp(f, selAt, 8) }}>
          <Tex tex={`a = ${VAL(sel[0], sel[1])}`} size={64} />
        </div>
      )}
      {f < t4 && <Ex x={1470} y={630} tex={'b = 36'} size={64} color={C.green} start={wf(scene, 2, 'thirty six')} />}
      {f >= t4 && f < t36 && <Ex x={1470} y={630} tex={'b = 9, 18, 36'} size={60} color={C.green} start={row3[2]} />}
      {f >= t36 && (
        <Text x={1470} y={636} w={400} size={52} weight={800} color={C.green} style={fadeUp(f, allAt)}>
          b: any of the 9
        </Text>
      )}
      <Text x={1210} y={730} w={660} size={48} weight={700} color={C.muted} style={fadeUp(f, wf(scene, 2, 'works'))}>
        badge = partners for b
      </Text>
    </>
  );
};

const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b: Record<number, { v: string; p: number }> = { 4: { v: '1', p: 1 }, 2: { v: '3', p: 1 }, 8: { v: '9', p: 1 } };
  b[0] = { v: '1', p: pop(f, wf(scene, 0, 'one'), 30) };
  b[1] = { v: '1', p: pop(f, wf(scene, 0, 'two'), 30) };
  b[3] = { v: '1', p: pop(f, wf(scene, 0, 'three'), 30) };
  b[5] = { v: '3', p: pop(f, wf(scene, 1, 'three partners'), 30) };
  b[6] = { v: '3', p: pop(f, wf(scene, 2, 'three partners'), 30) };
  b[7] = { v: '3', p: pop(f, wf(scene, 2, 'three partners') + 6, 30) };
  const flashAt = wf(scene, 2, 'multiple of four');
  const six = wf(scene, 0, 'six');
  const four = wf(scene, 1, 'four');
  const nine = wf(scene, 2, 'nine');
  const hl = (c: number, r: number): Hl => {
    const out: Hl = {};
    const i = r * 3 + c;
    const lit = (i === 4 && f >= six && f < six + 30) || ((i === 2 || i === 5) && f >= four && f < scene.lines[2].from) || ((i === 6 || i === 7) && f >= nine);
    if (lit) {
      out.bd = C.violet;
      out.w = 9;
    }
    if (c === 2 && f >= flashAt && f < flashAt + 45) {
      out.bd = C.primary;
      out.w = 9;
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
['1', '1', '3', '1', '1', '3', '3', '3', '9'].forEach((v, i) => (FULL[i] = { v, p: 1 }));

const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = [wf(scene, 0, 'top row'), wf(scene, 0, 'so is'), wf(scene, 1, 'bottom row')];
  const hl = (_c: number, r: number): Hl => (f >= on[r] ? { bd: C.primary, w: 6, bg: 'rgba(12,194,129,0.10)' } : {});
  const fade = 1 - ease(f, scene.lines[3].from, 10);
  const end = lineEnd(scene, 3);
  return (
    <>
      <DivTable badges={FULL} hl={hl} />
      <div style={{ opacity: fade }}>
        <Ex x={1210} y={cellY(0) + 20} tex={'1{+}1{+}3'} size={60} start={wf(scene, 0, 'one plus one')} />
        <Ex x={1455} y={cellY(0) + 20} tex={'= 5'} size={60} start={wf(scene, 0, 'five')} />
        <Ex x={1455} y={cellY(1) + 20} tex={'= 5'} size={60} start={wf(scene, 0, 'middle row')} />
        <Ex x={1210} y={cellY(2) + 20} tex={'3{+}3{+}9'} size={60} start={wf(scene, 1, 'three plus three')} />
        <Ex x={1455} y={cellY(2) + 20} tex={'= 15'} size={60} start={wf(scene, 1, 'fifteen')} />
      </div>
      <Ex x={1210} y={235} tex={'5 + 5 + 15'} size={72} start={wf(scene, 2, 'five plus five')} />
      <Ex x={1632} y={235} tex={'= 25'} size={72} color={C.green} start={wf(scene, 3, 'twenty five')} />
      <Answer x={1600} y={600} value="C" start={end} chime={CHIME} />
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
      <Text x={250} y={140} w={1400} size={56} weight={800} style={fadeUp(f, 4)}>
        Look at each prime on its own: 2 and 3
      </Text>
      <Ex x={300} y={270} tex={`4 = 2^{${G('2')}} \\cdot 3^{0}`} size={86} start={wf(scene, 1, 'four has')} />
      <Ex x={300} y={410} tex={`18 = 2^{1} \\cdot 3^{${G('2')}}`} size={86} start={wf(scene, 1, 'eighteen has')} />
      <Ex x={300} y={580} tex={`\\text{lcm} = 2^{${G('2')}} \\cdot 3^{${G('2')}}`} size={86} start={wf(scene, 2, 'two twos')} />
      <Ex x={910} y={580} tex={'= 36'} size={86} start={wf(scene, 2, 'thirty six')} />
      <Text x={300} y={730} w={1300} size={50} weight={800} color={C.primary} style={fadeUp(f, wf(scene, 2, 'two threes'))}>
        2 twos from 4 · 2 threes from 18
      </Text>
    </>
  );
};

const G2X = 420;
const G2Y = 320;
const G2S = 120;
const good3 = (c: number, r: number): CellKind => (c === 2 || r === 2 ? 'good' : 'miss');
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
      <Ex x={1203} y={620} tex={'{} - 1'} size={72} start={tCorner} />
      <Ex x={1378} y={620} tex={'= 5'} size={72} color={C.green} start={t5} />
    </>
  );
};

const Grid3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, wf(scene, 0, 'threes'), 18);
  const t5 = wf(scene, 0, 'five good');
  return (
    <>
      <ExpGrid x={G2X} y={G2Y} n={3} S={G2S} kind={good3} what="twos" start={-60} />
      <div style={{ position: 'absolute', left: (1 - slide) * 300, top: 0, opacity: slide }}>
        <ExpGrid x={1220} y={G2Y} n={3} S={G2S} kind={f >= t5 ? good3 : lit3} what="threes" start={wf(scene, 0, 'threes')} />
      </div>
      <Ex x={G2X + 150} y={710} tex={'5'} size={96} color={C.green} start={0} />
      <Ex x={1370} y={710} tex={'5'} size={96} color={C.green} start={t5} />
    </>
  );
};

const Multiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t25 = wf(scene, 1, 'twenty five');
  return (
    <>
      <ExpGrid x={300} y={300} n={3} S={90} kind={good3} labels={false} start={wf(scene, 0, 'twos')} />
      <ExpGrid x={720} y={300} n={3} S={90} kind={good3} labels={false} start={wf(scene, 0, 'threes')} />
      <Text x={435} y={225} w={270} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(scene, 0, 'twos'))}>twos</Text>
      <Text x={855} y={225} w={270} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(scene, 0, 'threes'))}>threes</Text>
      <Ex x={310} y={610} tex={'5 \\text{ ways}'} size={64} color={C.violet} start={wf(scene, 0, 'five shirts')} />
      <Ex x={730} y={610} tex={'5 \\text{ ways}'} size={64} color={C.blue} start={wf(scene, 0, 'five pairs')} />
      <Ex x={1150} y={370} tex={'5 \\times 5'} size={96} start={wf(scene, 1, 'five times five')} />
      <Ex x={1470} y={370} tex={'= 25'} size={96} color={C.green} start={t25} />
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

/** The two 3×3 grids of a trap card (card coordinates). `corner` draws the mark on each corner square. */
const Pair: React.FC<{ start: number; kind: (c: number, r: number) => CellKind; mark: string; t: number }> = ({ start, kind, mark, t }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[90, 500].map((x, i) => (
        <div key={x}>
          <ExpGrid x={x} y={220} n={3} S={90} kind={kind} labels={false} start={start} />
          <div style={{ position: 'absolute', left: x, width: 270, top: 505, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, start, 10) }}>{i ? 'threes' : 'twos'}</div>
          <div style={{ position: 'absolute', left: x + 180, top: 400, width: 90, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: mark === '✗' ? 80 : 50, fontWeight: 900, color: C.red, zIndex: 4, transform: `scale(${pop(f, t, 30)})` }}>{mark}</div>
        </div>
      ))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = wf(scene, 0, 'choice a');
  const s = (i: number) => scene.lines[i].from;
  const F = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  const count = wf(scene, 0, 'counts the factors');
  const cross = wf(scene, 1, 'left out');
  const twice = wf(scene, 2, 'twice');
  const every = wf(scene, 3, 'every pair');
  const corner = (c: number, r: number): CellKind => (c === 2 && r === 2 ? 'plain' : lit3(c, r));
  return (
    <>
      <Text x={960} y={330} w={1500} size={86} weight={900} align="center" style={{ opacity: ease(f, 6, 12) * (1 - ease(f, sA - 4, 8)) }}>
        Each wrong answer is a <span style={{ color: C.red }}>trap</span>
      </Text>

      <TrapCard start={sA} end={s(1)} letter="A" val="9">
        {F.map((d, i) => (
          <div key={d} style={{ position: 'absolute', left: 90 + (i % 5) * 250, top: 190 + Math.floor(i / 5) * 120, opacity: ease(f, count + i * 4, 8) }}>
            <Chip size={60}>{d}</Chip>
          </div>
        ))}
        <Rel x={90} y={480} start={wf(scene, 0, 'but')} style={{ fontSize: 66, fontWeight: 900, color: C.red }}>
          9 factors, not 9 pairs
        </Rel>
      </TrapCard>

      <TrapCard start={s(1)} end={s(2)} letter="B" val="16">
        <Pair start={s(1) + 6} kind={corner} mark="✗" t={cross} />
        <Rel x={880} y={300} start={wf(scene, 1, 'four times four')}>
          <Tex tex={'4 \\times 4 = 16'} size={84} color={C.red} />
        </Rel>
      </TrapCard>

      <TrapCard start={s(2)} end={s(3)} letter="D" val="36">
        <Pair start={s(2) + 6} kind={lit3} mark="×2" t={twice} />
        <Rel x={880} y={230} start={wf(scene, 2, 'six times six')}>
          <Tex tex={'3 + 3 = 6'} size={72} color={C.red} />
        </Rel>
        <Rel x={880} y={360} start={wf(scene, 2, 'six times six') + 8}>
          <Tex tex={'6 \\times 6 = 36'} size={84} color={C.red} />
        </Rel>
      </TrapCard>

      <TrapCard start={s(3)} end={99999} letter="E" val="81">
        {range(81).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 110 + (i % 9) * 48, top: 170 + Math.floor(i / 9) * 48, width: 30, height: 30, borderRadius: 15, background: C.violet, opacity: ease(f, s(3) + 6 + i * 0.4, 6) }} />
        ))}
        <Rel x={660} y={180} start={wf(scene, 3, 'nine times nine')}>
          <Tex tex={'9 \\times 9 = 81'} size={84} color={C.red} />
        </Rel>
        <Rel x={660} y={340} start={every} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Chip size={64} border={C.red}>(1, 1)</Chip>
          <span style={{ fontSize: 80, fontWeight: 900, color: C.red, opacity: ease(f, wf(scene, 3, 'even one'), 8) }}>✗</span>
        </Rel>
        <Rel x={660} y={480} start={wf(scene, 3, 'even one')}>
          <Tex tex={'\\operatorname{lcm}(1, 1) = 1'} size={64} />
        </Rel>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PromptCard x={210} y={300} w={1500} size={60} n="24" m1={wf(scene, 0, 'ordered pairs')} m2={wf(scene, 0, 'twenty four')} start={4} />
      <Text x={960} y={170} w={1200} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>
        Your turn!
      </Text>
    </>
  );
};

const VX = 270;
const VY = 370;

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const miss = wf(scene, 2, 'a miss');
  const kind4 = (c: number, r: number): CellKind => (f >= miss ? (c < 3 && r < 3 ? 'miss' : 'good') : 'plain');
  const kind2 = (c: number, r: number): CellKind => (f >= wf(scene, 3, 'minus') ? (c === 0 && r === 0 ? 'miss' : 'good') : 'plain');
  const end = lineEnd(scene, 5);
  return (
    <>
      <Ex x={640} y={120} tex={'24 = 8 \\times 3'} size={62} start={wf(scene, 0, 'eight times three')} />
      <Ex x={1030} y={120} tex={'= 2^{3} \\cdot 3^{1}'} size={62} start={wf(scene, 0, 'three twos')} />
      <ExpGrid x={VX} y={VY} n={4} S={100} kind={kind4} what="twos" start={wf(scene, 1, 'twos')} block={{ k: 3, p: ease(f, miss, 12) }} />
      <Ex x={850} y={290} tex={'4 \\times 4 = 16'} size={64} start={wf(scene, 1, 'sixteen')} />
      <Ex x={850} y={420} tex={'16 - 9'} size={64} start={wf(scene, 2, 'sixteen minus')} />
      <Ex x={1092} y={420} tex={'= 7'} size={64} color={C.green} start={wf(scene, 2, 'seven')} />
      <ExpGrid x={1530} y={VY} n={2} S={110} kind={kind2} what="threes" start={wf(scene, 3, 'threes')} block={{ k: 1, p: ease(f, wf(scene, 3, 'minus'), 12) }} />
      <Ex x={1500} y={640} tex={'4 - 1'} size={64} start={wf(scene, 3, 'minus one')} />
      <Ex x={1690} y={640} tex={'= 3'} size={64} color={C.green} start={wf(scene, 3, "that's three")} />
      <Ex x={790} y={625} tex={'7 \\times 3'} size={90} start={wf(scene, 4, 'seven times three')} />
      <Ex x={1050} y={620} tex={'= 21'} size={100} color={C.green} start={wf(scene, 5, 'twenty one')} />
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1170} y={680} start={end} seed={7} />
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
        <Ex x={0} y={270} tex={'\\text{bigger of } 2^{2} \\text{ and } 2^{1} \\;\\to\\; 2^{2}'} size={84} start={wf(scene, 0, 'bigger')} center={1} />
        <ExpGrid x={470} y={460} n={3} S={80} kind={good3} labels={false} start={wf(scene, 1, 'grid')} />
        <Ex x={560} y={720} tex={'5'} size={72} color={C.violet} start={wf(scene, 1, 'count')} />
        <Ex x={800} y={540} tex={'\\times'} size={90} start={wf(scene, 1, 'multiply')} />
        <ExpGrid x={940} y={460} n={3} S={80} kind={good3} labels={false} start={wf(scene, 1, 'each prime')} />
        <Ex x={1030} y={720} tex={'5'} size={72} color={C.blue} start={wf(scene, 1, 'count')} />
        <Ex x={1240} y={540} tex={'= 25'} size={96} color={C.green} start={wf(scene, 1, 'multiply')} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.25)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, '36', true),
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
  try2: makePause(5, '24', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: two jumpers landing together on 36, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Do', 'They', <span style={{ color: C.red }}>Meet?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      <Jumps x={30} y={270} w={490} p4={1} p9={1} h4={90} h9={150} sw={9} />
      <rect x={532} y={215} width={115} height={110} rx={28} fill={C.ink} />
      <text x={589} y={272} fontSize={72} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">36</text>
      <text x={30} y={60} fontSize={56} fontWeight={900} fill={C.primary}>jumps of 4</text>
      <text x={30} y={540} fontSize={56} fontWeight={900} fill={C.violet}>jumps of 9</text>
    </svg>
  </ThumbFrame>
);
