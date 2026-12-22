import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-squares-over-threes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const soft = (hex: string, a = '26') => `${hex}${a}`;
const GC = C.primary; // G (teal)
const TC = C.violet; // T (purple)
const ORANGE = '#f97316';
const PINK = '#e0529c';
const GR = C.green;

const fr = (top: string, bot: string, tc?: string, bc?: string) => T`\dfrac{${tc ? col(tc, top) : top}}{${bc ? col(bc, bot) : bot}}`;

// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, o = 1, align = 'left', style, children,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 56, color, start = 0, o = 1, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; o?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 48, color = C.ink, weight = 800, start = 0, o = 1, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} o={o} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; o?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, o = 1, ring, children, style,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 36px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.amber, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 14);
  return (
    <span style={{ background: `linear-gradient(${soft(color, '66')}, ${soft(color, '66')})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 14, padding: '0 8px', display: 'inline-block', verticalAlign: 'middle' }}>{children}</span>
  );
};

const Tick: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 54, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A green answer pill with a maths value inside. */
const AnswerPill: React.FC<{ x: number; y: number; start: number; tex: string; size?: number }> = ({ x, y, start, tex, size = 80 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '6px 48px', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; o?: number }> = ({ x, y, w, h, start, color = GR, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 22, opacity: p * o, boxSizing: 'border-box' }} />;
};

// ---------- slot layout: term columns sit in fixed x-slots ----------
const SX = (j: number) => 420 + 220 * j;
const SLOT = 220;

type Cell = { tex: string; start?: number; strike?: number; hl?: string; hlOn?: number; pulse?: number; dim?: number };

const SlotRow: React.FC<{
  y: number; label?: string; labelColor?: string; labelStart?: number; size?: number; cells: Cell[]; start?: number; stagger?: number;
  shiftAt?: number; shiftBy?: number; dots?: boolean; plus?: boolean; o?: number; dotsStart?: number; hold?: number; h?: number;
}> = ({ y, label, labelColor, labelStart, size = 56, cells, start = 0, stagger = 6, shiftAt = 1e9, shiftBy = 1, dots = true, plus = true, o = 1, dotsStart, hold = 120, h = 120 }) => {
  const f = useCurrentFrame();
  const sh = shiftBy * SLOT * ease(f, shiftAt, 24);
  const labP = ease(f, labelStart ?? start, 14);
  const n = cells.length;
  const cs = (i: number) => cells[i].start ?? start + i * stagger;
  const dotsAt = dotsStart ?? start + n * stagger;
  const H = h;
  return (
    <>
      {label && labP > 0 && (
        <div style={{ position: 'absolute', left: 40, top: y, width: 340, height: H, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: labP * o, whiteSpace: 'nowrap' }}>
          <Tex tex={label} size={size} color={labelColor} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, top: y, width: 1920, height: H, transform: `translateX(${sh}px)` }}>
        {cells.map((c, i) => {
          const p = ease(f, cs(i), 12) * o;
          const strike = c.strike !== undefined ? ease(f, c.strike, 14) : 0;
          const dim = c.dim !== undefined ? ease(f, c.dim, 12) : 0;
          const hl = c.hl ? ease(f, c.hlOn ?? 0, 12) : 0;
          const pl = c.pulse !== undefined && f >= c.pulse && f < c.pulse + 40 ? 1 + 0.16 * Math.sin(((f - c.pulse) / 40) * Math.PI * 2) ** 2 : 1;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: SX(i) - SLOT / 2 + 4, top: 0, width: SLOT - 8, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: p * (1 - 0.72 * strike) * (1 - 0.8 * dim), transform: `translateY(${(1 - ease(f, cs(i), 12)) * 18}px) scale(${pl})` }}>
                {c.hl && <div style={{ position: 'absolute', top: 4, bottom: 4, left: 36, right: 36, borderRadius: 24, background: soft(c.hl, '30'), border: `5px solid ${c.hl}`, opacity: hl }} />}
                <Tex tex={c.tex} size={size} />
                {strike > 0 && <div style={{ position: 'absolute', left: 12, right: 12, top: H / 2 - 3, height: 7, borderRadius: 4, background: C.red, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
              </div>
              {plus && i < n - 1 && (
                <div style={{ position: 'absolute', left: SX(i) + SLOT / 2 - 30, top: 0, width: 60, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, cs(i + 1), 12) * o * (1 - 0.72 * strike), fontSize: size, fontWeight: 800, color: C.muted }}>+</div>
              )}
            </div>
          );
        })}
        {dots && (
          <>
            {plus && <div style={{ position: 'absolute', left: SX(n - 1) + SLOT / 2 - 30, top: 0, width: 60, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, dotsAt, 12) * o, fontSize: size, fontWeight: 800, color: C.muted }}>+</div>}
            <div style={{ position: 'absolute', left: SX(n) - SLOT / 2, top: 0, width: SLOT, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, dotsAt, 12) * o }}>
              <Tex tex={T`\cdots`} size={size} />
            </div>
          </>
        )}
      </div>
      <div style={{ display: 'none' }}>{hold}</div>
    </>
  );
};

/** Subtraction bar with a small "subtract" tag. */
const Bar: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: y, width: 1360 * p, height: 8, borderRadius: 4, background: C.ink, opacity: 0.8 }} />
    </>
  );
};

/** Top-right facts panel (G = 1/2, T = 3/4 …). */
const Facts: React.FC<{ g?: number; t?: number; tNote?: number }> = ({ g, t, tNote }) => {
  const f = useCurrentFrame();
  if (g === undefined || ease(f, g, 14) <= 0) return null;
  return (
    <Card x={1470} y={90} w={410} start={g} style={{ padding: '10px 28px 14px' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>facts</div>
      <Tex tex={T`${col(GC, 'G')}=${col(GC, '\\dfrac12')}`} size={60} />
      {t !== undefined && ease(f, t, 14) > 0 && (
        <div style={{ opacity: ease(f, t, 14), marginTop: 14, whiteSpace: 'nowrap' }}>
          <Tex tex={T`${col(TC, 'T')}=${col(TC, '\\dfrac34')}`} size={60} />
          {tNote !== undefined && ease(f, tNote, 14) > 0 && <span style={{ fontSize: 44, fontWeight: 900, color: TC, opacity: ease(f, tNote, 14), marginLeft: 14 }}>not S!</span>}
        </div>
      )}
    </Card>
  );
};

// ---------- the question and choices ----------
const CHOICES = [T`\dfrac34`, T`1`, T`\dfrac32`, T`2`, T`3`];

const ChoiceRow: React.FC<{ x: number; y: number; lit: (i: number) => number; size?: number; mark?: (i: number) => { color: string; start: number } | null; neutral?: boolean }> = ({ x, y, lit, size = 56, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((tx, i) => {
        const p = ease(f, lit(i), 10);
        const m = mark?.(i);
        const mp = m ? ease(f, m.start, 12) : 0;
        const colr = m && mp > 0 ? m.color : p > 0.5 ? C.violet : C.line;
        return (
          <div key={i} style={{ background: m && mp > 0.5 ? soft(m.color, '22') : C.card, border: `5px solid ${colr}`, borderRadius: 22, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 14, opacity: 0.35 + 0.65 * p, transform: `scale(${1 + 0.06 * Math.sin(p * Math.PI) + 0.06 * mp})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: m && mp > 0.5 ? m.color : p > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={tx} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QBlock: React.FC<{ x: number; y: number; w: number; size: number; start?: number; genOn?: number; termsOn?: number[] }> = ({ x, y, w, size, start = 0, genOn = 1e9, termsOn = [1e9, 1e9, 1e9, 1e9] }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '22px 40px 34px' }}>
    <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 4 }}>What is the value of the infinite sum?</div>
    <div style={{ whiteSpace: 'nowrap' }}>
      <Tex tex={T`\displaystyle\sum_{n=1}^{\infty}`} size={size} /> <Hl on={genOn} color={C.violet}><Tex tex={T`\dfrac{n^2}{3^n}`} size={size} /></Hl>
    </div>
    <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}>
      <Tex tex={T`=`} size={size} />{' '}
      {[T`\dfrac13`, T`\dfrac49`, T`\dfrac{9}{27}`, T`\dfrac{16}{81}`].map((t, i) => (
        <span key={i}>
          <Hl on={termsOn[i]}><Tex tex={t} size={size} /></Hl>
          <Tex tex={T`+`} size={size} />
        </span>
      ))}
      <Tex tex={T`\cdots`} size={size} />
    </div>
  </Card>
);

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const chip = ease(f, l(0, 0.3), 10);
  const strike = ease(f, l(0, 0.62), 12);
  const tops = (c: string) => [1, 4, 9, 16].map((n) => fr(String(n), ['3', '9', '27', '81'][[1, 4, 9, 16].indexOf(n)], c));
  const sTex = tops(GR);
  const tTex = [1, 2, 3, 4].map((n, i) => fr(String(n), ['3', '9', '27', '81'][i], GR));
  const pulse = l(1, 0.45);
  return (
    <>
      <SlotRow y={330} label={T`S=`} start={-60} stagger={0} dotsStart={-60} cells={sTex.map((tx, i) => ({ tex: tx, start: -60, pulse: pulse + i * 3 }))} size={72} />
      <TexA x={1520} y={345} tex={T`=\,?`} size={80} start={-60} />
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 1180, top: 130, transform: `scale(${0.6 + 0.4 * chip})`, opacity: chip }}>
          <div style={{ position: 'relative', background: soft(C.red, '1c'), border: `6px solid ${C.red}`, borderRadius: 999, padding: '4px 40px', color: C.red, fontSize: 84, fontWeight: 900 }}>
            3/4?
            <div style={{ position: 'absolute', left: 14, right: 14, top: '52%', height: 9, borderRadius: 5, background: C.red, transform: `scaleX(${strike}) rotate(-6deg)`, transformOrigin: 'left' }} />
          </div>
        </div>
      )}
      <div style={{ opacity: 0.6 }}>
        <SlotRow y={560} label={T`${col(TC, 'T')}=`} start={l(1, 0.05)} stagger={5} size={64} cells={tTex.map((tx, i) => ({ tex: tx, pulse: pulse + i * 3 }))} />
        <TexA x={1520} y={578} tex={T`=${col(TC, '\\dfrac34')}`} size={72} start={l(1, 0.35)} />
      </div>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QBlock x={110} y={140} w={1300} size={68} start={0} genOn={l(3, 0.45)} termsOn={[l(2, 0.15), l(2, 0.38), l(2, 0.58), l(2, 0.78)]} />
      <ChoiceRow x={110} y={675} size={60} lit={(i) => l(4, 0.06 + i * 0.17)} />
    </>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g0 = ease(f, l(0, 0.35), 12) > 0;
  const g1 = ease(f, l(1, 0.35), 12) > 0;
  const tops = [1, 4, 9, 16];
  const bots = [3, 9, 27, 81];
  const cells = tops.map((t, i) => ({
    tex: fr(String(t), String(bots[i]), g0 ? GR : undefined, g1 ? TC : undefined),
    start: -40,
  }));
  return (
    <>
      <SlotRow y={300} start={-40} stagger={0} dotsStart={-40} cells={cells} size={72} />
      {tops.map((_, i) => (
        <Abs key={i} x={SX(i) - 100} y={190} w={200} align="center" start={l(0, 0.3 + 0.12 * i)}>
          <Tex tex={`${i + 1}^2`} size={64} color={GR} />
        </Abs>
      ))}
      {bots.map((_, i) => (
        <Abs key={i} x={SX(i) - 100} y={450} w={200} align="center" start={l(1, 0.3 + 0.1 * i)}>
          <Tex tex={`3^{${i + 1}}`} size={64} color={TC} />
        </Abs>
      ))}
      {range(3).map((i) => (
        <Abs key={i} x={SX(i) + 20} y={456} w={180} align="center" start={l(1, 0.6 + 0.1 * i)} style={{ fontSize: 56, fontWeight: 900, color: TC }}>
          ×3
        </Abs>
      ))}
      <Txt x={420} y={590} size={56} color={TC} weight={900} start={l(1, 0.65)}>bottoms grow ×3 each step</Txt>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QBlock x={50} y={130} w={1230} size={58} start={-30} />
    <ChoiceRow x={50} y={660} size={52} lit={() => 0} />
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

// =====================================================================
// s1-warm
// =====================================================================
const Warm: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = [fr('1', '3'), fr('1', '9'), fr('1', '27'), fr('1', '81')];
  const sl = l(1, 0.55);
  const cancel = l(2, 0.45);
  return (
    <>
      <SlotRow y={120} label={T`${col(GC, 'G')}=`} labelStart={l(1, 0.1)} start={l(0, 0.35)} stagger={14} cells={g.map((tx, i) => ({ tex: tx, strike: i > 0 ? cancel : undefined }))} dotsStart={l(0, 0.8)} />
      <SlotRow y={270} label={T`\dfrac{${col(GC, 'G')}}{3}=`} start={l(1, 0.3)} stagger={4} shiftAt={sl} cells={g.slice(1).map((tx) => ({ tex: tx, strike: cancel }))} dotsStart={l(1, 0.4)} />
      <Bar y={405} start={l(2, 0.1)} />
      <SlotRow y={425} label={T`G-\dfrac G3=`} start={l(2, 0.65)} cells={[{ tex: fr('1', '3') }]} dots={false} />
      <TexA x={SX(0) - 100} y={640} tex={T`\dfrac23${col(GC, 'G')}=\dfrac13\;\Rightarrow\;`} size={64} start={l(3, 0.05)} />
      <Abs x={920} y={640} start={l(3, 0.5)}>
        <div style={{ border: `6px solid ${GR}`, borderRadius: 22, padding: '2px 22px', background: soft(GR, '1c') }}>
          <Tex tex={T`${col(GC, 'G')}=\dfrac12`} size={64} />
        </div>
      </Abs>
      <Facts g={l(3, 0.75)} />
    </>
  );
};

