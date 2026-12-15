import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-15-times-six-double-divisors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const TWO = '#0cc281'; // twos = green
const THREE = '#7b61ff'; // threes = purple
const GM = '#888888'; // m = grey
const g2 = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const v3 = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const gm = (s: string) => T`\textcolor{#888888}{${s}}`;
const GREEN_SOFT = 'rgba(33, 196, 93, 0.20)';
const TWO_SOFT = 'rgba(12, 194, 129, 0.22)';
const THREE_SOFT = 'rgba(123, 97, 255, 0.20)';
const CHOICES = ['47', '55', '66', '83', '138'];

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

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; size?: number; left?: number; width?: number; gap?: number }> = ({ y, start, size = 60, left = 0, width = 1920, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left, width, top: y, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 22, padding: '12px 34px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** The divisor grid of 2^a * 3^b: columns = powers of 2 (green), rows = powers of 3 (purple). Cells pop one by one. */
const DGrid: React.FC<{
  x: number; y: number; nc: number; nr: number; s?: number; g?: number; labels?: boolean; op?: number;
  start: (i: number, j: number) => number;
  colStart?: (i: number) => number;
  rowStart?: (j: number) => number;
  tint?: (i: number, j: number) => string | undefined;
}> = ({ x, y, nc, nr, s = 110, g = 14, labels = true, op = 1, start, colStart = () => -999, rowStart = () => -999, tint }) => {
  const f = useCurrentFrame();
  const hs = labels ? Math.round(s * 0.7) : 0;
  return (
    <div style={{ opacity: op }}>
      {labels && range(nc).map((i) => {
        const a = ease(f, colStart(i), 8);
        return <div key={`c${i}`} style={{ position: 'absolute', left: x + hs + i * (s + g), top: y, width: s, height: hs - g, textAlign: 'center', fontSize: s * 0.5, fontWeight: 900, color: TWO, opacity: a, lineHeight: `${hs - g}px` }}>{2 ** i}</div>;
      })}
      {labels && range(nr).map((j) => {
        const a = ease(f, rowStart(j), 8);
        return <div key={`r${j}`} style={{ position: 'absolute', left: x, top: y + hs + j * (s + g), width: hs - g, height: s, textAlign: 'center', fontSize: s * 0.5, fontWeight: 900, color: THREE, opacity: a, lineHeight: `${s}px` }}>{3 ** j}</div>;
      })}
      {range(nr).flatMap((j) =>
        range(nc).map((i) => {
          const sc = pop(f, start(i, j), 30);
          if (sc <= 0.01) return null;
          return (
            <div key={`${i}-${j}`} style={{ position: 'absolute', left: x + hs + i * (s + g), top: y + hs + j * (s + g), width: s, height: s, boxSizing: 'border-box', background: tint?.(i, j) ?? C.card, border: `4px solid ${C.line}`, borderRadius: s * 0.2, textAlign: 'center', lineHeight: `${s - 8}px`, fontSize: s * 0.47, fontWeight: 900, color: C.ink, transform: `scale(${sc})`, opacity: Math.min(1, sc * 2) }}>
              {labels ? 2 ** i * 3 ** j : ''}
            </div>
          );
        }),
      )}
    </div>
  );
};

const Dn: React.FC<{ tex: string; size: number }> = ({ tex, size }) => <Tex tex={tex} size={size} />;

const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; q?: boolean }> = ({ x, y, w, size, start, q = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div>Let <Dn tex="d(n)" size={size} /> be the number of positive divisors of <Dn tex="n" size={size} />.</div>
      {q && (
        <div style={{ marginTop: 14 }}>
          For how many positive integers <Dn tex={T`n \le 1000`} size={size} /> is <span style={{ whiteSpace: 'nowrap' }}><Dn tex={T`d(6n) = 2\,d(n)`} size={size} /></span>?
        </div>
      )}
    </div>
  );
};

// ---------- intro ----------

const GX = 700, GY = 130;
const House: React.FC<{ x: number; y: number; num: string; op?: number }> = ({ x, y, num, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 290, opacity: op }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 300, height: 110, background: C.blue, clipPath: 'polygon(50% 0, 100% 100%, 0 100%)' }} />
    <div style={{ position: 'absolute', left: 30, top: 110, width: 240, height: 170, background: C.card, border: `6px solid ${C.blue}`, borderTop: 'none', borderRadius: '0 0 18px 18px', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: 70, top: 150, width: 160, height: 84, background: C.amber, borderRadius: 16, textAlign: 'center', lineHeight: '84px', fontSize: 66, fontWeight: 900, color: '#fff' }}>{num}</div>
  </div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0, 0.4);
  const sw = ease(f, L1 + 4, 10);
  // new pieces in order: column header 8, cells 8 & 24, row header 9, cells 9, 18, 36, 72
  const t0 = L1 + 10;
  const newCell = (i: number, j: number) => {
    if (i < 3 && j < 2) return -999;
    const order = i === 3 && j < 2 ? 1 + j : 3 + (i + (j === 2 ? 0 : 0));
    return t0 + order * 7;
  };
  const tint = (i: number, j: number) => (j === 2 ? THREE_SOFT : i === 3 ? TWO_SOFT : undefined);
  const b1 = pop(f, at(scene, 0, 0.3), 30);
  const b2 = pop(f, at(scene, 0, 0.85), 30);
  const x2 = pop(f, at(scene, 0, 0.93), 30);
  return (
    <>
      <House x={130} y={200} num="12" op={1 - sw} />
      <House x={130} y={200} num="72" op={sw} />
      <div style={{ position: 'absolute', left: 130, width: 300, top: 515, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>House number</div>
      {/* ×6 arrow */}
      <div style={{ position: 'absolute', left: 440, top: 270, width: 230, textAlign: 'center', opacity: ease(f, L1 + 2, 8), fontSize: 96, fontWeight: 900, color: THREE }}>×6</div>
      <svg width={230} height={60} style={{ position: 'absolute', left: 440, top: 390, opacity: ease(f, L1 + 2, 8) }}>
        <path d="M 10 30 L 200 30" stroke={THREE} strokeWidth={10} strokeLinecap="round" strokeDasharray={190} strokeDashoffset={190 * (1 - ease(f, L1 + 2, 14))} />
        <path d="M 170 6 L 205 30 L 170 54" stroke={THREE} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <DGrid
        x={GX} y={GY} nc={4} nr={3}
        start={(i, j) => newCell(i, j)}
        colStart={(i) => (i < 3 ? -999 : t0)}
        rowStart={(j) => (j < 2 ? -999 : t0 + 3 * 7)}
        tint={tint}
      />
      {b1 > 0 && (
        <div style={{ position: 'absolute', left: 520, top: 690, width: 380, textAlign: 'center', background: C.card, border: `5px solid ${C.blue}`, borderRadius: 26, padding: '8px 0', fontSize: 62, fontWeight: 900, transform: `scale(${b1})` }}>
          <Tex tex="d(12)=6" size={62} />
        </div>
      )}
      {x2 > 0 && (
        <div style={{ position: 'absolute', left: 925, top: 685, width: 100, height: 100, borderRadius: '50%', background: C.primary, color: '#fff', textAlign: 'center', lineHeight: '100px', fontSize: 52, fontWeight: 900, transform: `scale(${x2})` }}>×2</div>
      )}
      {b2 > 0 && (
        <div style={{ position: 'absolute', left: 1050, top: 690, width: 420, textAlign: 'center', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 26, padding: '8px 0', fontSize: 62, fontWeight: 900, transform: `scale(${b2})` }}>
          <Tex tex="d(72)=12" size={62} />
        </div>
      )}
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
      <div style={{ position: 'absolute', left: 210, top: 200, width: 1500, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.05)) }}>
        Let <Dn tex="d(n)" size={58} /> be the number of positive divisors of <Dn tex="n" size={58} />.
      </div>
      <div style={{ position: 'absolute', left: 210, top: 360, width: 1500, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        For how many positive integers <Dn tex={T`n \le 1000`} size={58} /> is <span style={{ whiteSpace: 'nowrap' }}><Mark on={at(scene, 1, 0.6)}><Dn tex={T`d(6n) = 2\,d(n)`} size={62} /></Mark></span>?
      </div>
      <ChoiceRow y={620} start={(i) => at(scene, 2, 0.12 + i * 0.16)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = pop(f, at(scene, 1, 0.12), 30);
  return (
    <>
      <Box x={260} y={150} w={1400} start={4} style={{ textAlign: 'center', padding: '24px 0', fontSize: 100, fontWeight: 900 }}>
        <Tex tex="d(" size={100} />
        <Mark on={at(scene, 0, 0.1)}><Tex tex="6n" size={100} /></Mark>
        <Tex tex=")=" size={100} />
        <Mark on={at(scene, 0, 0.35)}><Tex tex={T`2\cdot d(n)`} size={100} /></Mark>
      </Box>
      <Say x={0} y={380} center start={at(scene, 0, 0.5)} size={68} color={C.ink} weight={900}>
        ×6 <span style={{ color: C.muted }}>⇒</span> <span style={{ color: C.primary }}>divisor count ×2</span>
      </Say>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 330, top: 520, background: GREEN_SOFT, border: `6px solid ${C.green}`, borderRadius: 30, padding: '8px 36px', fontSize: 70, fontWeight: 900, transform: `scale(${chip})`, whiteSpace: 'nowrap' }}>
          n = 12 <Ck /> <span style={{ color: C.muted, fontSize: 56 }}>(6 → 12)</span>
        </div>
      )}
      <Say x={0} y={690} center start={at(scene, 1, 0.45)} size={72} color={C.ink} weight={900}>
        <Mark on={at(scene, 1, 0.55)}><Tex tex={T`n \le 1000`} size={80} /></Mark> <span style={{ color: C.muted, fontSize: 56 }}>count every n</span>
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

// ---------- Solution 1: setup ----------

/** d(m) with an optional grey "same" box that fades in at `on`. */
const DmBox: React.FC<{ on: number; size: number }> = ({ on, size }) => {
  const f = useCurrentFrame();
  const a = ease(f, on, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-block', margin: '0 6px', padding: '0 14px', border: `5px solid rgba(136,136,136,${a})`, borderRadius: 18, background: `rgba(136,136,136,${0.12 * a})` }}>
      <Tex tex="d(m)" size={size} color={GM} />
      <span style={{ position: 'absolute', left: '100%', top: 8, marginLeft: 18, fontSize: 42, fontWeight: 900, color: GM, opacity: a }}>same</span>
    </span>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={110} y={118} color={THREE} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Split n: twos · threes · the rest</Pill>
      <Ex x={0} y={172} center tex={T`n = ${g2('2^{a}')}\cdot ${v3('3^{b}')}\cdot ${gm('m')}`} size={70} start={L(1, 0.35)} />
      <Say x={0} y={268} center start={L(1, 0.7)} size={38} color={GM}>m has no factor 2 and no factor 3</Say>
      {/* pickers */}
      {[
        { x: 190, t: 'power of 2', c: TWO, tex: g2('a+1') },
        { x: 750, t: 'power of 3', c: THREE, tex: v3('b+1') },
        { x: 1310, t: 'divisor of m', c: GM, tex: gm('d(m)') },
      ].map((p, i) => (
        <React.Fragment key={p.t}>
          <Box x={p.x} y={325} w={420} h={80} border={p.c} start={L(2, 0.15 + i * 0.25)} style={{ textAlign: 'center', fontSize: 44, fontWeight: 900, lineHeight: '68px', color: p.c }}>{p.t}</Box>
          <div style={{ position: 'absolute', left: p.x, width: 420, top: 415, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, L(3, 0.1 + i * 0.12)) }}>
            <Tex tex={p.tex} size={58} />
          </div>
        </React.Fragment>
      ))}
      <Say x={620} y={415} start={L(3, 0.3)} size={60} color={C.ink} w={100}>×</Say>
      <Say x={1180} y={415} start={L(3, 0.45)} size={60} color={C.ink} w={100}>×</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 500, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, L(3, 0.65)) }}>
        <Tex tex={T`d(n)=(a+1)(b+1)`} size={64} />
        <DmBox on={L(5, 0.15)} size={64} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 598, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, L(4, 0.05)) }}>
        <Tex tex={T`6n=${g2('2^{a+1}')}\cdot ${v3('3^{b+1}')}\cdot ${gm('m')}`} size={60} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 678, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, L(4, 0.5)) }}>
        <Tex tex={T`d(6n)=(a+2)(b+2)`} size={64} />
        <DmBox on={L(5, 0.15)} size={64} />
      </div>
      <Say x={0} y={780} center start={L(5, 0.5)} size={46} color={C.ink} weight={900}>only the <span style={{ color: TWO }}>2s</span> and <span style={{ color: THREE }}>3s</span> can double it</Say>
    </>
  );
};

