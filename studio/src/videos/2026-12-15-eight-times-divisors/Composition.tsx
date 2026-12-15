import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-eight-times-divisors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const ORANGE = C.amber;
const GREEN_SOFT = 'rgba(33, 196, 93, 0.20)';
const RED_SOFT = 'rgba(239, 67, 67, 0.12)';
const GREY = '#e9ebf1';
const CHOICES = ['80', '96', '128', '176', '256'];

// ---------- helpers ----------

const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; center?: boolean; op?: number }> = ({ x, y, tex, size = 56, color = C.ink, start, center, op = 1 }) => {
  const f = useCurrentFrame();
  const style: React.CSSProperties = center
    ? { position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }
    : { position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) };
  return (
    <div style={{ ...style, opacity: (style.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; center?: boolean; op?: number; children: React.ReactNode }> = ({ x, y, start, size = 44, color = C.muted, weight = 800, w, center, op = 1, children }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 1920 : w, top: y, textAlign: center ? 'center' : 'left', whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...fu, opacity: (fu.opacity as number) * op }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; border?: string; bg?: string; start: number; op?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, h, border = C.line, bg = C.card, start, op = 1, style, children }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `5px solid ${border}`, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', ...fu, opacity: (fu.opacity as number) * op, ...style }}>
      {children}
    </div>
  );
};

const Ck: React.FC<{ size?: number }> = ({ size = 1 }) => <span style={{ color: C.green, fontWeight: 900, fontSize: `${size}em` }}>✓</span>;
const Xx: React.FC<{ size?: number }> = ({ size = 1 }) => <span style={{ color: C.red, fontWeight: 900, fontSize: `${size}em` }}>✗</span>;

/** A result chip: label line + verdict line. */
const VChip: React.FC<{ x: number; y: number; w: number; label: string; tex: string; ok: boolean; start: number; op?: number }> = ({ x, y, w, label, tex, ok, start, op = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  const col = ok ? C.green : C.red;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: ok ? GREEN_SOFT : C.card, border: `5px solid ${col}`, borderRadius: 24, padding: '6px 8px', transform: `scale(${s})`, opacity: op, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>{label}</div>
      <div style={{ fontSize: 50 }}><Tex tex={tex} size={50} color={C.ink} /> {ok ? <Ck /> : <Xx />}</div>
    </div>
  );
};

const Master: React.FC<{ tex: string; op?: number }> = ({ tex, op = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: 108, display: 'flex', justifyContent: 'center', opacity: op }}>
    <div style={{ border: `6px solid ${C.primary}`, borderRadius: 22, background: C.card, padding: '4px 36px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={58} />
    </div>
  </div>
);

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number; op?: number; left?: number; width?: number; gap?: number }> = ({ y, start, size = 60, op = 1, left = 0, width = 1920, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left, width, top: y, display: 'flex', justifyContent: 'center', gap, opacity: op }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 22, padding: '12px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Dn: React.FC = () => <Tex tex="d(n)" size={56} />;
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; m1?: number; m2?: number; q?: boolean; def?: boolean }> = ({ x, y, w, size, start, m1 = 99999, m2 = 99999, q = true, def = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {def && <div>Let <Tex tex="d(n)" size={size} /> be the number of positive divisors of <Tex tex="n" size={size} />.</div>}
      {q && (
        <div style={{ marginTop: def ? 14 : 0 }}>
          What is the <Mark on={m1}>sum of all</Mark> positive integers <Tex tex="n" size={size} /> with <span style={{ whiteSpace: 'nowrap' }}><Mark on={m2}><Tex tex={T`n = 8\,d(n)`} size={size} /></Mark></span>?
        </div>
      )}
    </div>
  );
};

// ---------- intro ----------

