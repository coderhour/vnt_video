import { Fragment } from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-power-swap-two-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.green;
const PUR = C.violet;
const RED = C.red;
const ORG = '#f59e0b';
const BLU = "#3b82f6";
const GREY = '#aab2c5';
const tp = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const to = (s: string) => T`\textcolor{#f59e0b}{${s}}`;
const tr = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const tg = (s: string) => T`\textcolor{#21c45d}{${s}}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; dim?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * dim }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; r?: number }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff', r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: r, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const InlineIcon: React.FC<{ bad?: boolean; size?: number }> = ({ bad = false, size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={bad ? RED : GRN} />
    {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Rounded answer badge with room for "B · 1". */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 170, top: y - 100, width: 340, height: 200, borderRadius: 100, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** A strike-through bar over a box at (x, y, w, h). */
const Strike: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string }> = ({ x, y, w, h = 70, start, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y + h / 2 - 3, width: w * p, height: 6, borderRadius: 3, background: color, transform: 'rotate(-4deg)' }} />;
};


/** Row aligned at its "=": `left` ends at xEq, `right` (starting with "=") begins at xEq. */
const EqRow: React.FC<{ y: number; start: number; end?: number; left: string; right: string; xEq?: number; size?: number; color?: string }> = ({ y, start, end = INF, left, right, xEq = 480, size = 54, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const st: React.CSSProperties = { position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` };
  return (
    <>
      <div style={{ ...st, left: 0, width: xEq - 12, textAlign: 'right' }}><Tex tex={left} size={size} color={color} /></div>
      <div style={{ ...st, left: xEq }}><Tex tex={right} size={size} color={color} /></div>
    </>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const BIG = '1569275433846670190958947355801916604025588861116090078849';
const rows58 = ['1,569,275,433,846,670,190,958,947,355,', '801,916,604,025,588,861,116,090,078,849'];
const tb = (s: string) => T`\textcolor{#3b82f6}{${s}}`;
const NODD = (
  <span style={{ background: C.violetSoft, color: PUR, borderRadius: 999, padding: '2px 18px', fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap' }}>n odd</span>
);

// ---------- the question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; markExpr?: number; markAsk?: number; variant?: boolean }> = ({ x = 240, y = 140, w = 1440, start = 0, markExpr = INF, markAsk = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, padding: '18px 34px', fontSize: 54, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 16) }}>
      For <Mark on={markAsk}>how many</Mark> positive integers <Tex tex="n" size={54} /> <Mark on={markAsk}><Tex tex={T`\le100`} size={54} /></Mark> is <Mark on={markExpr}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={variant ? T`n^4+4^{n+2}` : T`n^4+4^n`} size={54} /></span></Mark> a <Mark on={markAsk}>prime number</Mark>?
    </div>
  );
};

const CHOICES = ['0', '1', '2', '3', '50'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; green?: { i: number; at: number }; reds?: Record<number, number>; size?: number; gap?: number }> = ({ x, y, start, green, reds = {}, size = 52, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const g = green && green.i === i ? ease(f, green.at, 10) : 0;
        const r = reds[i] === undefined ? 0 : ease(f, reds[i], 10);
        const on = g > 0 ? GRN : r > 0 ? RED : null;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ?? C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * (g || r)})` }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={150} y={210} w={1620} h={310} start={0} color={PUR} />
      {rows58.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 150, top: 245 + i * 125, width: 1620, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: 72, fontWeight: 800, letterSpacing: 1, ...fadeUp(f, 4 + i * 6) }}>{r}</div>
      ))}
      <Chip x={960} y={560} start={L(0, 0.3)} color={PUR} size={56} center>58 digits</Chip>
      <Eq x={960} y={70} start={L(1, 0.05)} tex={T`95^4+4^{95}`} size={80} center />
      <Chip x={820} y={700} start={L(1, 0.5)} color={RED} size={54} center><InlineIcon bad size={44} />not prime</Chip>
      <Label x={1090} y={670} start={L(1, 0.5)} size={110} weight={900} color={GREY}>÷<span style={{ position: 'absolute', left: -6, top: 62, width: 90, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} /></Label>
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start={0} markExpr={L(0, 0.4)} markAsk={L(1, 0.2)} />
      <ChoiceRow x={420} y={430} start={(i) => L(2) + 6 + i * 14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const left = f >= L(0, 0.35) && f < L(0, 0.62);
  const right = f >= L(0, 0.62);
  const nL = left ? tp('n') : 'n';
  const nR = right ? tp('n') : 'n';
  return (
    <>
      <Eq x={960} y={120} start={4} tex={`${nL}^4+4^{${nR}}`} size={140} center />
      <Chip x={740} y={330} start={L(0, 0.4)} end={L(0, 0.62)} color={PUR} size={50} center>base</Chip>
      <Chip x={1185} y={330} start={L(0, 0.66)} color={PUR} size={50} center>exponent</Chip>
      <Label x={960} y={470} start={L(1, 0.05)} size={58} weight={800} center>prime = exactly two factors: 1 and itself</Label>
      <Chip x={960} y={600} start={L(1, 0.55)} color={GRN} size={56} center>count the prime results</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard markExpr={0} markAsk={0} />
    <ChoiceRow x={420} y={430} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={610} tick={TICK} />
  </>
);

// ---------- small ----------
const Small: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X1 = 130, X2 = 330, X3 = 1330;
  const ys = [190, 320, 450, 580];
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 100, width: 1740, height: 700, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <Eq x={X1} y={110} start={2} tex="n" size={56} color={C.muted} />
      <Eq x={X2} y={110} start={2} tex={T`n^4+4^n`} size={56} color={C.muted} />
      <Eq x={X1} y={ys[0]} start={L(0, 0.35)} tex="1" size={60} />
      <Eq x={X2} y={ys[0]} start={L(0, 0.35)} tex={T`1+4=5`} size={60} />
      <Chip x={X3} y={ys[0]} start={L(1, 0.4)} color={GRN} size={46}><InlineIcon size={40} />prime</Chip>
      <Eq x={X1} y={ys[1]} start={L(2, 0.05)} tex="2" size={60} />
      <Eq x={X2} y={ys[1]} start={L(2, 0.05)} tex={T`16+16=32`} size={60} />
      <Label x={800} y={ys[1] + 6} start={L(2, 0.45)} size={44} weight={700} color={C.muted}>even + even = even, &gt; 2</Label>
      <Chip x={X3} y={ys[1]} start={L(2, 0.75)} color={RED} size={46}><InlineIcon bad size={40} />not prime</Chip>
      <Chip x={960} y={700} start={L(3, 0.45)} color={RED} soft size={50} center>
        <Tex tex={T`n=2,4,6,\ldots,100:\;50\text{ numbers out}`} size={50} color={RED} />
      </Chip>
      <Eq x={X1} y={ys[2]} start={L(4, 0.05)} tex="3" size={60} />
      <Eq x={X2} y={ys[2]} start={L(4, 0.05)} tex={T`81+64=145`} size={60} />
      <Eq x={800} y={ys[2]} start={L(4, 0.55)} tex={T`=5\times29`} size={60} />
      <Chip x={X3} y={ys[2]} start={L(4, 0.75)} color={RED} size={46}><InlineIcon bad size={40} />not prime</Chip>
      <Eq x={X1} y={ys[3]} start={L(5, 0.3)} tex="5" size={60} />
      <Eq x={X2} y={ys[3]} start={L(5, 0.3)} tex={T`625+1024=1649`} size={60} />
      <Chip x={X3} y={ys[3]} start={L(5, 0.75)} color={GREY} soft size={46}>prime?</Chip>
    </>
  );
};

// ---------- sol1-odd ----------
const TILE_X0 = [560, 760, 960, 1160, 1360];
const TILE_X1 = [400, 600, 800, 1120, 1320];
const Odd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, L(2, 0.25), 24);
  const end4 = L(5);
  return (
    <>
      <Win from={0} to={end4 + 4}>
        <Eq x={960} y={50} start={L(0, 0.3)} tex={T`\blacksquare^2-\blacksquare^2`} size={64} center />
        {TILE_X0.map((x0, i) => {
          const x = x0 + (TILE_X1[i] - x0) * mv;
          const s = pop(f, L(1, 0.15) + i * 5);
          return (
            <div key={i} style={{ position: 'absolute', left: x - 65, top: 315, width: 130, height: 130, borderRadius: 26, background: ORG, color: '#3a2a05', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 6px 18px rgba(245,158,11,0.35)', opacity: i === 0 && mv > 0.99 ? 0.55 : 1 }}>2</div>
          );
        })}
        <Eq x={960} y={170} start={L(1, 0.1)} end={L(2, 0.2)} tex={T`2^5`} size={84} center />
        <Label x={400} y={460} start={L(2, 0.5)} size={40} weight={800} color={C.muted} center>set aside</Label>
        {[[510, 890, 700], [1030, 1410, 1220]].map(([a, b, c], i) => (
          <Fragment key={i}>
            <Box x={a} y={290} w={b - a} h={180} start={L(2, 0.5) + i * 8} color={ORG} fill="rgba(245,158,11,0.06)" r={24} />
            <Eq x={c} y={485} start={L(2, 0.6) + i * 8} tex={T`2\times2=4`} size={54} center />
          </Fragment>
        ))}
        <Eq x={960} y={640} start={L(3, 0.1)} end={L(4, 0.05)} tex={T`2^5=2\times4^2`} size={76} center />
        <Chip x={1220} y={250} start={L(4, 0.45)} color={PUR} size={44} center>k</Chip>
        <Box x={400} y={620} w={1120} h={150} start={L(4, 0.05)} color={PUR} fill={C.violetSoft} r={26} />
        <Eq x={960} y={650} start={L(4, 0.12)} tex={T`n\text{ odd}:\;2^n=2k^2`} size={72} center />
        <Label x={960} y={785} start={L(4, 0.4)} size={40} weight={700} color={C.muted} center>n − 1 twos split into two equal groups; k = one group multiplied out</Label>
      </Win>
      <Win from={end4}>
        <Eq x={420} y={120} start={end4} tex="n" size={56} color={C.muted} center />
        <Eq x={800} y={120} start={end4} tex={T`2^n`} size={56} color={C.muted} center />
        <Eq x={1200} y={120} start={end4} tex={T`2k^2`} size={56} color={C.muted} center />
        <Eq x={1560} y={120} start={end4} tex="k" size={56} color={PUR} center />
        {[[1, 2, T`2\cdot1^2`, 1], [3, 8, T`2\cdot2^2`, 2], [5, 32, T`2\cdot4^2`, 4]].map(([n, p, q, k], i) => {
          const s = L(5, 0.12 + 0.3 * i);
          const y = 250 + i * 130;
          return (
            <Fragment key={i}>
              <Eq x={420} y={y} start={s} tex={String(n)} size={64} center />
              <Eq x={800} y={y} start={s} tex={String(p)} size={64} center />
              <Eq x={1200} y={y} start={s} tex={String(q)} size={64} center color={ORG} />
              <Chip x={1560} y={y} start={s + 8} color={PUR} size={56} center>{String(k)}</Chip>
            </Fragment>
          );
        })}
      </Win>
    </>
  );
};

// ---------- sol1-square ----------
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 140;
  const merge = ease(f, L(3, 0.2), 30);
  const cell = (x: number, y: number, tex: string, color: string, fill: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 250, height: 120, boxSizing: 'border-box', border: `5px solid ${color}`, background: fill, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 10) }}>
      <Tex tex={tex} size={48} color={C.ink} />
    </div>
  );
  const mixFill = merge > 0.01 ? 'rgba(123,97,255,0.30)' : '#fff';
  const mixCol = merge > 0.01 ? PUR : C.line;
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 110, width: 1740, height: 730, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 760, top: 20, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Tex tex={T`2^n=2k^2`} size={52} />{NODD}
      </div>
      <Eq x={X} y={125} start={L(0, 0.15)} tex={T`4^n=(2^2)^n=(2^n)^2`} size={54} />
      <Eq x={X} y={215} start={L(1, 0.2)} tex={T`n^4+4^n=${tb('(n^2)^2')}+${to('(2k^2)^2')}`} size={54} />
      <div style={{ position: 'absolute', left: 960, top: 225, opacity: ease(f, L(1, 0.3), 10) }}>{NODD}</div>
      <Eq x={X + 120} y={280} start={L(2, 0.1)} tex={tb('n^2')} size={48} center={false} />
      <Eq x={X + 380} y={280} start={L(2, 0.1)} tex={to('2k^2')} size={48} />
      <Eq x={X - 10} y={385} start={L(2, 0.1)} tex={tb('n^2')} size={44} />
      <Eq x={X - 20} y={505} start={L(2, 0.1)} tex={to('2k^2')} size={40} />
      {cell(X + 80, 345, tb('n^4'), BLU, 'rgba(59,130,246,0.12)', L(2, 0.2))}
      {cell(X + 330, 345, T`2n^2k^2`, mixCol, mixFill, L(2, 0.28))}
      {cell(X + 80, 465, T`2n^2k^2`, mixCol, mixFill, L(2, 0.36))}
      {cell(X + 330, 465, to('(2k^2)^2'), ORG, 'rgba(245,158,11,0.14)', L(2, 0.44))}
      <Eq x={760} y={390} start={L(2, 0.55)} tex={T`=${tb('(n^2')}+${to('2k^2')}${tb(')')}^2`} size={60} />
      <Eq x={760} y={485} start={L(2, 0.7)} tex={T`=${tb('n^4')}+${tp('2n^2k^2+2n^2k^2')}+${to('(2k^2)^2')}`} size={50} />
      <Eq x={X} y={620} start={L(3, 0.2)} tex={T`${tp('2n^2k^2+2n^2k^2')}=${tp('4n^2k^2')}=${tp('(2nk)^2')}`} size={54} />
      {f >= L(4, 0.1) && (
        <div style={{ position: 'absolute', left: X - 20, top: 695, padding: '8px 28px', border: `6px solid ${PUR}`, borderRadius: 26, background: C.violetSoft, whiteSpace: 'nowrap', transform: `scale(${1 + 0.07 * Math.max(0, 1 - (f - L(4, 0.1)) / 14)})`, transformOrigin: 'left center', opacity: ease(f, L(4, 0.1), 6) }}>
          <Tex tex={T`n^4+4^n=(${tb('n^2')}+${to('2k^2')})^2-${tp('(2nk)^2')}`} size={60} />
        </div>
      )}
    </>
  );
};

// ---------- sol1-split ----------
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 140;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      <div style={{ position: 'absolute', left: 90, top: 70, width: 1740, height: 730, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <Box x={X} y={95} w={1000} h={120} start={L(0, 0.1)} color={PUR} fill={C.violetSoft} r={24} />
      <Eq x={X + 40} y={115} start={L(0, 0.15)} tex={T`A^2-B^2=(A-B)(A+B)`} size={64} />
      <Eq x={1200} y={125} start={L(0, 0.55)} tex={T`A^2+\cancel{AB}-\cancel{AB}-B^2`} size={52} />
      <Eq x={X} y={260} start={L(1, 0.1)} tex={T`n=5,\;k=4`} size={56} />
      <Eq x={X} y={350} start={L(1, 0.25)} tex={T`n^2+2k^2=25+32=57`} size={56} />
      <Eq x={X} y={440} start={L(1, 0.4)} tex={T`2nk=40`} size={56} />
      <Eq x={X} y={540} start={L(1, 0.6)} tex={T`1649=57^2-40^2`} size={60} />
      <Eq x={X} y={640} start={L(1, 0.8)} tex={T`3249-1600=1649\;\checkmark`} size={50} color={C.muted} />
      <Eq x={1200} y={350} start={L(2, 0.15)} tex={T`57-40=${tp('17')}`} size={56} />
      <Eq x={1200} y={440} start={L(2, 0.5)} tex={T`57+40=${to('97')}`} size={56} />
      <Eq x={1200} y={560} start={L(3, 0.2)} tex={T`1649=${tp('17')}\times${to('97')}`} size={64} />
      <Chip x={1200} y={680} start={L(3, 0.65)} color={RED} size={52}><InlineIcon bad size={44} />not prime</Chip>
      </div>
    </>
  );
};

// ---------- sol1-check ----------
const Check: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 140;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      <div style={{ position: 'absolute', left: 90, top: 70, width: 1740, height: 730, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <Eq x={X} y={95} start={L(0, 0.1)} tex={T`\text{result}=\text{smaller}\times\text{bigger}`} size={56} />
      <Chip x={1100} y={100} start={L(0, 0.55)} color={ORG} size={44}>1 × prime = still prime</Chip>
      <Eq x={X} y={200} start={L(1, 0.2)} tex={T`\text{smaller}=${tb('n^2')}+${to('2k^2')}-${tp('2nk')}`} size={54} />
      <Eq x={X} y={295} start={L(2, 0.15)} tex={T`=(n^2-2nk+k^2)+k^2`} size={54} />
      <Eq x={X} y={385} start={L(2, 0.6)} tex={T`=(n-k)^2+k^2`} size={54} />
      <div style={{ position: 'absolute', left: 700, top: 395, opacity: ease(useCurrentFrame(), L(2, 0.6), 10) }}>{NODD}</div>
      <Eq x={1120} y={200} start={L(3, 0.1)} tex={T`n\ge3:\;k\ge2`} size={54} />
      <Eq x={1120} y={290} start={L(3, 0.35)} tex={T`\text{smaller}\ge0+4=4`} size={54} />
      <Label x={1120} y={370} start={L(3, 0.5)} size={44} weight={700} color={C.muted}>a square is never negative</Label>
      <Label x={1120} y={430} start={L(3, 0.6)} size={44} weight={700} color={C.muted}>bigger &gt; smaller</Label>
      <Chip x={1120} y={500} start={L(3, 0.8)} color={RED} size={46}><InlineIcon bad size={40} />not prime</Chip>
      <Eq x={X} y={500} start={L(4, 0.1)} tex={T`n=1,\;k=1:\;(1-1)^2+1^2=1`} size={48} />
      <Eq x={X} y={595} start={L(4, 0.55)} tex={T`1\times5=5`} size={58} color={GRN} />
      <Chip x={560} y={600} start={L(4, 0.8)} color={GRN} size={44}><InlineIcon size={38} />prime</Chip>
      </div>
    </>
  );
};
const CheckAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(5) + scene.lines[5].frames - 6;
  return (
    <>
      <Check scene={scene} />
      <ChoiceRow x={140} y={745} start={(i) => L(5) + i * 6} green={{ i: 1, at: L(5, 0.55) }} size={46} gap={14} />
      <Badge x={1560} y={735} value="B · 1" start={end} />
      <Chime start={end} />
      <Confetti x={1560} y={735} start={end} seed={21} />
    </>
  );
};

// ---------- hundred grid ----------
type GridT = { evenAt?: number; hiAt?: number; sweepAt?: number; glowAt?: number; crackAt?: number };
const GX = 120, GY = 220, CELL = 56;
const HGrid: React.FC<GridT> = ({ evenAt = INF, hiAt = INF, sweepAt = INF, glowAt = INF, crackAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range100().map((n) => {
        const r = Math.floor((n - 1) / 10), c = (n - 1) % 10, d = n % 10;
        const even = d % 2 === 0;
        const hi = [1, 3, 7, 9].includes(d);
        const five = d === 5;
        const ev = even ? ease(f, evenAt, 12) : 0;
        const h = hi ? ease(f, hiAt, 12) : 0;
        const sw = hi && n !== 1 ? ease(f, sweepAt + (r * 10 + c) * 0.25, 8) : 0;
        const g = five ? ease(f, glowAt, 12) : 0;
        const cr = five ? ease(f, crackAt + r * 4, 8) : 0;
        const one = n === 1 && ease(f, sweepAt, 10) > 0;
        const bg = one ? GRN : cr > 0 ? 'rgba(239,67,67,0.18)' : g > 0 ? '#fde68a' : h > 0 ? 'rgba(123,97,255,0.22)' : '#fff';
        const dim = Math.max(ev, sw);
        return (
          <div key={n} style={{ position: 'absolute', left: GX + c * CELL, top: GY + r * CELL, width: CELL, height: CELL, boxSizing: 'border-box', border: `2px solid ${one ? GRN : g > 0 && cr === 0 ? ORG : C.line}`, background: bg, color: one ? '#fff' : dim > 0 ? '#b6bccb' : C.ink, fontSize: n === 100 ? 21 : 26, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {n}
            {(ev > 0 || sw > 0 || cr > 0) && !one && <svg width={CELL} height={CELL} style={{ position: 'absolute', left: -2, top: -2 }}><line x1={8} y1={CELL - 8} x2={8 + (CELL - 16) * Math.max(ev, sw, cr)} y2={CELL - 8 - (CELL - 16) * Math.max(ev, sw, cr)} stroke={RED} strokeWidth={4} strokeLinecap="round" /></svg>}
          </div>
        );
      })}
    </>
  );
};
const range100 = () => Array.from({ length: 100 }, (_, i) => i + 1);

const Digits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 780;
  return (
    <>
      <HGrid evenAt={2} hiAt={L(2, 0.3)} sweepAt={L(4, 0.3)} />
      <Label x={GX} y={140} start={0} size={44} weight={800} color={C.muted}>n = 1 … 100</Label>
      <Eq x={X} y={150} start={L(1, 0.15)} tex={T`4^1=4,\;4^2=1${tp('6')},\;4^3=6${to('4')},\;4^4=25${tp('6')}`} size={50} />
      <Chip x={X} y={250} start={L(1, 0.6)} color={PUR} size={44}>odd exponent → ends in 4</Chip>
      <Eq x={X} y={335} start={L(1, 0.85)} tex={T`4\times4=16,\;6\times4=24`} size={46} color={C.muted} />
      <Eq x={X} y={440} start={L(2, 0.2)} tex={T`1^4=1,\;3^4=81,\;7^4=2401,\;9^4=6561`} size={50} />
      <Chip x={X} y={535} start={L(2, 0.6)} color={PUR} size={44}>only the last digit of n matters</Chip>
      <Eq x={X} y={640} start={L(3, 0.15)} tex={T`\ldots1+\ldots4=\ldots5`} size={56} />
      <Label x={1400} y={645} start={L(3, 0.55)} size={48} weight={800}>5 divides it</Label>
      <Eq x={X} y={740} start={L(4, 0.5)} tex={T`40-1=${tg('39')}`} size={56} />
      <Label x={1200} y={745} start={L(4, 0.2)} size={44} weight={800} color={GRN} end={L(4, 0.9)}>n = 1 gives 5 itself</Label>
    </>
  );
};

const Ten: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 780;
  const crack = L(1, 0.5);
  return (
    <>
      <HGrid evenAt={-99} hiAt={-99} sweepAt={-99} glowAt={L(0, 0.15)} crackAt={crack} />
      <Win from={0} to={L(2) + 6}>
        <Chip x={X} y={150} start={L(0, 0.2)} color={ORG} size={52}>10 suspects</Chip>
        <Eq x={X} y={260} start={L(0, 0.65)} tex={T`\ldots5+\ldots4=\ldots9`} size={56} />
        <Eq x={X} y={370} start={L(1, 0.1)} tex={T`\text{smaller}=(n-k)^2+k^2\ge4`} size={54} />
        <Crack start={L(1, 0.6)} />
      </Win>
      <Win from={L(2)}>
        <Box x={X} y={200} w={1000} h={150} start={L(2) + 4} color={PUR} fill={C.violetSoft} r={26} />
        <Label x={X + 40} y={235} start={L(2, 0.08)} size={52} weight={900}>digits: shrink the list</Label>
        <Box x={X} y={440} w={1000} h={150} start={L(2, 0.3)} color={GRN} fill="rgba(33,196,93,0.10)" r={26} />
        <Label x={X + 40} y={475} start={L(2, 0.38)} size={52} weight={900}>squares: finish</Label>
      </Win>
    </>
  );
};
const Crack: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 24);
  const gap = p * 26;
  const [a, b] = rows58;
  const split = (s: string) => [s.slice(0, Math.ceil(s.length / 2)), s.slice(Math.ceil(s.length / 2))];
  return (
    <div style={{ position: 'absolute', left: 780, top: 480, opacity: ease(f, start - 12, 10) }}>
      {[a, b].map((r, i) => {
        const [l, rr] = split(r);
        return (
          <div key={i} style={{ display: 'flex', whiteSpace: 'nowrap', fontSize: 36, fontWeight: 800, color: C.muted, marginBottom: 14 }}>
            <span>{l}</span>
            <span style={{ position: 'relative', width: gap + 4 }}>
              <svg width={36} height={52} viewBox="0 0 36 52" style={{ position: 'absolute', left: (gap + 4) / 2 - 18, top: -4, opacity: p }}>
                <polyline points="18,0 8,13 28,26 8,39 18,52" fill="none" stroke={RED} strokeWidth={5} strokeLinejoin="round" />
              </svg>
            </span>
            <span>{rr}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 140;
  const title = (i: number, s: string) => <Label x={X} y={270} start={L(i, 0.1)} size={64} weight={900} color={RED}>{s}</Label>;
  const reds: Record<number, number> = { 0: L(0, 0.3), 2: L(1, 0.3), 3: L(2, 0.3), 4: L(3, 0.3) };
  return (
    <>
      <ChoiceRow x={420} y={90} start={() => 0} green={{ i: 1, at: 0 }} reds={reds} size={56} />
      <Win from={0} to={L(1) + 6}>
        {title(0, 'skipped n = 1')}
        <Eq x={X} y={390} start={L(0, 0.35)} tex={T`n=1:\;1+4=5`} size={64} />
        <Chip x={X} y={510} start={L(0, 0.6)} color={GRN} size={50}><InlineIcon size={42} />prime</Chip>
      </Win>
      <Win from={L(1)} to={L(2) + 6}>
        {title(1, 'trusted 1 and 5')}
        <Eq x={X} y={390} start={L(1, 0.4)} tex={T`n=5:\;1649=${tp('17')}\times${to('97')}`} size={64} />
        <Chip x={X} y={510} start={L(1, 0.7)} color={RED} size={50}><InlineIcon bad size={42} />not prime</Chip>
      </Win>
      <Win from={L(2)} to={L(3) + 6}>
        {title(2, 'trusted 1, 5 and 15')}
        <Eq x={X} y={370} start={L(2, 0.2)} tex={T`n=15:\;50{,}625+1{,}073{,}741{,}824=1{,}073{,}792{,}449`} size={52} />
        <Eq x={X} y={470} start={L(2, 0.6)} tex={T`=29{,}153\times36{,}833`} size={60} />
        <Chip x={X} y={590} start={L(2, 0.8)} color={RED} size={50}><InlineIcon bad size={42} />not prime</Chip>
      </Win>
      <Win from={L(3)}>
        {title(3, 'trusted all 50 odd n')}
        <Eq x={X} y={390} start={L(3, 0.35)} tex={T`n=3:\;81+64=145=5\times29`} size={64} />
        <Chip x={X} y={510} start={L(3, 0.65)} color={RED} size={50}><InlineIcon bad size={42} />not prime</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, L(0, 0.4), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 480, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <div style={{ opacity: 1 - sw }}><Tex tex={T`n^4+4^n`} size={130} /></div>
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: sw }}><Tex tex={T`n^4+4^{n+2}`} size={130} /></div>
      </div>
      <Svg>
        <ellipse cx={1236} cy={530} rx={120} ry={54} fill="none" stroke={PUR} strokeWidth={8} strokeDasharray="700" strokeDashoffset={700 * (1 - ease(f, L(0, 0.55), 20))} />
      </Svg>
      <QCard variant start={L(1) - 14} markExpr={L(1, 0.3)} markAsk={INF} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant markExpr={0} markAsk={0} />
    <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 140;
  const end = L(3) + scene.lines[3].frames - 6;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(40px)' }}>
      <div style={{ position: 'absolute', left: 90, top: 70, width: 1080, height: 730, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <Eq x={X} y={100} start={L(0, 0.1)} tex={T`n\text{ even}:\;\text{even},\;>2`} size={52} color={C.muted} />
      <Strike x={X} y={100} w={520} h={70} start={L(0, 0.35)} />
      <Eq x={X} y={200} start={L(0, 0.5)} tex={T`n\text{ odd}\to n+2\text{ odd}`} size={52} />
      <Eq x={X} y={290} start={L(0, 0.75)} tex={T`2^{n+2}=2k^2,\;4^{n+2}=(2k^2)^2`} size={52} />
      <Eq x={X} y={400} start={L(1, 0.2)} tex={T`\text{smaller}=(n-k)^2+k^2`} size={52} />
      <Eq x={X} y={500} start={L(2, 0.05)} tex={T`n=1:\;2^3=2\times2^2,\;k=2`} size={52} />
      <Eq x={X} y={600} start={L(2, 0.5)} tex={T`k\ge2,\;\text{smaller}\ge4`} size={52} />
      <Eq x={X} y={700} start={L(3, 0.05)} tex={T`(1-2)^2+2^2=5`} size={52} />
      <Eq x={1260} y={160} start={L(3, 0.1)} tex={T`1+64=65`} size={58} />
      <Eq x={1260} y={260} start={L(3, 0.45)} tex={T`65=${tp('5')}\times${to('13')}`} size={58} />
      <Chip x={1260} y={370} start={L(3, 0.6)} color={RED} size={46}><InlineIcon bad size={40} />not prime</Chip>
      </div>
      <Badge x={1500} y={640} value="0" start={end} />
      <Chime start={end} />
      <Confetti x={1500} y={640} start={end} seed={13} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={130} start={0} size={60} weight={900} color={C.muted} center>The big idea</Label>
        <Eq x={960} y={290} start={L(0, 0.2)} tex={T`n^4+4^n=(${tb('n^2')}+${to('2k^2')})^2-${tp('(2nk)^2')}`} size={68} center />
        <Eq x={960} y={420} start={L(0, 0.5)} tex={T`\blacksquare^2-\blacksquare^2`} size={76} center />
      </Win>
      <Win from={L(1)} to={L(2) + 10}>
        <Label x={960} y={130} start={L(1)} size={60} weight={900} color={C.muted} center>A prime hides…</Label>
        <Box x={160} y={230} w={1600} h={170} start={L(1) + 6} color={GRN} fill="rgba(33,196,93,0.08)" />
        <Eq x={220} y={270} start={L(1) + 14} tex={T`n^4+4^n`} size={60} />
        <Label x={680} y={275} start={L(1) + 20} size={48} weight={800}>smaller = 1 at n = 1: <span style={{ color: GRN }}>one prime</span></Label>
        <Box x={160} y={450} w={1600} h={170} start={L(1, 0.5)} color={RED} fill="rgba(239,67,67,0.07)" />
        <Eq x={220} y={490} start={L(1, 0.5) + 8} tex={T`n^4+4^{n+2}`} size={60} />
        <Label x={760} y={495} start={L(1, 0.5) + 14} size={48} weight={800}>smaller ≥ 4: <span style={{ color: RED }}>zero primes</span></Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  small: Small,
  'sol1-odd': Odd,
  'sol1-square': Square,
  'sol1-split': Split,
  'sol1-check': CheckAnswer,
  'sol2-digits': Digits,
  'sol2-ten': Ten,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'var-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big expression over a dark slab holding the 58-digit number, one crack down it.
export const Thumb: React.FC = () => {
  const rows = [BIG.slice(0, 15), BIG.slice(15, 30), BIG.slice(30, 44), BIG.slice(44)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Ever', <span key="p" style={{ color: RED }}>Prime?</span>]}>
      <div style={{ width: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <div style={{ fontSize: 150, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1 }}>
          <span style={{ color: '#3b82f6' }}>n<sup style={{ fontSize: 90 }}>4</sup></span> + <span style={{ color: ORG }}>4<sup style={{ fontSize: 90 }}>n</sup></span>
        </div>
        <div style={{ position: 'relative', width: 600, padding: '26px 0', borderRadius: 30, overflow: 'hidden', background: '#1f2540', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          {rows.map((r, i) => <div key={i} style={{ fontSize: 46, fontWeight: 900, letterSpacing: 3, color: '#e7eaf6' }}>{r}</div>)}
          <svg width={600} height={330} viewBox="0 0 600 330" style={{ position: 'absolute', left: 0, top: 0 }}>
            <polyline points="300,0 270,70 330,130 275,200 325,260 295,330" fill="none" stroke="#1f2540" strokeWidth={22} strokeLinejoin="round" />
            <polyline points="300,0 270,70 330,130 275,200 325,260 295,330" fill="none" stroke={RED} strokeWidth={7} strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void BLU;