// ---------- Solution 1: growth factors ----------

const FACT = ['2', T`\dfrac{3}{2}`, T`\dfrac{4}{3}`, T`\dfrac{5}{4}`, T`\dfrac{6}{5}`];
const ColCard: React.FC<{ k: number; start: number }> = ({ k, start }) => {
  const f = useCurrentFrame();
  const x = 330 + k * 250;
  return (
    <div style={{ position: 'absolute', left: x, top: 225, width: 230, height: 290, background: C.card, border: `5px solid ${k === 0 ? C.line : C.line}`, borderRadius: 24, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, start) }}>
      <div style={{ marginTop: 6 }}><Tex tex={`a=${k}`} size={50} color={TWO} /></div>
      <div style={{ marginTop: 2 }}><Tex tex={`${k + 1}\\to ${k + 2}`} size={46} /></div>
      <div style={{ marginTop: 0 }}><Tex tex={FACT[k]} size={52} color={TWO} /></div>
    </div>
  );
};

const Factors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const zoneA = 1 - ease(f, L(5, 0), 10);
  const grid = 1 - ease(f, L(6, 0), 10);
  return (
    <>
      <Ex x={0} y={98} center tex={T`\text{growth factor of the twos part}=\dfrac{a+2}{a+1}`} size={44} start={4} />
      {['a', 'choices', 'factor'].map((t, i) => (
        <Say key={t} x={50} y={240 + i * 75} start={4} size={36} color={C.muted} w={260}>{t}</Say>
      ))}
      <ColCard k={0} start={L(1, 0.1)} />
      <ColCard k={1} start={L(3, 0.1)} />
      <ColCard k={2} start={L(3, 0.5)} />
      <ColCard k={3} start={L(4, 0.1)} />
      <ColCard k={4} start={L(4, 0.4)} />
      <Say x={1590} y={340} start={L(4, 0.6)} size={44} color={C.muted} w={300}>… smaller ↓</Say>
      {/* zone A */}
      <div style={{ opacity: zoneA }}>
        <Ex x={330} y={540} tex={T`\textcolor{#0cc281}{2}\times(\text{threes factor}>1)>2`} size={54} color={C.red} start={L(2, 0.1)} />
        <Say x={330} y={615} start={L(2, 0.4)} size={52} color={C.red} weight={900}>too much!</Say>
        <Ex x={330} y={690} tex={T`a\ge 1\ \text{ and }\ b\ge 1`} size={64} color={C.ink} start={L(2, 0.65)} />
      </div>
      {/* zone B */}
      <Box x={60} y={520} w={640} h={215} border={C.green} bg={GREEN_SOFT} start={L(5, 0.3)} style={{ textAlign: 'center', paddingTop: 8 }}>
        <Tex tex={T`\dfrac{3}{2}\times\dfrac{4}{3}=2`} size={50} /> <Ck size={1.2} />
        <div style={{ marginTop: 10 }}><Tex tex={T`\tfrac32\times x=2\Rightarrow x=\tfrac43\ (\text{exponent }2)`} size={34} /></div>
      </Box>
      <div style={{ opacity: grid }}>
        <DGrid x={740} y={530} nc={3} nr={2} s={80} g={10} start={(i, j) => L(5, 0.45) + (i + 3 * j) * 4} colStart={() => L(5, 0.45)} rowStart={() => L(5, 0.45)} />
        <Ex x={1130} y={525} tex={T`\textcolor{#0cc281}{\dfrac{4}{3}}`} size={44} start={L(5, 0.7)} />
        <Say x={1230} y={550} start={L(5, 0.7)} size={42} color={TWO} w={600}>3 → 4 columns</Say>
        <Ex x={1130} y={660} tex={T`\textcolor{#7b61ff}{\dfrac{3}{2}}`} size={44} start={L(5, 0.82)} />
        <Say x={1230} y={690} start={L(5, 0.82)} size={42} color={THREE} w={600}>2 → 3 rows</Say>
        <Ex x={60} y={770} tex={T`12=2^{2}\cdot 3^{1}:\ a=2,\ b=1`} size={46} start={L(5, 0.9)} />
      </div>
      <Box x={740} y={535} w={540} h={180} border={C.red} start={L(6, 0.2)} style={{ textAlign: 'center', paddingTop: 10 }}>
        <Tex tex={T`\dfrac{3}{2}\times\dfrac{3}{2}=\dfrac{9}{4}`} size={46} />
        <div style={{ fontSize: 40, fontWeight: 900, color: C.red, marginTop: 2 }}>9/4 &gt; 2: too big <Xx /></div>
      </Box>
      <Box x={1320} y={535} w={540} h={180} border={C.red} start={L(7, 0.2)} style={{ textAlign: 'center', paddingTop: 10 }}>
        <Tex tex={T`\dfrac{4}{3}\times\dfrac{4}{3}=\dfrac{16}{9}`} size={46} />
        <div style={{ fontSize: 40, fontWeight: 900, color: C.red, marginTop: 2 }}>16/9 &lt; 2: too small <Xx /></div>
      </Box>
      <Box x={620} y={745} w={680} h={96} border={C.green} bg={GREEN_SOFT} start={L(8, 0.3)} style={{ textAlign: 'center', paddingTop: 8 }}>
        <Tex tex={T`\{a,\,b\}=\{1,\,2\}`} size={64} />
      </Box>
    </>
  );
};