const DIVS80 = [1, 2, 4, 5, 8, 10, 16, 20, 40, 80];
const cx = (i: number) => 215 + i * 165;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = ease(f, at(scene, 1, 0), 10);
  const pt = (p: number) => at(scene, 0, 0.04 + p * 0.085);
  const count = range(5).filter((p) => f >= pt(p)).length * 2;
  const g = 1 - L1;
  return (
    <>
      <div style={{ opacity: g }}>
        <Stage>
          {range(5).map((p) => {
            const h = 80 + 70 * (4 - p);
            const x1 = cx(p), x2 = cx(9 - p);
            return (
              <path key={p} d={`M ${x1} 420 C ${x1} ${420 - h}, ${x2} ${420 - h}, ${x2} 420`} fill="none" stroke={C.violet} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, pt(p), 14)} opacity={0.8} />
            );
          })}
        </Stage>
        {range(5).map((p) => {
          const h = 80 + 70 * (4 - p);
          const a = ease(f, pt(p) + 8, 8);
          return (
            <div key={p} style={{ position: 'absolute', left: 957 - 80, width: 160, top: 420 - 0.75 * h - 28, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.violet, background: C.bg, borderRadius: 14, opacity: a }}>
              {DIVS80[p]}·{DIVS80[9 - p]}
            </div>
          );
        })}
        {DIVS80.map((d, i) => {
          const p = Math.min(i, 9 - i);
          const s = pop(f, pt(p) + (i < 5 ? 0 : 3), 30);
          return (
            <div key={d} style={{ position: 'absolute', left: cx(i) - 66, top: 430, width: 132, height: 84, background: C.card, border: `4px solid ${C.violet}`, borderRadius: 20, textAlign: 'center', lineHeight: '76px', fontSize: 52, fontWeight: 900, transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>
              {d}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 300, width: 480, top: 520, textAlign: 'right', fontSize: 150, fontWeight: 900, color: C.violet, lineHeight: 1 }}>80</div>
        <Box x={830} y={535} start={4} border={C.violet} style={{ padding: '6px 34px', fontSize: 80, fontWeight: 900, color: C.ink }}>
          <span style={{ color: C.violet }}>{count}</span> divisors
        </Box>
        <Ex x={0} y={650} center tex={T`80 = 8 \times 10`} size={100} start={at(scene, 0, 0.66)} />
        <div style={{ position: 'absolute', left: 1330, top: 655, fontSize: 100, ...fadeUp(f, at(scene, 0, 0.8)) }}>
          <Ck />
        </div>
      </div>
      <Ex x={0} y={170} center tex={T`n = 8\cdot d(n)`} size={150} start={at(scene, 1, 0.05)} />
      {[['80', true], ['?', false], ['…', false]].map(([t, ok], i) => {
        const s = pop(f, at(scene, 1, 0.3 + i * 0.12), 30);
        return s > 0 ? (
          <div key={i} style={{ position: 'absolute', left: 330 + i * 340, top: 470, width: 280, textAlign: 'center', background: ok ? GREEN_SOFT : C.card, border: `6px solid ${ok ? C.green : C.line}`, borderRadius: 30, padding: '16px 0', fontSize: 120, fontWeight: 900, color: ok ? C.ink : C.violet, boxShadow: '0 8px 24px rgba(30,40,80,0.09)', transform: `scale(${s})` }}>
            {t as string} {ok && <Ck size={0.8} />}
          </div>
        ) : null;
      })}
      <Say x={0} y={690} center start={at(scene, 1, 0.7)} size={64} color={C.violet} weight={900}>who else?</Say>
    </>
  );
};

// ---------- question / asked / pause ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={118} w={1200} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, 0)}>
        Today's question
      </Text>
      <PromptCard x={210} y={200} w={1500} size={56} start={at(scene, 0, 0.05)} q={false} />
      <div style={{ position: 'absolute', left: 210, top: 360, width: 1500, background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.02)) }}>
        What is the <Mark on={at(scene, 1, 0.45)}>sum of all</Mark> positive integers <Tex tex="n" size={56} /> with <span style={{ whiteSpace: 'nowrap' }}><Mark on={at(scene, 1, 0.7)}><Tex tex={T`n = 8\,d(n)`} size={56} /></Mark></span>?
      </div>
      <ChoiceRow y={620} start={(i) => at(scene, 1, 0.5 + i * 0.07)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Say x={0} y={130} center start={0} size={44} color={C.muted}>
        sum of all positive integers <Tex tex="n" size={46} /> with <Tex tex={T`n = 8\,d(n)`} size={46} />
      </Say>
      <Box x={0} y={0} start={at(scene, 0, 0.05)} style={{ position: 'absolute', left: 330, top: 240, width: 1260, textAlign: 'center', padding: '20px 0' }}>
        <Mark on={at(scene, 0, 0.1)}><Tex tex={T`n = 8\cdot d(n)`} size={96} /></Mark>
      </Box>
      <Say x={0} y={470} center start={at(scene, 0, 0.45)} size={70} color={C.ink} weight={900}>
        n = 8 × <span style={{ color: C.violet }}>(its own divisor count)</span>
      </Say>
      {(() => {
        const s = pop(f, at(scene, 1, 0.12), 30);
        return s > 0 ? (
          <div style={{ position: 'absolute', left: 420, top: 610, background: GREEN_SOFT, border: `6px solid ${C.green}`, borderRadius: 30, padding: '8px 40px', fontSize: 96, fontWeight: 900, transform: `scale(${s})` }}>
            80 <Ck />
          </div>
        ) : null;
      })()}
      <Say x={860} y={625} start={at(scene, 1, 0.45)} size={72} color={C.ink} weight={900}>
        every <Tex tex="n" size={72} />, <Mark on={at(scene, 1, 0.55)}>SUM of ALL</Mark>
      </Say>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={90} y={160} w={1050} size={50} start={4} />
    <ChoiceRow y={640} start={() => 6} size={40} left={60} width={1100} gap={14} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---------- Solution 1: ceiling ----------

const PAIRS = [[1, 80], [2, 40], [4, 20], [5, 16], [8, 10]];
const Ceiling: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - 0.45 * ease(f, at(scene, 4, 0), 12);
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={110} y={128} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Find a ceiling, then list</Pill>
      <div style={{ opacity: fade }}>
        <Say x={150} y={215} start={L(1, 0.05)} size={44}>small</Say>
        <Say x={500} y={215} start={L(1, 0.05)} size={44}>big</Say>
        {PAIRS.map(([a, b], i) => {
          const t = i < 3 ? L(1, 0.35 + i * 0.12) : L(1, 0.8 + (i - 3) * 0.05);
          const faint = i >= 3 ? 0.45 : 1;
          return (
            <React.Fragment key={a}>
              <Box x={150} y={275 + i * 80} w={170} h={70} start={t} op={faint} style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '60px' }}>{a}</Box>
              <Box x={480} y={275 + i * 80} w={170} h={70} start={t} op={faint} style={{ textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '60px' }}>{b}</Box>
            </React.Fragment>
          );
        })}
        <div style={{ position: 'absolute', left: 396, top: 205, width: 0, height: 470, borderLeft: `6px dashed ${C.violet}`, opacity: ease(f, L(2, 0.1), 12) }} />
        <Say x={0} y={685} start={L(2, 0.15)} size={48} color={C.violet} weight={900} w={640} center={false}>
          <span style={{ marginLeft: 70 }}><Tex tex={T`\sqrt{80}\approx 8.9`} size={50} color={C.violet} /></span>
        </Say>
        <Say x={300} y={752} start={L(2, 0.5)} size={38} w={470}>each small partner sits left of the line</Say>
      </div>
      <Ex x={830} y={200} tex={T`\le \sqrt n \text{ pairs}`} size={52} start={L(3, 0.15)} />
      <Ex x={830} y={285} tex={T`d(n)\le 2\sqrt n`} size={68} color={C.violet} start={L(3, 0.55)} />
      <Ex x={830} y={400} tex={T`n = 8\,d(n) \le 8\cdot 2\sqrt n = 16\sqrt n`} size={52} start={L(4, 0.2)} />
      <Ex x={830} y={490} tex={T`\dfrac{n}{\sqrt n}\le 16 \;\Rightarrow\; \sqrt n \le 16`} size={52} start={L(5, 0.3)} />
      <Ex x={830} y={630} tex={T`n \le 16^2 = 256`} size={68} start={L(6, 0.12)} />
      <CeilingBar start={L(6, 0.4)} />
    </>
  );
};