// =====================================================================
// s1-shift
// =====================================================================
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const sl = l(1, 0.05);
  const orange = l(3, 0.55);
  const orOn = f >= orange;
  const dc = (s: string) => (orOn ? col(ORANGE, s) : s);
  const p1 = PINK;
  const p2 = C.blue;
  return (
    <>
      <SlotRow y={150} label={T`S=`} start={l(0, 0.15)} stagger={8}
        cells={[fr('1', '3'), fr('4', '9'), fr('9', '27'), fr('16', '81')].map((tx, i) => ({ tex: tx, hl: i === 1 ? p1 : i === 2 ? p2 : undefined, hlOn: i === 1 ? l(1, 0.4) : l(1, 0.75) }))} />
      <SlotRow y={320} label={T`\dfrac S3=`} start={l(0, 0.6)} stagger={5} shiftAt={sl}
        cells={[fr('1', '9'), fr('4', '27'), fr('9', '81')].map((tx, i) => ({ tex: tx, hl: i === 0 ? p1 : i === 1 ? p2 : undefined, hlOn: i === 0 ? l(1, 0.4) : l(1, 0.75) }))} />
      <Bar y={470} start={l(2, 0.05)} />
      <SlotRow y={485} h={70} start={l(2, 0.1)} size={48} plus={false} dots={false}
        cells={[
          { tex: dc('1'), start: l(2, 0.1) },
          { tex: `4{-}1{=}${dc('3')}`, start: l(2, 0.3) },
          { tex: `9{-}4{=}${dc('5')}`, start: l(2, 0.62) },
          { tex: `16{-}9{=}${dc('7')}`, start: l(3, 0.15) },
        ]} />
      <Txt x={1230} y={492} size={52} color={ORANGE} weight={900} start={orange}>odd numbers!</Txt>
      <SlotRow y={580} label={T`\dfrac23S=`} start={l(4, 0.25)} stagger={9}
        cells={[fr('1', '3'), fr('3', '9', ORANGE), fr('5', '27', ORANGE), fr('7', '81', ORANGE)].map((tx) => ({ tex: tx }))} />
      <Facts g={-30} />
    </>
  );
};