// ---------- Solution 1: count ----------

const NC: React.FC<{ x: number; y: number; v: number; s?: number; on?: boolean; start: number; faint?: number; color?: string }> = ({ x, y, v, s = 84, on, start, faint = 1, color = C.green }) => {
  const f = useCurrentFrame();
  const sc = pop(f, start, 30);
  if (sc <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', background: on ? color : C.card, color: on ? '#fff' : '#b3b9c7', border: `4px solid ${on ? color : C.line}`, borderRadius: 18, textAlign: 'center', lineHeight: `${s - 8}px`, fontSize: v > 99 ? 38 : 46, fontWeight: 900, transform: `scale(${sc})`, opacity: Math.min(1, sc * 2) * faint }}>
      {v}
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const case1 = 1 - ease(f, L(6, 0), 10);
  const rightA = 1 - ease(f, L(5, 0), 10);
  const stripFaint = 1 - 0.65 * ease(f, L(5, 0), 10);
  const chip = (tx: string, y: number, start: number) => {
    const s = pop(f, start, 30);
    return s > 0 ? (
      <div style={{ position: 'absolute', left: 1500, top: y, width: 360, boxSizing: 'border-box', textAlign: 'center', background: GREEN_SOFT, border: `5px solid ${C.green}`, borderRadius: 24, padding: '6px 0', transform: `scale(${s})`, whiteSpace: 'nowrap' }}>
        <Tex tex={tx} size={64} />
      </div>
    ) : null;
  };
  return (
    <>
      {/* case 1: 12m */}
      <div style={{ opacity: case1 }}>
        <Ex x={80} y={118} tex={T`a=${g2('2')},\ b=${v3('1')}:\quad n = 12m`} size={64} start={L(0, 0.15)} />
        <Ex x={80} y={205} tex={T`12m\le 1000\ \Rightarrow\ m\le 83`} size={60} start={L(1, 0.1)} />
        <Ex x={80} y={282} tex={T`12\times 83=996,\quad 12\times 84=1008`} size={44} color={C.muted} start={L(1, 0.5)} />
        <Ex x={80} y={350} tex={T`m=2:\ 24=2^{3}\cdot 3\ \to\ a\ \text{changes}`} size={46} color={C.red} start={L(2, 0.2)} />
        {/* strip 1..18 */}
        {range(18).map((k) => {
          const v = k + 1;
          const on = v % 2 === 1 && v % 3 !== 0;
          return <NC key={v} x={80 + (k % 6) * 92} y={440 + Math.floor(k / 6) * 92} v={v} on={on} start={L(3, 0.05 + k * 0.04)} faint={stripFaint} />;
        })}
        <div style={{ opacity: rightA }}>
          <Ex x={730} y={440} tex={T`6k\pm 1`} size={80} color={C.green} start={L(3, 0.6)} />
          {range(3).map((r) => (
            <React.Fragment key={r}>
              <svg width={30} height={80} style={{ position: 'absolute', left: 640, top: 442 + r * 92, opacity: ease(f, L(4, 0.1 + r * 0.15), 10) }}>
                <path d="M 4 4 Q 24 4 24 24 L 24 56 Q 24 76 4 76" fill="none" stroke={C.green} strokeWidth={6} strokeLinecap="round" />
              </svg>
              <Say x={680} y={450 + r * 92} start={L(4, 0.1 + r * 0.15)} size={52} color={C.green} weight={900} w={60}>2</Say>
            </React.Fragment>
          ))}
          <Say x={730} y={560} start={L(4, 0.55)} size={46} color={C.ink} w={700}>2 per block of 6</Say>
        </div>
        {/* L5: 13 blocks to 78, plus the tail */}
        <Box x={730} y={440} w={250} h={84} border={C.line} start={L(5, 0.1)} style={{ textAlign: 'center', fontSize: 46, fontWeight: 900, lineHeight: '74px' }}>1 … 78</Box>
        <Ex x={1010} y={440} tex={T`13\times 2=26`} size={64} start={L(5, 0.25)} />
        {[79, 80, 81, 82, 83].map((v, k) => (
          <NC key={v} x={730 + k * 92} y={560} v={v} on={v === 79 || v === 83} start={L(5, 0.45 + k * 0.05)} />
        ))}
        <Ex x={730} y={680} tex={T`26+2=\mathbf{28}`} size={80} color={C.green} start={L(5, 0.75)} />
      </div>
      {chip(T`12m:\ 28`, 130, L(5, 0.8))}
      {/* case 2: 18m */}
      <Ex x={80} y={118} tex={T`a=${g2('1')},\ b=${v3('2')}:\quad n = 18m`} size={64} start={L(6, 0.1)} />
      <Ex x={80} y={205} tex={T`18m\le 1000\ \Rightarrow\ m\le 55`} size={60} start={L(6, 0.4)} />
      <Ex x={80} y={282} tex={T`18\times 55=990,\quad 18\times 56=1008`} size={44} color={C.muted} start={L(6, 0.65)} />
      <Box x={80} y={400} w={250} h={84} border={C.line} start={L(7, 0.1)} style={{ textAlign: 'center', fontSize: 46, fontWeight: 900, lineHeight: '74px' }}>1 … 54</Box>
      <Ex x={360} y={400} tex={T`9\times 2=18`} size={64} start={L(7, 0.25)} />
      <NC x={80} y={530} v={55} on start={L(7, 0.5)} />
      <Say x={190} y={545} start={L(7, 0.5)} size={46} color={C.ink} w={500}>55 = 54 + 1</Say>
      <Ex x={80} y={650} tex={T`18+1=\mathbf{19}`} size={80} color={C.green} start={L(7, 0.75)} />
      {chip(T`18m:\ 19`, 250, L(7, 0.8))}
    </>
  );
};

// ---------- answer ----------

const Answ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Box x={310} y={135} w={640} start={at(scene, 0, 0.02)} border={TWO} style={{ textAlign: 'center', padding: '10px 0' }}>
        <Tex tex={T`12m:\ ${g2('2^{2}')}\cdot ${v3('3^{1}')}`} size={56} />
      </Box>
      <Box x={970} y={135} w={640} start={at(scene, 0, 0.12)} border={THREE} style={{ textAlign: 'center', padding: '10px 0' }}>
        <Tex tex={T`18m:\ ${g2('2^{1}')}\cdot ${v3('3^{2}')}`} size={56} />
      </Box>
      <Say x={0} y={265} center start={at(scene, 0, 0.2)} size={54} color={C.ink} weight={900}>different exponents → <span style={{ color: C.red }}>no overlap</span></Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', justifyContent: 'center', gap: 40, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, at(scene, 0, 0.45))}><Tex tex={T`28 + 19 =`} size={150} /></div>
        <div style={fadeUp(f, at(scene, 0, 0.75))}><Tex tex={T`47`} size={150} color={C.green} /></div>
      </div>
      <Answer x={-500} y={-500} value="" start={at(scene, 0, 0.9)} chime={CHIME} />
      {(() => { const b = pop(f, at(scene, 0, 0.9), 30); return b > 0 ? <div style={{ position: 'absolute', left: 660, top: 590, width: 600, height: 180, borderRadius: 90, background: C.green, color: '#fff', textAlign: 'center', lineHeight: '180px', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${b})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>A  47</div> : null; })()}
      <Confetti x={960} y={680} start={at(scene, 0, 0.9)} seed={17} />
    </>
  );
};