const CeilingBar: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 830, top: 760, width: 1000, height: 38, borderRadius: 19, background: GREY, opacity: p }} />
      <div style={{ position: 'absolute', left: 830, top: 760, width: 1000 * p, height: 38, borderRadius: 19, background: ORANGE }} />
      <div style={{ position: 'absolute', left: 1700, top: 700, width: 200, fontSize: 44, fontWeight: 900, color: ORANGE, opacity: p, whiteSpace: 'nowrap' }}>ceiling</div>
    </>
  );
};

// ---------- sol1-cut ----------

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Ex x={100} y={135} tex={T`n = 8t,\quad t = d(n)`} size={60} start={L(0, 0.1)} />
      <Ex x={100} y={225} tex={T`1\le t\le 32 \;\;(256\div 8)`} size={56} start={L(0, 0.5)} />
      {/* odd t example: t = 5, n = 40 */}
      <Say x={110} y={330} start={L(1, 0.1)} size={44} color={C.violet} weight={900}>t = 5, n = 40</Say>
      {[1, 5].map((c, ci) => (
        <Say key={c} x={300 + ci * 180} y={378} start={L(1, 0.2)} size={46} color={C.blue} weight={900}>×{c}</Say>
      ))}
      {[1, 2, 4, 8].map((r, ri) => (
        <React.Fragment key={r}>
          <Say x={150} y={440 + ri * 74} start={L(1, 0.25 + ri * 0.08)} size={46} color={C.violet} weight={900}>×{r}</Say>
          {[1, 5].map((c, ci) => (
            <Box key={c} x={275 + ci * 180} y={430 + ri * 74} w={150} h={64} start={L(1, 0.35 + ri * 0.08 + ci * 0.04)} style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '54px' }}>{r * c}</Box>
          ))}
        </React.Fragment>
      ))}
      <Ex x={110} y={745} tex={T`d(40) = 4\cdot d(5) = 8`} size={52} start={L(1, 0.8)} />
      {/* all 32 candidates */}
      <Say x={960} y={170} start={L(0, 0.5)} size={42}>all 32 candidates <Tex tex={T`n = 8t`} size={46} /></Say>
      {range(32).map((i) => {
        const r = Math.floor(i / 8), c = i % 8;
        const t = i + 1;
        const odd = t % 2 === 1;
        const g = odd ? ease(f, L(2, 0.35 + c * 0.04), 12) : 0;
        return (
          <Box key={i} x={960 + c * 112} y={235 + r * 76} w={102} h={66} start={L(0, 0.55 + i * 0.01)} bg={g > 0.5 ? GREY : C.card} border={g > 0.5 ? '#c9cdd8' : C.line} style={{ textAlign: 'center', fontSize: 46, fontWeight: 900, lineHeight: '56px', padding: 0, color: g > 0.5 ? '#aab0bf' : C.ink, boxSizing: 'border-box' }}>
            {8 * t}
          </Box>
        );
      })}
      <Ex x={960} y={555} tex={T`t\ \text{odd}:\ d(n) = 4\,d(t)\ \text{is even}`} size={52} start={L(2, 0.25)} />
      <Ex x={960} y={645} tex={T`\text{but } d(n) = t \text{ is odd}`} size={52} start={L(2, 0.5)} />
      <Say x={960} y={735} start={L(2, 0.75)} size={60} color={C.red} weight={900}>16 odd t: no match <Xx /></Say>
    </>
  );
};