// =====================================================================
// s1-split
// =====================================================================
const Split: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={110} y={110} tex={T`n^2-(n-1)^2=2n-1`} size={64} start={l(0, 0.35)} />
      <Txt x={980} y={125} size={52} color={C.muted} start={l(0, 0.6)}>n² → n</Txt>
      <TexA x={110} y={250} tex={T`\dfrac{2n-1}{3^n}=\dfrac{2n}{3^n}-\dfrac{1}{3^n}`} size={64} start={l(1, 0.35)} />
      <TexA x={110} y={440} tex={T`\dfrac23S=2${col(TC, 'T')}-${col(GC, 'G')}`} size={72} start={l(2, 0.35)} />
      <TexA x={110} y={620} tex={T`${col(TC, 'T')}=${col(TC, '\\dfrac13+\\dfrac29+\\dfrac3{27}+\\cdots')}`} size={64} start={l(3, 0.5)} />
      <Facts g={-30} />
    </>
  );
};

// =====================================================================
// s1-t
// =====================================================================
const TScene: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SlotRow y={150} label={T`${col(TC, 'T')}=`} start={l(0, 0.1)} stagger={8}
        cells={[fr('1', '3'), fr('2', '9'), fr('3', '27'), fr('4', '81')].map((tx) => ({ tex: tx }))} />
      <SlotRow y={320} label={T`\dfrac{${col(TC, 'T')}}{3}=`} start={l(0, 0.3)} stagger={5} shiftAt={l(0, 0.55)}
        cells={[fr('1', '9'), fr('2', '27'), fr('3', '81')].map((tx) => ({ tex: tx }))} />
      <Bar y={470} start={l(0, 0.8)} />
      <SlotRow y={485} h={70} start={l(1, 0.05)} size={48} plus={false} dots={false}
        cells={[
          { tex: '1', start: l(0, 0.85) },
          { tex: '2{-}1{=}1', start: l(1, 0.15) },
          { tex: '3{-}2{=}1', start: l(1, 0.4) },
          { tex: '4{-}3{=}1', start: l(1, 0.62) },
        ]} />
      <SlotRow y={575} label={T`\dfrac23${col(TC, 'T')}=`} start={l(1, 0.8)} stagger={6}
        cells={[fr('1', '3'), fr('1', '9'), fr('1', '27'), fr('1', '81')].map((tx) => ({ tex: tx }))} />
      <TexA x={1440} y={610} tex={T`=${col(GC, 'G')}`} size={72} start={l(2, 0.05)} />
      <TexA x={SX(0) - 100} y={730} tex={T`\dfrac23${col(TC, 'T')}=${col(GC, 'G')}=\dfrac12\;\Rightarrow\;${col(TC, 'T')}=${col(TC, '\\dfrac34')}`} size={64} start={l(2, 0.45)} />
      <Facts g={-30} t={l(3, 0.15)} tNote={l(3, 0.4)} />
    </>
  );
};