// ---------- Solution 2: algebra ----------

const Alg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = ease(f, L(4, 0.1), 10) > 0.5;
  const left = done ? T`ab+\cancel{2a}+\cancel{2b}+4` : T`ab+2a+2b+4`;
  const right = done ? T`2ab+\cancel{2a}+\cancel{2b}+2` : T`2ab+2a+2b+2`;
  return (
    <>
      <Pill x={110} y={118} color={THREE} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Let algebra find the exponents</Pill>
      <Ex x={0} y={205} center tex={T`(a+2)(b+2)=2\,(a+1)(b+1)`} size={76} start={L(1, 0.3)} />
      <div style={{ position: 'absolute', right: 1020, width: 800, top: 345, textAlign: 'right', whiteSpace: 'nowrap', ...fadeUp(f, L(2, 0.25)) }}>
        <Tex tex={left} size={64} color={done ? C.red : C.ink} />
      </div>
      <div style={{ position: 'absolute', left: 900, width: 120, top: 345, textAlign: 'center', ...fadeUp(f, L(3, 0.1)) }}>
        <Tex tex="=" size={64} />
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 345, whiteSpace: 'nowrap', ...fadeUp(f, L(3, 0.3)) }}>
        <Tex tex={right} size={64} color={done ? C.red : C.ink} />
      </div>
      <Ex x={0} y={470} center tex={T`ab+4=2ab+2`} size={76} start={L(4, 0.35)} />
      <Box x={760} y={610} w={400} start={L(4, 0.65)} border={C.green} bg={GREEN_SOFT} style={{ textAlign: 'center', padding: '4px 0' }}>
        <Tex tex={T`ab=2`} size={96} />
      </Box>
      <Ex x={0} y={765} center tex={T`\{a,\,b\}=\{1,\,2\}`} size={62} color={C.green} start={L(4, 0.85)} />
    </>
  );
};