// ---------- sol1-list ----------

const DN: Record<number, number> = { 16: 5, 32: 6, 48: 10, 64: 7, 80: 10, 96: 12, 112: 10, 128: 8, 144: 15, 160: 12, 176: 10, 192: 14, 208: 10, 224: 12, 240: 20, 256: 9 };
const CANDS = range(16).map((i) => 16 * (i + 1));
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sweepStart = scene.frames - 58;
  const judged = (n: number): number => {
    if (n === 16 || n === 32) return L(2, n === 16 ? 0.45 : 0.75);
    if (n === 80) return L(3, 0.55);
    if (n === 96) return L(4, 0.55);
    const k = [48, 64, 112, 128, 144, 160, 176, 192, 208, 224, 240, 256].indexOf(n);
    return sweepStart + k * 3;
  };
  return (
    <>
      <Say x={0} y={118} center start={L(1, 0.2)} size={52} color={C.violet} weight={900}>
        <Tex tex="d(n)" size={56} color={C.violet} /> vs <Tex tex={T`n \div 8`} size={56} color={C.violet} />
      </Say>
      {CANDS.map((n, i) => {
        const r = Math.floor(i / 4), c = i % 4;
        const x = 120 + c * 425, y = 195 + r * 152;
        const jt = judged(n);
        const done = f >= jt;
        const ok = DN[n] === n / 8;
        const key = n === 80 || n === 96;
        const a = ease(f, jt, 8);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 405, height: 138, boxSizing: 'border-box', background: done && ok ? GREEN_SOFT : done ? RED_SOFT : C.card, border: `${done && key ? 8 : 4}px solid ${done ? (ok ? C.green : C.red) : C.line}`, borderRadius: 24, ...fadeUp(f, L(0, 0.15 + i * 0.03), 10) }}>
            <div style={{ position: 'absolute', left: 22, top: 28, fontSize: 72, fontWeight: 900 }}>{n}</div>
            <div style={{ position: 'absolute', left: 175, top: 18, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, L(1, 0.3), 10), whiteSpace: 'nowrap' }}>
              n÷8 = <span style={{ color: C.ink }}>{n / 8}</span>
            </div>
            <div style={{ position: 'absolute', left: 175, top: 72, fontSize: 48, fontWeight: 800, color: C.muted, opacity: a, whiteSpace: 'nowrap' }}>
              d = <span style={{ color: C.ink }}>{DN[n]}</span> {ok ? <Ck /> : <Xx />}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------- answer ----------

const Answ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, display: 'flex', justifyContent: 'center', gap: 40, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, at(scene, 0, 0.3))}><Tex tex={T`80 + 96 =`} size={160} /></div>
        <div style={fadeUp(f, at(scene, 0, 0.72))}><Tex tex={T`176`} size={160} color={C.green} /></div>
      </div>
      <Answer x={960} y={620} value="176" start={at(scene, 0, 0.97)} chime={CHIME} />
      <Confetti x={960} y={600} start={at(scene, 0, 0.97)} seed={11} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

// ---------- sol2-split ----------

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={110} y={128} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Split off the twos</Pill>
      <Ex x={110} y={225} tex={T`n = 2^a \cdot k,\quad k\ \text{odd}`} size={58} start={L(1, 0.2)} />
      <Ex x={110} y={305} tex={T`80 = 2^4 \cdot 5`} size={56} color={C.violet} start={L(1, 0.65)} />
      <Ex x={110} y={385} tex={T`8 \mid n \;\Rightarrow\; 2^3 \mid 2^a \;\Rightarrow\; a \ge 3`} size={54} start={L(2, 0.25)} />
      <Ex x={110} y={470} tex={T`d(n) = (a+1)\cdot d(k)`} size={58} start={L(4, 0.25)} />
      <Ex x={110} y={555} tex={T`2^a k = 8\,(a+1)\,d(k)`} size={58} start={L(5, 0.25)} />
      <div style={{ position: 'absolute', left: 110, top: 640, whiteSpace: 'nowrap', ...fadeUp(f, L(6, 0.05)) }}>
        <Tex tex={T`\color{#ef4343}{\cancel{2^{3}}}\cdot 2^{a-3}\,k = \color{#ef4343}{\cancel{2^{3}}}\,(a+1)\,d(k)`} size={54} />
      </div>
      <Box x={110} y={725} start={L(6, 0.6)} border={C.primary}>
        <div style={{ padding: '0 30px' }}><Tex tex={T`2^{a-3}\cdot k = (a+1)\cdot d(k)`} size={58} /></div>
      </Box>
      {/* divisor grid of 80 */}
      <Say x={1130} y={150} start={L(3, 0.1)} size={42} w={700}>divisors of 80 = 2<sup>4</sup>·5</Say>
      {[1, 5].map((c, ci) => (
        <Say key={c} x={1330 + ci * 190} y={205} start={L(3, 0.3)} size={46} color={C.blue} weight={900}>×{c}</Say>
      ))}
      {range(5).map((r) => (
        <React.Fragment key={r}>
          <Say x={1150} y={275 + r * 82} start={L(3, 0.2 + r * 0.1)} size={46} color={C.violet} weight={900}>×{2 ** r}</Say>
          {[1, 5].map((c, ci) => (
            <Box key={c} x={1290 + ci * 190} y={260 + r * 82} w={160} h={70} start={L(3, 0.3 + r * 0.1 + ci * 0.04)} style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: '60px' }}>{2 ** r * c}</Box>
          ))}
        </React.Fragment>
      ))}
      <Ex x={1130} y={690} tex={T`5\times 2 = 10`} size={58} color={C.green} start={L(4, 0.25)} />
      <Say x={1500} y={685} start={L(4, 0.1)} size={42} w={380}>(a + 1) × d(k)</Say>
    </>
  );
};