// =====================================================================
// s1-finish
// =====================================================================
const Finish: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={110} y={160} tex={T`\dfrac23S=2${col(TC, 'T')}-${col(GC, 'G')}`} size={64} start={-30} />
      <TexA x={110} y={330} tex={T`\dfrac23S=2\cdot${col(TC, '\\dfrac34')}-${col(GC, '\\dfrac12')}`} size={72} start={l(0, 0.4)} />
      <TexA x={110} y={510} tex={T`=\dfrac32-\dfrac12=1`} size={72} start={l(1, 0.35)} />
      <AnswerPill x={900} y={520} start={l(2, 0.45)} tex={T`S=\dfrac32`} size={84} />
      <ChoiceRow x={110} y={720} size={50} lit={() => 0} mark={(i) => (i === 2 ? { color: GR, start: l(2, 0.6) } : null)} />
      <Chime start={l(2, 0.92)} />
      <Facts g={-30} t={-30} />
    </>
  );
};

// =====================================================================
// s1-check
// =====================================================================
const TOTALS = [1 / 3, 7 / 9, 10 / 9, 1.3086, 1.4115, 1.4609, 1.4836, 1.4931];
const LABELS = ['0.33', '0.78', '1.11', '1.31', '1.41', '1.46', '1.48', '1.49'];
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const base = 740;
  const U = 300; // px per unit
  const bx = (i: number) => 300 + 170 * i;
  const barStart = (i: number) => (i < 3 ? l(0, 0.05 + 0.12 * i) : l(1, 0.1 + 0.1 * (i - 3)));
  return (
    <>
      <Txt x={560} y={80} size={52} color={C.muted} start={-20}>running total after n terms</Txt>
      <div style={{ position: 'absolute', left: 260, top: base, width: 1500, height: 6, background: C.line }} />
      {/* dashed lines at 1 and 3/2 */}
      {[1, 1.5].map((v) => (
        <div key={v} style={{ position: 'absolute', left: 260, top: base - v * U - 2, width: 1500, borderTop: `6px dashed ${v === 1 ? C.muted : C.violet}`, opacity: 0.8 }} />
      ))}
      <Abs x={1780} y={base - U - 55} start={-20}><Tex tex="1" size={56} color={C.muted} /></Abs>
      <Abs x={1780} y={base - 1.5 * U - 55} start={-20}><Tex tex={T`\dfrac32`} size={56} color={C.violet} /></Abs>
      {TOTALS.map((v, i) => {
        const p = ease(f, barStart(i), 16);
        const h = v * U * p;
        const hot = i === 2;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: bx(i), top: base - h, width: 120, height: h, borderRadius: '14px 14px 0 0', background: hot ? C.amber : C.violet, opacity: 0.9 }} />
            <div style={{ position: 'absolute', left: bx(i), top: base - h + 10, width: 120, textAlign: 'center', fontSize: 44, fontWeight: 800, color: hot ? C.ink : '#fff', opacity: p }}>{LABELS[i]}</div>
            <div style={{ position: 'absolute', left: bx(i), top: base + 12, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: p }}>{i + 1}</div>
          </div>
        );
      })}
      <Abs x={bx(2) + 60 - 140} y={170} w={280} align="center" start={l(0, 0.5)}>
        <div style={{ background: C.card, border: `5px solid ${C.amber}`, borderRadius: 22, padding: '4px 26px' }}>
          <Tex tex={T`\dfrac{10}{9}>1`} size={60} />
        </div>
      </Abs>
    </>
  );
};