// ---------- Solution 2: counting m ----------

const Term: React.FC<{ x: number; y: number; tex: string; label: string; start: number; color?: string }> = ({ x, y, tex, label, start, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 290, textAlign: 'center', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={84} color={color} />
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, lineHeight: 1.15, marginTop: 6 }}>{label}</div>
    </div>
  );
};

const Count2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = (k: number) => 150 + k * 320;
  const pill = ease(f, L(5, 0.25), 12);
  return (
    <>
      <Term x={X(0)} y={120} tex="83" label="all m ≤ 83" start={L(0, 0.6)} />
      <Term x={X(1)} y={120} tex={T`-\,41`} label="even (⌊83/2⌋)" start={L(1, 0.3)} />
      <Term x={X(2)} y={120} tex={T`-\,27`} label="multiples of 3 (⌊83/3⌋)" start={L(1, 0.65)} />
      <Term x={X(3)} y={120} tex={T`+\,13`} label="multiples of 6, removed twice" start={L(2, 0.25)} />
      <Term x={X(4)} y={120} tex={T`=\,28`} label="" start={L(2, 0.75)} color={C.green} />
      <Term x={X(0)} y={380} tex="55" label="all m ≤ 55" start={L(3, 0.1)} />
      <Term x={X(1)} y={380} tex={T`-\,27`} label="even (⌊55/2⌋)" start={L(3, 0.3)} />
      <Term x={X(2)} y={380} tex={T`-\,18`} label="multiples of 3 (⌊55/3⌋)" start={L(3, 0.5)} />
      <Term x={X(3)} y={380} tex={T`+\,9`} label="multiples of 6 (⌊55/6⌋)" start={L(3, 0.7)} />
      <Term x={X(4)} y={380} tex={T`=\,19`} label="" start={L(3, 0.88)} color={C.green} />
      <Ex x={0} y={625} center tex={T`28+19=47`} size={90} color={C.green} start={L(4, 0.35)} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 755, display: 'flex', justifyContent: 'center', opacity: pill, transform: `scale(${0.92 + 0.08 * pill})` }}>
        <div style={{ background: THREE, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 46, fontWeight: 900 }}>Pick it when the fractions are hard to compare</div>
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
    <div style={{ position: 'absolute', left: 260, top: 130, width: 1400, height: 690, background: C.card, border: `6px solid ${col}`, borderRadius: 36, boxShadow: '0 10px 36px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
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
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = scene.frames;
  return (
    <>
      <TrapCard start={4} end={L(3, 0)} letter="D" val="83">
        <Rel x={60} y={150} start={L(0, 0.2)}><Tex tex={T`12m,\ m=1\ldots 83`} size={58} /> <span style={{ color: C.muted, fontSize: 44 }}>83 terms</span></Rel>
        <Rel x={60} y={240} start={L(0, 0.55)} color={C.red}>counts every m, with any factors <Xx /></Rel>
        <Rel x={60} y={330} start={L(1, 0.15)}><Tex tex={T`24=12\times 2=2^{3}\cdot 3`} size={52} /></Rel>
        <Rel x={60} y={410} start={L(1, 0.5)} color={C.red}><Tex tex={T`d(24)=4\times2=8`} size={52} color={C.red} /></Rel>
        <div style={{ position: 'absolute', left: 1000, top: 335 }}>
          <DGrid x={0} y={0} nc={4} nr={2} s={52} g={8} labels={false} start={(i, j) => L(1, 0.5) + (i + 4 * j) * 3} tint={() => TWO_SOFT} />
        </div>
        <Rel x={60} y={500} start={L(2, 0.1)}><Tex tex={T`144=6\times 24=2^{4}\cdot 3^{2}`} size={52} /></Rel>
        <Rel x={60} y={580} start={L(2, 0.5)} color={C.red}><Tex tex={T`d(144)=5\times 3=15\ne 2\times 8=16`} size={52} color={C.red} /></Rel>
        <div style={{ position: 'absolute', left: 1050, top: 470 }}>
          <DGrid x={0} y={0} nc={5} nr={3} s={44} g={6} labels={false} start={(i, j) => L(2, 0.5) + (i + 5 * j) * 2} tint={() => THREE_SOFT} />
        </div>
      </TrapCard>
      <TrapCard start={L(3, 0)} end={L(4, 0)} letter="B" val="55">
        <Rel x={60} y={170} start={L(3, 0.2)}><Tex tex={T`18m,\ m=1\ldots 55`} size={64} /></Rel>
        <Rel x={60} y={290} start={L(3, 0.55)} color={C.red}>forgets the whole <Tex tex="12m" size={60} color={C.red} /> family <Xx /></Rel>
      </TrapCard>
      <TrapCard start={L(4, 0)} end={L(6, 0)} letter="E" val="138">
        <Rel x={60} y={170} start={L(4, 0.2)}><Tex tex={T`83+55=138`} size={80} /></Rel>
        <Rel x={60} y={290} start={L(4, 0.6)} color={C.red}>any <Tex tex="m" size={60} color={C.red} />, no rule on it <Xx /></Rel>
        <Rel x={60} y={420} start={L(5, 0.2)}><Tex tex={T`36=12\times 3=18\times 2`} size={64} /></Rel>
        <Rel x={60} y={530} start={L(5, 0.55)} color={C.red}>in both lists: counted twice <Xx /></Rel>
      </TrapCard>
      <TrapCard start={L(6, 0)} end={99999} letter="C" val="66">
        <Rel x={60} y={190} start={L(6, 0.3)}>every n that works is in one of two lists</Rel>
        <Rel x={60} y={320} start={L(6, 0.6)} color={C.green}><Tex tex={T`28+19=47`} size={96} color={C.green} /></Rel>
        <Rel x={60} y={480} start={L(6, 0.8)} color={C.red}>too many <Xx /></Rel>
      </TrapCard>
      <div style={{ display: 'none' }}>{end}</div>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={150} w={1200} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, 0)}>Your turn!</Text>
      <Box x={260} y={300} w={1400} start={at(scene, 0, 0.2)} style={{ textAlign: 'center', padding: '50px 0', fontSize: 66, fontWeight: 700, whiteSpace: 'normal' }}>
        For how many <Tex tex={T`n\le 1000`} size={72} /> is
        <div style={{ marginTop: 14 }}><Mark on={at(scene, 0, 0.6)}><Tex tex={T`d(10n)=2\,d(n)`} size={96} /></Mark> ?</div>
      </Box>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Box x={110} y={250} w={1000} start={4} style={{ textAlign: 'center', padding: '40px 0', fontSize: 56, fontWeight: 700, whiteSpace: 'normal' }}>
      For how many <Tex tex={T`n\le 1000`} size={62} /> is
      <div style={{ marginTop: 10 }}><Tex tex={T`d(10n)=2\,d(n)`} size={80} /> ?</div>
    </Box>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const FIVE = C.amber;
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  void f;
  return (
    <>
      <Ex x={80} y={118} tex={T`10=${g2('2')}\cdot\textcolor{#f59f0a}{5}`} size={60} start={L(0, 0.1)} />
      <Ex x={80} y={200} tex={T`n=${g2('2^{a}')}\cdot\textcolor{#f59f0a}{5^{b}}\cdot ${gm('m')}`} size={64} start={L(0, 0.4)} />
      <Ex x={80} y={285} tex={T`ab=2`} size={72} color={C.green} start={L(0, 0.7)} />
      <Ex x={80} y={385} tex={T`n=20m,\quad m\le 50`} size={60} start={L(1, 0.1)} />
      <Ex x={80} y={465} tex={T`n=50m,\quad m\le 20`} size={60} start={L(1, 0.5)} />
      {range(10).map((k) => {
        const v = k + 1;
        return <NC key={v} x={80 + k * 104} y={590} s={92} v={v} on={[1, 3, 7, 9].includes(v)} start={L(2, 0.05 + k * 0.05)} />;
      })}
      <Say x={80} y={700} start={L(2, 0.7)} size={46} color={C.green} weight={900} w={900}>no 2, no 5: four per block of 10</Say>
      <Ex x={1060} y={130} tex={T`5\times 4=20`} size={72} start={L(3, 0.1)} />
      <Ex x={1060} y={240} tex={T`2\times 4=8`} size={72} start={L(3, 0.35)} />
      <Ex x={1060} y={370} tex={T`20+8=\mathbf{28}`} size={96} color={C.green} start={L(3, 0.7)} />
      <ChimeAt start={L(3, 0.92)} />
    </>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => {
  // Reuses Answer's chime sequence without the badge: a zero-size answer placed off screen would still show, so just a seq.
  return <Answer x={-500} y={-500} value="" start={start} chime={CHIME} />;
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = 1 - ease(f, L(2, 0.02), 10);
  const grow = ease(f, L(0, 0.5), 10);
  const cellStart = (i: number, j: number) => (i < 3 && j < 2 ? -999 : L(0, 0.55) + (i === 3 ? j : 2 + i) * 5);
  return (
    <>
      <div style={{ opacity: out }}>
        <Box x={210} y={130} w={1500} start={L(0, 0.1)} border={C.primary} style={{ textAlign: 'center', padding: '30px 40px', fontSize: 62, fontWeight: 900, whiteSpace: 'normal', boxSizing: 'border-box' }}>
          ×6 only touches the <span style={{ color: TWO }}>2s</span> and the <span style={{ color: THREE }}>3s</span>
        </Box>
        <DGrid x={800} y={320} nc={4} nr={3} s={78} g={10} labels={false} start={cellStart} tint={(i, j) => (i === 3 ? TWO_SOFT : j === 2 ? THREE_SOFT : undefined)} />
        <div style={{ position: 'absolute', left: 1180, width: 300, top: 410, fontSize: 52, fontWeight: 900, color: C.muted, opacity: grow }}>+1 column, +1 row</div>
        <Ex x={0} y={600} center tex={T`ab=2`} size={100} color={C.green} start={L(1, 0.2)} />
        <Say x={0} y={730} center start={L(1, 0.45)} size={50} color={C.ink} weight={900}>count the leftover <span style={{ color: GM }}>m</span> carefully</Say>
      </div>
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
      <Confetti x={960} y={380} start={L(2, 0.25)} seed={9} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-factors': Factors,
  'sol1-count': Count,
  answer: Answ,
  'sol2-algebra': Alg,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

void FIVE;

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 12-grid -> ×6 -> 72-grid with badges 6 and 12; no answer, no choices.
const TCell: React.FC<{ v: number; tint?: string; s: number }> = ({ v, tint, s }) => (
  <div style={{ width: s, height: s, boxSizing: 'border-box', background: tint ?? C.card, border: `4px solid ${C.line}`, borderRadius: 14, textAlign: 'center', lineHeight: `${s - 8}px`, fontSize: s * 0.44, fontWeight: 900 }}>{v}</div>
);
const TGrid: React.FC<{ nc: number; nr: number; s?: number }> = ({ nc, nr, s = 54 }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${nc}, ${s}px)`, gap: 8 }}>
    {range(nr).flatMap((j) => range(nc).map((i) => <TCell key={`${i}${j}`} v={2 ** i * 3 ** j} s={s} tint={i === 3 && nc === 4 ? TWO_SOFT : j === 2 ? THREE_SOFT : undefined} />))}
  </div>
);
const Badge: React.FC<{ n: string; col: string }> = ({ n, col }) => (
  <div style={{ marginTop: 18, alignSelf: 'center', background: col, color: '#fff', borderRadius: 999, minWidth: 96, padding: '2px 26px', textAlign: 'center', fontSize: 64, fontWeight: 900 }}>{n}</div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span key="n" style={{ color: C.red }}>83?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: C.card, borderRadius: 40, padding: '26px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <TGrid nc={3} nr={2} />
        <Badge n="6" col={C.blue} />
      </div>
      <div style={{ fontSize: 60, fontWeight: 900, color: THREE, whiteSpace: 'nowrap' }}>×6→</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <TGrid nc={4} nr={3} />
        <Badge n="12" col={C.primary} />
      </div>
    </div>
  </ThumbFrame>
);