// ---------- sol2-cases ----------

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p4 = ease(f, L(4, 0), 10);
  const wk3 = 1 - ease(f, L(1, 0), 10);
  const wk4 = (1 - ease(f, L(4, 0), 10));
  return (
    <>
      <Master tex={T`2^{a-3}\cdot k = (a+1)\cdot d(k)`} />
      {/* left case table */}
      <Box x={60} y={270} w={520} h={110} start={L(0, 0.05)}>
        <div style={{ fontSize: 56, fontWeight: 900, padding: '14px 24px' }}>a = 3 <span style={{ float: 'right', opacity: ease(f, L(0, 0.75), 10) }}><Xx /></span></div>
      </Box>
      <Box x={60} y={410} w={520} h={110} start={L(1, 0.05)}>
        <div style={{ fontSize: 56, fontWeight: 900, padding: '14px 24px' }}>a = 4 <span style={{ float: 'right', color: C.green, opacity: ease(f, L(3, 0.7), 10) }}>80 <Ck /></span></div>
      </Box>
      <Box x={60} y={550} w={520} h={110} start={L(4, 0.05)}>
        <div style={{ fontSize: 56, fontWeight: 900, padding: '14px 24px' }}>a = 5 <span style={{ float: 'right', color: C.green, opacity: ease(f, L(5, 0.8), 10) }}>96 <Ck /></span></div>
      </Box>
      {/* a = 3 */}
      <div style={{ opacity: wk3 }}>
        <Ex x={680} y={270} tex={T`2^{0}\,k = 4\,d(k)`} size={60} start={L(0, 0.1)} />
        <Ex x={680} y={365} tex={T`k = 4\,d(k)`} size={64} start={L(0, 0.35)} />
        <Say x={680} y={470} start={L(0, 0.65)} size={56} color={C.red} weight={900}>odd = even? <Xx /></Say>
      </div>
      {/* a = 4 */}
      <div style={{ opacity: wk4 }}>
        <div style={{ opacity: 1 - 0 }}>
          <Ex x={680} y={250} tex={T`2^{1}\,k = 5\,d(k)`} size={58} start={L(1, 0.1)} />
          <Ex x={680} y={335} tex={T`2k = 5\,d(k)`} size={58} start={L(1, 0.35)} />
          <Ex x={680} y={420} tex={T`\Rightarrow\; 5 \mid k`} size={64} color={C.violet} start={L(1, 0.65)} />
        </div>
        <Ex x={1250} y={245} tex={T`d(k)\le 2\sqrt k`} size={52} start={L(2, 0.15)} />
        <Ex x={1250} y={315} tex={T`2k \le 10\sqrt k`} size={52} start={L(2, 0.4)} />
        <Ex x={1250} y={385} tex={T`\sqrt k \le 5`} size={52} start={L(2, 0.6)} />
        <Ex x={1250} y={455} tex={T`k \le 25`} size={60} color={C.violet} start={L(2, 0.8)} />
        <VChip x={680} y={560} w={370} label="k = 5" tex="10 = 10" ok start={L(3, 0.3)} />
        <VChip x={1075} y={560} w={370} label="k = 15" tex={T`30 \,\text{vs}\, 20`} ok={false} start={L(3, 0.42)} />
        <VChip x={1470} y={560} w={370} label="k = 25" tex={T`50 \,\text{vs}\, 15`} ok={false} start={L(3, 0.54)} />
        <Ex x={680} y={745} tex={T`n = 2^4\cdot 5 = 80`} size={60} color={C.green} start={L(3, 0.78)} />
      </div>
      {/* a = 5 */}
      <div style={{ opacity: p4 }}>
        <Ex x={680} y={250} tex={T`2^{2}\,k = 6\,d(k)`} size={56} start={L(4, 0.1)} />
        <Ex x={680} y={330} tex={T`2k = 3\,d(k)`} size={56} start={L(4, 0.3)} />
        <Ex x={680} y={410} tex={T`\Rightarrow\; 3 \mid k`} size={64} color={C.violet} start={L(4, 0.5)} />
        <Ex x={1250} y={250} tex={T`2k \le 6\sqrt k`} size={52} start={L(4, 0.6)} />
        <Ex x={1250} y={330} tex={T`\sqrt k \le 3`} size={52} start={L(4, 0.75)} />
        <Ex x={1250} y={410} tex={T`k \le 9`} size={60} color={C.violet} start={L(4, 0.85)} />
        <VChip x={680} y={540} w={370} label="k = 3" tex="6 = 6" ok start={L(5, 0.15)} />
        <VChip x={1075} y={540} w={370} label="k = 9" tex={T`18 \,\text{vs}\, 9`} ok={false} start={L(5, 0.3)} />
        <Ex x={680} y={700} tex={T`n = 2^5\cdot 3 = 96`} size={60} color={C.green} start={L(5, 0.6)} />
      </div>
    </>
  );
};