// =====================================================================
// s2-rule
// =====================================================================
const RuleCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1250} y={90} w={630} start={start} ring={C.violet} style={{ padding: '10px 30px', textAlign: 'center' }}>
    <div style={{ fontSize: 48, fontWeight: 900, color: C.violet, lineHeight: 1.2 }}>a tail = 1.5 × its first term</div>
  </Card>
);

const Rule: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={110} y={140} tex={T`${col(GC, 'G')}=\dfrac13+\dfrac19+\dfrac1{27}+\cdots=\dfrac12`} size={60} start={l(0, 0.4)} />
      <TexA x={110} y={360} tex={T`\dfrac19+\dfrac1{27}+\dfrac1{81}+\cdots=\dfrac13${col(GC, 'G')}=\dfrac16`} size={60} start={l(1, 0.35)} />
      <Txt x={1000} y={235} size={52} color={TC} weight={900} start={l(1, 0.2)}>↙ each term ÷ 3</Txt>
      <TexA x={110} y={530} tex={T`\dfrac16=1.5\times\dfrac19`} size={64} start={l(2, 0.15)} />
      <TexA x={110} y={690} tex={T`${col(GC, 'G')}=\dfrac12=1.5\times\dfrac13`} size={64} start={l(2, 0.55)} />
      <Tick x={800} y={720} start={l(2, 0.75)} />
      <RuleCard start={l(2, 0.8)} />
    </>
  );
};

// =====================================================================
// s2-t  /  s2-s : staircase grids
// =====================================================================
const CW = 170;
const CH = 120;
const GX = 150;
const GY = 150;
const gcx = (c: number) => GX + CW * c;
const gcy = (r: number) => GY + CH * r;

const GridCell: React.FC<{ r: number; c: number; tex: string; start: number; color?: string; faint?: boolean; glow?: string; glowOn?: number }> = ({ r, c, tex, start, color, faint, glow, glowOn = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const g = glow ? ease(f, glowOn, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: gcx(c) + 4, top: gcy(r) + 4, width: CW - 8, height: CH - 8, borderRadius: 16, boxSizing: 'border-box', border: `4px solid ${g > 0 ? glow : C.line}`, background: g > 0 ? soft(glow!, '28') : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p * (faint ? 0.35 : 1), transform: `scale(${0.8 + 0.2 * p})` }}>
      <Tex tex={tex} size={40} color={color} />
    </div>
  );
};

const ColBand: React.FC<{ c: number; rows: number; start: number; color: string }> = ({ c, rows, start, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: gcx(c) - 2, top: gcy(c) - 2, width: CW + 4, height: (rows - c) * CH + 4, borderRadius: 20, background: soft(color, '22'), border: `5px solid ${color}`, opacity: p, boxSizing: 'border-box' }} />;
};

const DEN = ['3', '9', '27', '81', '243'];

const STairT: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const rowStart = (r: number) => [l(0, 0.55), l(0, 0.8), l(1, 0.5), l(1, 0.75), l(2, 0.0)][r];
  return (
    <>
      <Txt x={500} y={62} size={50} color={C.muted} start={l(0, 0.3)}>row n: n copies of</Txt>
      <TexA x={980} y={30} tex={T`\dfrac1{3^n}`} size={56} start={l(0, 0.3)} />
      {range(5).map((r) =>
        range(r + 1).map((c) => (
          <GridCell key={`${r}-${c}`} r={r} c={c} tex={fr('1', DEN[r])} start={rowStart(r) + c * 3} faint={r === 4}
            glow={c === r && r < 4 ? GC : undefined} glowOn={l(3, 0.1 + 0.15 * r)} />
        ))
      )}
            {range(4).map((c) => (
        <ColBand key={c} c={c} rows={5} start={l(2, 0.25 + 0.18 * c)} color={TC} />
      ))}
      {range(4).map((c) => (
        <Abs key={c} x={gcx(c)} y={gcy(5) + 4} w={CW} align="center" start={l(2, 0.3 + 0.18 * c)} style={{ fontSize: 48, fontWeight: 900, color: TC }}>
          ×1.5
        </Abs>
      ))}
      <TexA x={1090} y={270} tex={T`\dfrac13+\dfrac19+\dfrac1{27}+\cdots=${col(GC, 'G')}`} size={52} start={l(3, 0.3)} />
      <TexA x={1090} y={440} tex={T`${col(TC, 'T')}=\dfrac32\times${col(GC, 'G')}=\dfrac32\times\dfrac12`} size={56} start={l(3, 0.72)} />
      <TexA x={1090} y={590} tex={T`=${col(TC, '\\dfrac34')}`} size={72} start={l(4, 0.2)} />
      <Tick x={1300} y={616} start={l(4, 0.45)} />
      <Txt x={1370} y={620} size={52} color={GR} weight={900} start={l(4, 0.45)}>matches!</Txt>
      <RuleCard start={-30} />
    </>
  );
};

const DotSquare: React.FC<{ x: number; y: number; starts: number[] }> = ({ x, y, starts }) => {
  const f = useCurrentFrame();
  const colors = [C.amber, C.blue, PINK];
  return (
    <>
      {range(3).map((r) =>
        range(3).map((c) => {
          const k = Math.max(r, c);
          const p = ease(f, starts[k], 12);
          return <div key={`${r}${c}`} style={{ position: 'absolute', left: x + c * 86, top: y + r * 86, width: 64, height: 64, borderRadius: '50%', background: colors[k], opacity: p, transform: `scale(${0.4 + 0.6 * p})` }} />;
        })
      )}
    </>
  );
};

const STairS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const GXs = 590;
  const cx = (c: number) => GXs + CW * c;
  const cy = (r: number) => 100 + CH * r;
  const rowStart = (r: number) => l(1, 0.3 + 0.18 * r);
  const faintStart = l(1, 0.85);
  return (
    <>
      <DotSquare x={110} y={190} starts={[l(0, 0.3), l(0, 0.5), l(0, 0.7)]} />
      <TexA x={90} y={470} tex={T`9=${col(C.amber, '1')}+${col(C.blue, '3')}+${col(PINK, '5')}`} size={56} start={l(0, 0.85)} />
      {range(4).map((r) =>
        range(r + 1).map((c) => {
          const d = ['3', '9', '27', '81'][r];
          const hot = c === r;
          const f2 = true;
          return (
            <div key={`${r}-${c}`}>
              <SCell x={cx(c)} y={cy(r)} tex={fr(String(2 * c + 1), d, hot && f2 ? undefined : undefined)} start={rowStart(r) + c * 3} glow={hot ? ORANGE : undefined} glowOn={l(3, 0.1 + 0.12 * r)} />
            </div>
          );
        })
      )}
            {range(4).map((c) => (
        <SBand key={c} x={cx(c)} y={cy(c)} h={(4 - c) * CH} start={l(2, 0.35 + 0.15 * c)} color={TC} />
      ))}
      <Txt x={1330} y={270} size={52} color={TC} weight={900} start={l(2, 0.4)} style={{ whiteSpace: 'normal', width: 540, lineHeight: 1.2 }}>S = 1.5 × top edge</Txt>
      <TexA x={110} y={640} o={1 - ease(f, l(4, 0.1), 10)} tex={T`\dfrac13+\dfrac39+\dfrac5{27}+\cdots=2${col(TC, 'T')}-${col(GC, 'G')}=1`} size={48} start={l(3, 0.55)} />
      <AnswerPill x={110} y={650} start={l(4, 0.3)} tex={T`S=1.5\times1=\dfrac32`} size={56} />
      <Card x={1330} y={380} w={550} start={l(5, 0.1)} style={{ padding: '10px 26px' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.violet }}>Shift &amp; subtract</div>
        <div style={{ fontSize: 46, fontWeight: 800 }}>fast</div>
      </Card>
      <Card x={1330} y={550} w={550} start={l(5, 0.45)} style={{ padding: '10px 26px' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.primary }}>Staircase</div>
        <div style={{ fontSize: 46, fontWeight: 800 }}>shows why</div>
      </Card>
      <RuleCard start={-30} />
    </>
  );
};