// ---------- sol2-big ----------

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const U = 8;
  const rows = range(7).map((i) => 3 + i);
  const end = ease(f, L(4, 0), 12);
  return (
    <>
      <Master tex={T`2^{a-3}\cdot k = (a+1)\cdot d(k)`} />
      <div style={{ opacity: 1 - 0.85 * end }}>
        <Say x={110} y={225} start={L(0, 0.15)} size={46} color={C.primary} weight={900}>a</Say>
        <Say x={250} y={225} start={L(0, 0.15)} size={46} color={C.green} weight={900}><Tex tex={T`2^{a-3}`} size={50} color={C.green} /></Say>
        <Say x={880} y={225} start={L(0, 0.15)} size={46} color={C.blue} weight={900}><Tex tex={T`a+1`} size={50} color={C.blue} /></Say>
        {rows.map((a, i) => {
          const t = a <= 5 ? L(0, 0.3 + (a - 3) * 0.2) : L(1, 0.15 + (a - 6) * 0.2);
          const l = 2 ** (a - 3), r = a + 1;
          const grow = ease(f, t, 16);
          const win = l > r;
          const y = 280 + i * 68;
          return (
            <React.Fragment key={a}>
              <div style={{ position: 'absolute', left: 110, top: y, fontSize: 48, fontWeight: 900, opacity: grow }}>{a}</div>
              <div style={{ position: 'absolute', left: 250, top: y + 6, width: l * U * grow, height: 44, borderRadius: 10, background: win ? C.green : C.primary, opacity: 0.9 }} />
              <div style={{ position: 'absolute', left: 250 + l * U * grow + 14, top: y, fontSize: 46, fontWeight: 900, opacity: grow, color: win ? C.green : C.ink, whiteSpace: 'nowrap' }}>{l}</div>
              <div style={{ position: 'absolute', left: 880, top: y + 6, width: r * U * grow, height: 44, borderRadius: 10, background: C.blue, opacity: 0.9 }} />
              <div style={{ position: 'absolute', left: 880 + r * U * grow + 14, top: y, fontSize: 46, fontWeight: 900, opacity: grow, whiteSpace: 'nowrap' }}>{r}</div>
              {a === 6 && <div style={{ position: 'absolute', left: 1120, top: y, fontSize: 46, fontWeight: 900, color: C.green, opacity: ease(f, L(1, 0.3), 10), whiteSpace: 'nowrap' }}>8 &gt; 7</div>}
            </React.Fragment>
          );
        })}
        <Ex x={1260} y={250} tex={T`k \ge d(k)`} size={64} color={C.violet} start={L(2, 0.2)} />
        <Say x={1260} y={335} start={L(2, 0.5)} size={42} w={620}>divisors of 5 lie in 1 … 5: 1, 5</Say>
        <Ex x={1260} y={450} tex={T`2^{a-3}k \ge 2^{a-3}d(k)`} size={48} start={L(3, 0.1)} />
        <Ex x={1260} y={530} tex={T`>\ (a+1)\,d(k)\quad (a\ge 6)`} size={48} start={L(3, 0.3)} />
        <Say x={1260} y={610} start={L(3, 0.4)} size={52} color={C.red} weight={900}>no more solutions <Xx /></Say>
        <Ex x={1260} y={700} tex={T`80 + 96 = 176`} size={58} color={C.green} start={L(3, 0.65)} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 430, display: 'flex', justifyContent: 'center', opacity: end, transform: `scale(${0.9 + 0.1 * end})` }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '18px 56px', fontSize: 62, fontWeight: 900 }}>
          Use it when you know a prime that divides n
        </div>
      </div>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ start: number; end: number; letter: string; val: React.ReactNode; good?: boolean; children?: React.ReactNode }> = ({ start, end, letter, val, good, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  const col = good ? C.green : C.red;
  return (
    <div style={{ position: 'absolute', left: 260, top: 130, width: 1400, height: 660, background: C.card, border: `6px solid ${col}`, borderRadius: 36, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      <div style={{ position: 'absolute', left: 36, top: 24, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: col, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ fontSize: 96, fontWeight: 900, color: col }}>{val}</div>
      </div>
      {children}
    </div>
  );
};

const Rel: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 56, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, ...fadeUp(f, start) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = scene.frames;
  const chips = (vals: number[], y: number, t0: number, i: number) =>
    vals.map((v, k) => (
      <div key={v} style={{ position: 'absolute', left: 60 + k * 140, top: y, width: 120, height: 74, textAlign: 'center', lineHeight: '66px', background: C.bg, border: `4px solid ${C.line}`, borderRadius: 18, fontSize: 46, fontWeight: 900, opacity: ease(f, L(i, t0 + k * 0.05), 8) }}>{v}</div>
    ));
  return (
    <>
      <TrapCard start={4} end={L(1, 0)} letter="A" val="80">
        <Rel x={60} y={180} start={L(0, 0.2)}><Tex tex={T`a=3\ \text{no},\ a=4\ \text{gives } 80`} size={58} /></Rel>
        <Rel x={60} y={290} start={L(0, 0.5)} color={C.muted}><Tex tex={T`a=5\ \text{gives } 96`} size={58} color={C.muted} /> <span style={{ fontSize: 46 }}>(missed)</span></Rel>
        <Rel x={60} y={430} start={L(0, 0.65)} color={C.red}>stopped after a = 4 <Xx /></Rel>
      </TrapCard>
      <TrapCard start={L(1, 0)} end={L(2, 0)} letter="B" val="96">
        <Rel x={60} y={180} start={L(1, 0.2)}><Tex tex={T`a=5\ \text{gives } 96`} size={58} /></Rel>
        <Rel x={60} y={290} start={L(1, 0.45)} color={C.muted}><Tex tex={T`a=4\ \text{gives } 80`} size={58} color={C.muted} /> <span style={{ fontSize: 46 }}>(missed)</span></Rel>
        <Rel x={60} y={430} start={L(1, 0.65)} color={C.red}>missed 80 <Xx /></Rel>
      </TrapCard>
      <TrapCard start={L(2, 0)} end={L(4, 0)} letter="C" val={<>128 = 2<sup>7</sup></>}>
        {chips([1, 2, 4, 8, 16, 32, 64, 128], 190, 0.3, 2)}
        <Rel x={60} y={310} start={L(2, 0.75)} color={C.red}><Tex tex={T`d(128) = 8`} size={64} color={C.red} /></Rel>
        <Rel x={60} y={440} start={L(3, 0.25)} color={C.red}><Tex tex={T`8 \times 8 = 64 \ne 128`} size={72} color={C.red} /> <Xx /></Rel>
      </TrapCard>
      <TrapCard start={L(4, 0)} end={L(6, 0.97)} letter="E" val="256">
        <Rel x={60} y={190} start={L(4, 0.15)} color={ORANGE}><Tex tex={T`256 = 16^2`} size={64} color={ORANGE} /> the ceiling, not a solution</Rel>
        {chips([1, 2, 4, 8, 16, 32, 64, 128, 256].slice(0, 9), 290, 0.4, 4).map((c, k) => (k < 9 ? c : null))}
        <Rel x={60} y={420} start={L(4, 0.8)} color={C.red}><Tex tex={T`d(256) = 9`} size={64} color={C.red} /></Rel>
        <Rel x={60} y={540} start={L(5, 0.25)} color={C.red}><Tex tex={T`8 \times 9 = 72 \ne 256`} size={72} color={C.red} /> <Xx /></Rel>
      </TrapCard>
      <TrapCard start={end - 26} end={99999} letter="D" val="176" good>
        <Rel x={60} y={200} start={end - 22} color={C.green}><Tex tex={T`80 + 96 = 176`} size={80} color={C.green} /> <Ck /></Rel>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={150} w={1200} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>Your turn!</Text>
      <Box x={260} y={300} w={1400} start={at(scene, 0, 0.2)} style={{ textAlign: 'center', padding: '50px 0', fontSize: 70, fontWeight: 700, whiteSpace: 'normal' }}>
        Find every <Tex tex="n" size={80} /> with <Mark on={at(scene, 0, 0.6)}><Tex tex={T`n = 4\cdot d(n)`} size={90} /></Mark>
      </Box>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Box x={110} y={250} w={1000} start={4} style={{ textAlign: 'center', padding: '40px 0', fontSize: 60, fontWeight: 700, whiteSpace: 'normal' }}>
      Find every <Tex tex="n" size={64} /> with <Tex tex={T`n = 4\cdot d(n)`} size={72} />
    </Box>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const res = ease(f, L(6, 0), 12);
  return (
    <>
      <div style={{ opacity: 1 - res }}>
        <Ex x={80} y={125} tex={T`n = 2^a \cdot k,\ k\ \text{odd}`} size={54} start={L(0, 0.2)} />
        <Ex x={80} y={205} tex={T`4 \mid n \;\Rightarrow\; a \ge 2`} size={54} start={L(0, 0.65)} />
        <Ex x={80} y={290} tex={T`2^{2}\cdot 2^{a-2}\,k = 4\,(a+1)\,d(k)`} size={50} start={L(1, 0.2)} />
        <Box x={80} y={380} start={L(1, 0.55)} border={C.primary}>
          <div style={{ padding: '0 26px' }}><Tex tex={T`2^{a-2}\cdot k = (a+1)\cdot d(k)`} size={54} /></div>
        </Box>
      </div>
      <div style={{ opacity: res, position: 'absolute', inset: 0 }}>
        <Ex x={80} y={150} tex={T`n = 2^2\cdot 9 = 36`} size={90} color={C.green} start={L(6, 0.1)} />
        <Ex x={80} y={290} tex={T`d(36) = 9\quad(1,2,3,4,6,9,12,18,36)`} size={46} start={L(6, 0.4)} />
        <Ex x={80} y={380} tex={T`4 \times 9 = 36`} size={80} color={C.green} start={L(6, 0.6)} />
        <div style={{ position: 'absolute', left: 560, top: 400, fontSize: 80, ...fadeUp(f, L(6, 0.7)) }}><Ck /></div>
      </div>
      {/* a = 2 */}
      <Ex x={980} y={125} tex={T`a=2:\ k = 3\,d(k)\;\Rightarrow\; 3\mid k`} size={50} start={L(2, 0.15)} />
      <Ex x={980} y={205} tex={T`k \le 3\cdot 2\sqrt k \;\Rightarrow\; k \le 36`} size={50} start={L(2, 0.55)} />
      {[[3, '3 vs 6', false], [9, '9 = 9', true], [15, '15 vs 12', false], [21, '21 vs 12', false], [27, '27 vs 12', false], [33, '33 vs 12', false]].map(([k, v, ok], i) => (
        <VChip key={k as number} x={980 + (i % 3) * 300} y={285 + Math.floor(i / 3) * 150} w={285} label={`k = ${k}`} tex={(v as string).replace(' vs ', T`\ \text{vs}\ `)} ok={ok as boolean} start={L(3, 0.1 + i * 0.1)} />
      ))}
      {/* bottom band: a = 3, 4, >= 5 */}
      <Box x={60} y={600} w={560} h={170} start={L(4, 0.1)}>
        <div style={{ padding: '10px 24px', fontSize: 46, fontWeight: 900 }}>a = 3
          <div><Tex tex={T`k = 2\,d(k)`} size={52} /> even <Xx /></div>
        </div>
      </Box>
      <Box x={650} y={600} w={600} h={170} start={L(5, 0.1)}>
        <div style={{ padding: '6px 24px', fontSize: 40, fontWeight: 900 }}>a = 4: <Tex tex={T`4k = 5\,d(k) \Rightarrow 5 \mid k`} size={38} />
          <div><Tex tex={T`k \le 6,\ k = 5:\ 20 \,\text{vs}\, 10`} size={38} /> <Xx /></div>
        </div>
      </Box>
      <Box x={1280} y={600} w={580} h={170} start={L(5, 0.6)}>
        <div style={{ padding: '10px 24px', fontSize: 46, fontWeight: 900 }}>a ≥ 5
          <div><Tex tex={T`2^{a-2} > a+1`} size={50} />, 8 &gt; 6 <Xx /></div>
        </div>
      </Box>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = 1 - ease(f, L(2, 0.02), 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Box x={210} y={150} w={1500} start={L(0, 0.1)} border={C.primary} style={{ textAlign: 'center', padding: '36px 40px', fontSize: 66, fontWeight: 900, whiteSpace: 'normal', boxSizing: 'border-box' }}>
          Split off the <span style={{ color: C.primary }}>prime you know divides n</span>, then <span style={{ color: C.violet }}>compare sizes</span>
        </Box>
        <Say x={0} y={420} center start={L(1, 0.15)} size={58} color={C.ink} weight={900}>
          <Tex tex="d(n)" size={62} /> grows slowly → only small cases survive
        </Say>
        {range(4).map((i) => {
          const a = 3 + i * 2;
          const l = 2 ** (a - 3), r = a + 1;
          const g = ease(f, L(1, 0.4 + i * 0.1), 14);
          return (
            <React.Fragment key={a}>
              <div style={{ position: 'absolute', left: 520, top: 540 + i * 62, width: l * 6 * g, height: 40, background: l > r ? C.green : C.primary, borderRadius: 10 }} />
              <div style={{ position: 'absolute', left: 1000, top: 540 + i * 62, width: r * 8 * g, height: 40, background: C.blue, borderRadius: 10 }} />
            </React.Fragment>
          );
        })}
      </div>
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={L(2, 0.25)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ceiling': Ceiling,
  'sol1-cut': Cut,
  'sol1-list': List,
  answer: Answ,
  'sol2-split': Split,
  'sol2-cases': Cases,
  'sol2-big': Big,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

void clamp;
void Audio;
void Sequence;
export type { Scene };

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pattern n = 8 × d(n) with the 80 example and two open rows; no 96, no 176, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span style={{ color: C.violet }}>ALL</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, background: C.card, borderRadius: 40, padding: '24px 20px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`n=8\!\times\! d(n)`} size={92} /></div>
      <div style={{ fontSize: 70, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}><Tex tex={T`80 = 8 \times 10`} size={70} color={C.green} /> ✓</div>
      <Tex tex={T`?\, = 8 \times \,?`} size={70} color="#b3b9c7" />
      <div style={{ fontSize: 70, fontWeight: 900, color: '#d3d7e0', lineHeight: 0.8 }}>…</div>
    </div>
  </ThumbFrame>
);