const SCell: React.FC<{ x: number; y: number; tex: string; start: number; glow?: string; glowOn?: number }> = ({ x, y, tex, start, glow, glowOn = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const g = glow ? ease(f, glowOn, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x + 4, top: y + 4, width: CW - 8, height: CH - 8, borderRadius: 16, boxSizing: 'border-box', border: `4px solid ${g > 0 ? glow : C.line}`, background: g > 0 ? soft(glow!, '30') : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
      <Tex tex={tex} size={48} />
    </div>
  );
};

const SBand: React.FC<{ x: number; y: number; h: number; start: number; color: string }> = ({ x, y, h, start, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 2, top: y - 2, width: CW + 4, height: h + 4, borderRadius: 20, background: soft(color, '1c'), border: `5px solid ${color}`, opacity: p, boxSizing: 'border-box' }} />;
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ x: number; y: number; w: number; letter: string; start: number; tex: string; note: string; o?: number }> = ({ x, y, w, letter, start, tex, note, o = 1 }) => (
  <Card x={x} y={y} w={w} start={start} o={o} ring={C.red} style={{ padding: '10px 22px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ width: 62, height: 62, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={tex} size={56} />
    </div>
    <div style={{ fontSize: 44, fontWeight: 800, color: C.red, marginTop: 6, whiteSpace: 'nowrap' }}>{note}</div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cardsO = 1 - ease(f, l(5, 0.0), 12);
  const NX = (v: number) => 130 + v * 520; // number line
  const NY = 560;
  const wrong = (i: number) => (i === 2 ? null : { color: C.red, start: [l(0, 0.1), l(2, 0.1), 1e9, l(3, 0.1), l(4, 0.1)][i] });
  return (
    <>
      <ChoiceRow x={110} y={110} size={52} lit={() => 0} mark={wrong} />
      <TrapCard x={50} y={300} w={900} letter="A" start={l(0, 0.3)} o={cardsO} tex={T`\sum\dfrac{n}{3^n}=${col(TC, 'T')}=\dfrac34`} note="lost the square / stopped early" />
      <TrapCard x={980} y={300} w={900} letter="B" start={l(2, 0.2)} o={cardsO} tex={T`\dfrac23S=1`} note="skipped the last step" />
      <TrapCard x={50} y={540} w={900} letter="D" start={l(3, 0.2)} o={cardsO} tex={T`2${col(TC, 'T')}\,{\color{#ef4343}\boxed{+}}\,${col(GC, 'G')}=\dfrac32+\dfrac12=2`} note="added G: it should be minus" />
      <TrapCard x={980} y={540} w={900} letter="E" start={l(4, 0.2)} o={cardsO} tex={T`\dfrac23S=2\;\Rightarrow\;S=3`} note="that slip, carried on" />
      {/* mini number line */}
      {f >= l(5, 0.0) && (
        <>
          <div style={{ position: 'absolute', left: NX(0), top: NY, width: NX(3.05) - NX(0), height: 8, borderRadius: 4, background: C.line, opacity: ease(f, l(5, 0.0), 12) }} />
          <div style={{ position: 'absolute', left: NX(1.5) - 6, top: NY - 130, width: 12, height: 190, borderRadius: 6, background: C.violet, opacity: ease(f, l(5, 0.45), 12) }} />
          <Abs x={NX(1.5) - 70} y={NY - 250} w={140} align="center" start={l(5, 0.45)}><Tex tex={T`\dfrac32`} size={56} color={C.violet} /></Abs>
          <Txt x={NX(1.5) + 24} y={NY - 110} size={44} color={C.violet} weight={800} start={l(5, 0.45)}>ceiling</Txt>
          {[[0.75, 'A', T`\dfrac34`], [1, 'B', T`1`]].map(([v, ch, tx], i) => (
            <Abs key={i} x={NX(v as number) - 70} y={NY + 40} w={140} align="center" start={l(5, 0.15 + 0.1 * i)}>
              <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>{ch as string}</div>
              <Tex tex={tx as string} size={52} />
            </Abs>
          ))}
          <Abs x={NX(10 / 9) - 130} y={NY - 230} w={260} align="center" start={l(5, 0.3)}>
            <div style={{ background: C.card, border: `5px solid ${C.green}`, borderRadius: 18, padding: '2px 18px' }}>
              <Tex tex={T`\dfrac{10}{9}`} size={52} color={C.green} />
            </div>
          </Abs>
          {[[0.75, 0.15], [1, 0.25], [10 / 9, 0.3]].map(([v, t], i) => (
            <div key={i} style={{ position: 'absolute', left: NX(v) - 16, top: NY - 12, width: 32, height: 32, borderRadius: '50%', background: i === 2 ? C.green : C.red, opacity: ease(f, l(5, t), 10) }} />
          ))}
          {[[2, 'D', T`2`, 0.65], [3, 'E', T`3`, 0.8]].map(([v, ch, tx, t], i) => (
            <div key={i}>
              <div style={{ position: 'absolute', left: NX(v as number) - 16, top: NY - 12, width: 32, height: 32, borderRadius: '50%', background: C.red, opacity: ease(f, l(5, t as number), 10) }} />
              <Abs x={NX(v as number) - 90} y={NY + 40} w={180} align="center" start={l(5, t as number)}>
                <div style={{ fontSize: 44, fontWeight: 900, color: C.red }}>{ch as string}</div>
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <Tex tex={tx as string} size={56} />
                  <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: 'rotate(-14deg)' }} />
                </div>
              </Abs>
            </div>
          ))}
          <Txt x={NX(2.3)} y={NY - 120} size={46} color={C.red} weight={800} start={l(5, 0.65)}>too big</Txt>
        </>
      )}
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} ring={C.violet} style={{ padding: '22px 40px' }}>
    <div style={{ whiteSpace: 'nowrap' }}>
      <Tex tex={T`S=\displaystyle\sum_{n=1}^{\infty}\dfrac{n^2}{2^n}`} size={size} />
    </div>
    <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}>
      <Tex tex={T`=\dfrac12+\dfrac44+\dfrac98+\dfrac{16}{16}+\cdots=\,?`} size={size} />
    </div>
  </Card>
);

const VariantScene: SceneComponent = ({ scene }) => <VCard x={160} y={230} w={1600} size={80} start={at(scene, 0, 0.1)} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={50} y={170} w={1230} size={58} start={-30} />
    <Countdown scene={scene} seconds={5} x={1580} y={500} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={110} y={130} tex={T`${col(GC, 'G')}=\dfrac12+\dfrac14+\dfrac18+\cdots=1`} size={68} start={l(0, 0.35)} />
      <TexA x={110} y={310} tex={T`${col(TC, 'T')}-\dfrac{${col(TC, 'T')}}{2}=${col(GC, 'G')}\;\Rightarrow\;\dfrac{${col(TC, 'T')}}{2}=1\;\Rightarrow\;${col(TC, 'T')}=2`} size={68} start={l(1, 0.35)} />
      <TexA x={110} y={510} tex={T`\dfrac S2=2${col(TC, 'T')}-${col(GC, 'G')}=2\cdot2-1=3`} size={68} start={l(2, 0.2)} />
      <AnswerPill x={110} y={700} start={l(2, 0.7)} tex={T`S=6`} size={90} />
      <Chime start={l(2, 0.93)} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={110} w={1600} start={l(0, 0.1)} ring={C.violet} style={{ textAlign: 'center', padding: '22px 40px' }}>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.25 }}>
          <span style={{ color: C.violet }}>Polynomial on top, powers below:</span>
          <br />
          subtract a shifted copy → <span style={{ color: GR }}>the power of n drops</span>
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, marginTop: 8 }}>Repeat until geometric.</div>
      </Card>
      <Card x={260} y={520} w={1400} start={l(0, 0.5)} style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          <Tex tex={T`n^2`} size={72} color={C.ink} />
          <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→</span>
          <Tex tex={T`n`} size={72} color={TC} />
          <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→</span>
          <Tex tex={T`1`} size={72} color={GC} />
        </div>
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-warm': Warm,
  's1-shift': Shift,
  's1-split': Split,
  's1-t': TScene,
  's1-finish': Finish,
  's1-check': Check,
  's2-rule': Rule,
  's2-t': STairT,
  's2-s': STairS,
  traps: Traps,
  variant: VariantScene,
  try2: Pause2,
  'variant-sol': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Think It's 3/4?", the series with green tops / purple bottoms over a faint staircase. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: C.red }}>3/4</span>?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 110, width: 680, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T`${fr('1', '3', GR, TC)}+${fr('4', '9', GR, TC)}+${fr('9', '27', GR, TC)}`} size={84} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 400, width: 680, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T`+${fr('16', '81', GR, TC)}+\cdots=\,?`} size={84} />
      </div>
    </div>
  </ThumbFrame>
);
