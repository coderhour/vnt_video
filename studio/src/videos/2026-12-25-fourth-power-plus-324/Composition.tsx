import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-fourth-power-plus-324';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.green;
const PUR = C.violet;
const RED = C.red;
const ORG = '#f59e0b';
const BLU = C.blue;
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

// ---------- the question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; start?: number; markExpr?: number; markAsk?: number }> = ({ x = 240, y = 140, w = 1440, start = 0, markExpr = INF, markAsk = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, padding: '18px 34px', fontSize: 54, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 16) }}>
      For <Mark on={markAsk}>how many</Mark> positive integers <Tex tex="n" size={54} /> is <Mark on={markExpr}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`n^4+324`} size={54} /></span></Mark> a <Mark on={markAsk}>prime number</Mark>?
    </div>
  );
};

const CHOICES = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number; hiColor?: string; size?: number; gap?: number }> = ({ x, y, start, hi, hiAt = INF, hiColor = GRN, size = 52, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? hiColor : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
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
  const d = ease(f, L(1, 0.1), 30);
  return (
    <>
      <Box x={460} y={110} w={1000} h={720} start={0} color={PUR} />
      <Label x={960} y={140} start={6} size={66} weight={900} center>Leo&apos;s secret code</Label>
      <div style={{ position: 'absolute', left: 610, top: 520, width: 700, height: 130, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 28, background: C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, color: PUR, ...fadeUp(f, 14) }}>needs a prime</div>
      {f >= L(1, 0.1) && (
        <div style={{ position: 'absolute', left: 960, top: 230 + d * 130, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, L(1, 0.1), 8) }}>
          <Tex tex={T`5^4+324=949`} size={56} />
        </div>
      )}
      <Chip x={960} y={700} start={L(1, 0.6)} color={GREY} soft size={54} center>prime?</Chip>
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start={8} markExpr={L(0, 0.5)} markAsk={L(1, 0.2)} />
      <ChoiceRow x={420} y={400} start={(i) => L(2) + 6 + i * 14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ap = ease(f, L(0, 0.5), 40);
  return (
    <>
      <QCard start={0} markExpr={0} markAsk={0} />
      <Eq x={240} y={410} start={L(0, 0.05)} tex={T`n=1,\;2,\;3,\;\ldots`} size={76} />
      <Svg>
        <line x1={900} y1={456} x2={900 + 940 * ap} y2={456} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
        {ap > 0.9 && <path d="M1815 424 L1860 456 L1815 488" fill="none" stroke={PUR} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
      </Svg>
      <Box x={240} y={590} w={1440} h={105} start={L(1)} color={GRN} />
      <Label x={290} y={612} start={L(1) + 8} size={52} weight={800}>prime = exactly two factors: <span style={{ color: GRN }}>1 and itself</span></Label>
      <Chip x={240} y={720} start={L(1, 0.65)} color={PUR} size={52}>Goal: count the prime outputs</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard markExpr={0} markAsk={0} />
    <ChoiceRow x={420} y={400} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={580} tick={TICK} />
  </>
);

// ---------- last-digit tiles ----------
const DIG = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
type TM = { hi?: number; x?: number };
const Tiles: React.FC<{ y: number; start?: number; marks: (d: string) => TM }> = ({ y, start = 0, marks }) => {
  const f = useCurrentFrame();
  return (
    <>
      {DIG.map((d, i) => {
        const m = marks(d);
        const hi = m.hi === undefined ? 0 : ease(f, m.hi, 8);
        const xx = m.x === undefined ? 0 : ease(f, m.x, 12);
        const left = 270 + i * 140;
        return (
          <div key={d} style={{ position: 'absolute', left, top: y, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 24, background: hi > 0 ? PUR : '#fff', color: hi > 0 ? '#fff' : C.ink, border: `6px solid ${hi > 0 ? PUR : C.line}`, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + i * 3, 10) * (1 - 0.6 * xx), transform: `scale(${1 + 0.08 * hi})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {d}
            {xx > 0 && (
              <svg style={{ position: 'absolute', left: 0, top: 0 }} width={108} height={108} viewBox="0 0 108 108">
                <path d="M18 18 L90 90 M90 18 L18 90" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - xx)} />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
const EVEN = ['2', '4', '6', '8', '0'];
const ODD = ['1', '3', '7', '9'];
const TileHead: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <>
    <Eq x={960} y={100} start={start} tex={T`n^4+324`} size={72} center />
    <Label x={960} y={230} start={start} size={46} color={C.muted} center>the last digit of n</Label>
  </>
);

const DigitsEven: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TileHead />
      <Tiles y={310} start={L(0, 0.55)} marks={(d) => (EVEN.includes(d) ? { hi: L(1, 0.1), x: L(2, 0.4) } : {})} />
      <Eq x={960} y={500} start={L(1, 0.35)} tex={T`\text{even}+324=\text{even}`} size={64} center />
      <Chip x={960} y={650} start={L(2, 0.1)} color={RED} size={50} center><InlineIcon bad size={44} />even and bigger than 2: not prime</Chip>
    </>
  );
};

const DigitsOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(((f - L(2, 0.5)) / 14) * Math.PI)) * (f >= L(2, 0.5) && f < L(2, 0.5) + 28 ? 1 : 0);
  return (
    <>
      <TileHead start={0} />
      <Tiles y={310} marks={(d) => (EVEN.includes(d) ? { x: 0 } : ODD.includes(d) ? { hi: L(0, 0.1), x: L(3, 0.55) } : {})} />
      <Label x={960} y={480} start={L(0, 0.6)} end={L(1)} size={56} weight={900} center>n⁴ ends in <span style={{ color: PUR }}>1</span></Label>
      {[T`1^4=${tp('1')}`, T`3^4=8${tp('1')}`, T`7^4=240${tp('1')}`, T`9^4=656${tp('1')}`].map((t, i) => (
        <Eq key={i} x={200 + i * 410} y={480} start={L(1, 0.15 + i * 0.17)} end={L(2)} tex={t} size={56} />
      ))}
      <Chip x={960} y={610} start={L(1, 0.7)} end={L(2)} color={PUR} soft size={50} center>only the last digit matters</Chip>
      <div style={{ position: 'absolute', left: 960, top: 480, transform: `translateX(-50%) scale(${pulse})`, whiteSpace: 'nowrap', opacity: ease(f, L(2), 10) * (f >= L(2) ? 1 : 0) }}>
        <Tex tex={T`\ldots1+324=\ldots${to('5')}`} size={72} />
      </div>
      <Chip x={960} y={650} start={L(3, 0.05)} color={RED} size={50} center><InlineIcon bad size={44} />ends in 5: a multiple of 5, bigger than 5</Chip>
    </>
  );
};

const DigitsFive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TileHead />
      <Tiles y={310} marks={(d) => (d === '5' ? { hi: 0 } : { x: 0 })} />
      <Win from={0} to={L(2)}>
        <Eq x={200} y={490} start={L(0, 0.4)} tex={T`5^4=625`} size={64} />
        <Eq x={760} y={490} start={L(0, 0.7)} tex={T`625+324=949`} size={64} />
        <Eq x={960} y={600} start={L(1, 0.3)} end={L(1, 0.62)} tex={T`949\div13=73`} size={64} center />
        <Eq x={960} y={600} start={L(1, 0.62)} tex={T`949=13\times73`} size={68} center color={PUR} />
        <Chip x={960} y={715} start={L(1, 0.8)} color={RED} size={52} center><InlineIcon bad size={46} />not prime</Chip>
        {f < L(1, 0.3) && <Chip x={1500} y={510} start={L(0, 0.75)} color={GREY} soft size={48}>prime?</Chip>}
      </Win>
      <Win from={L(2) - 4}>
        {['15', '25', '35'].map((n, i) => (
          <Chip key={n} x={250 + i * 330} y={500} start={L(2, 0.05 + i * 0.12)} color={PUR} soft size={60}>{n}<span style={{ color: GREY }}>?</span></Chip>
        ))}
        <Chip x={1240} y={500} start={L(2, 0.45)} color={PUR} soft size={60}>…</Chip>
        <Svg>
          <line x1={1380} y1={532} x2={1800} y2={532} stroke={PUR} strokeWidth={10} strokeLinecap="round" opacity={ease(f, L(2, 0.5), 12)} />
          <path d="M1760 502 L1805 532 L1760 562" fill="none" stroke={PUR} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, L(2, 0.5), 12)} />
        </Svg>
        <Chip x={960} y={680} start={L(2, 0.65)} color={GRN} size={54} center>one idea for every n</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: build a square ----------
const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const GX = 1260;
  const GY = 190;
  const cw = [330, 170];
  const cell = (r: number, c: number) => ({ x: GX + (c ? cw[0] : 0), y: GY + (r ? cw[0] : 0), w: cw[c], h: cw[r] });
  const cells: { r: number; c: number; t: string; pulse: boolean; fill: string }[] = [
    { r: 0, c: 0, t: 'n^4', pulse: false, fill: 'rgba(123,97,255,0.12)' },
    { r: 0, c: 1, t: '18n^2', pulse: true, fill: 'rgba(245,158,11,0.18)' },
    { r: 1, c: 0, t: '18n^2', pulse: true, fill: 'rgba(245,158,11,0.18)' },
    { r: 1, c: 1, t: '324', pulse: false, fill: 'rgba(60,131,246,0.14)' },
  ];
  const bp = Math.max(0, Math.sin(((f - L(3, 0.45)) / 16) * Math.PI)) * (f >= L(3, 0.45) && f < L(3, 0.45) + 32 ? 1 : 0);
  return (
    <>
      <EqRow y={130} start={L(0, 0.35)} left="n^4" right={T`=(n^2)^2`} />
      <EqRow y={225} start={L(1, 0.35)} left="324" right={T`=18^2`} />
      <EqRow y={320} start={L(2, 0.35)} left={T`\text{big square}`} right={T`=(n^2+18)^2`} color={PUR} />
      <EqRow y={415} start={L(3, 0.7)} left={T`(n^2+18)^2`} right={T`=n^4+${tr('36n^2')}+324`} />
      <EqRow y={510} start={L(4, 0.3)} left={T`n^4+324`} right={T`=(n^2+18)^2-${tr('36n^2')}`} />
      <EqRow y={605} start={L(5, 0.3)} left={tr('36n^2')} right={T`=(6n)^2`} />
      <Box x={90} y={690} w={1010} h={105} start={L(5, 0.6)} color={GRN} r={24} />
      <EqRow y={706} start={L(5, 0.65)} left={T`n^4+324`} right={T`=(n^2+18)^2-(6n)^2`} />
      {/* 2 x 2 box */}
      <Eq x={GX + 165} y={GY - 78} start={L(3)} tex="n^2" size={52} center />
      <Eq x={GX + 415} y={GY - 78} start={L(3)} tex="18" size={52} center />
      <Eq x={GX - 70} y={GY + 130} start={L(3)} tex="n^2" size={52} center />
      <Eq x={GX - 70} y={GY + 380} start={L(3)} tex="18" size={52} center />
      {cells.map((c, i) => {
        const r = cell(c.r, c.c);
        const s = 1 + (c.pulse ? 0.06 * bp : 0);
        return (
          <div key={i} style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', border: `5px solid ${C.ink}`, background: c.fill, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(3, 0.05 + i * 0.1), 10), transform: `scale(${s})` }}>
            <Tex tex={c.t} size={c.r === 0 && c.c === 0 ? 64 : 52} />
          </div>
        );
      })}
    </>
  );
};

// ---------- solution 1: the area cut ----------
const OY = 30;
const FILL_BASE = 'rgba(60,131,246,0.14)';
const AreaScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const draw = ease(f, 6, 40);
  const cutIn = ease(f, 62, 18);
  const cutFade = ease(f, 112, 18);
  const tint = ease(f, L(1, 0.05), 14);
  // piece P: (140,492)-(372,732), centre (256,612); empty space to the right: slide, turn there, slide up into place
  const m0 = L(1, 0.2);
  const a = ease(f, m0, 24);
  const b = ease(f, m0 + 26, 26);
  const c = ease(f, m0 + 54, 26);
  let cx = 256 + (790 - 256) * a;
  let cy = 612 + (640 - 612) * a;
  cx += (732 - 790) * c;
  cy += (376 - 640) * c;
  const ang = 90 * b;
  const done = c >= 1;
  const hatchOp = 0.55 - 0.47 * cutFade;
  return (
    <>
      {/* the row from the previous scene stays on top */}
      <Eq x={960} y={130} start={4} end={L(2)} tex={T`n^4+324=(n^2+18)^2-(6n)^2`} size={50} />
      <Svg>
        <defs>
          <pattern id="hatch" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={18} height={18} fill="rgba(239,67,67,0.22)" />
            <line x1={0} y1={0} x2={0} y2={18} stroke={RED} strokeWidth={6} />
          </pattern>
        </defs>
        <g transform={`translate(0 ${OY})`}>
          {/* whole big square: outline draws, fill fades in */}
          <rect x={140} y={260} width={472} height={232} fill={FILL_BASE} opacity={ease(f, 20, 20)} />
          {f < L(1) && <rect x={140} y={492} width={472} height={240} fill={FILL_BASE} opacity={ease(f, 20, 20)} />}
          <rect x={140} y={260} width={472} height={472} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray={1888} strokeDashoffset={1888 * (1 - draw)} opacity={1 - 0.7 * tint} />
          {/* top strip T tint */}
          <rect x={140} y={260} width={472} height={232} fill="rgba(123,97,255,0.16)" opacity={tint} />
          {/* cut-out corner square */}
          {cutIn > 0 && (
            <>
              <rect x={372} y={492} width={240} height={240} fill="#f6f7fb" opacity={cutIn} />
              <rect x={372} y={492} width={240} height={240} fill="url(#hatch)" opacity={cutIn * (hatchOp / 0.55)} />
              <rect x={372} y={492} width={240} height={240} fill="none" stroke={RED} strokeWidth={6} strokeDasharray={cutFade > 0.5 ? '12 10' : undefined} opacity={cutIn} />
            </>
          )}
          {/* slice line */}
          {f >= L(1) && !done && <line x1={140} y1={492} x2={140 + 232 * ease(f, L(1), 14)} y2={492} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" />}
          {/* piece P (moves) */}
          {f >= L(1) && (
            <g transform={`translate(${cx} ${cy}) rotate(${ang}) translate(-116 -120)`}>
              <rect width={232} height={240} fill={FILL_BASE} stroke={C.ink} strokeWidth={6} />
              <rect width={232} height={240} fill="rgba(245,158,11,0.34)" opacity={tint} />
            </g>
          )}
          {/* final rectangle outline */}
          {done && <rect x={140} y={260} width={712} height={232} fill="none" stroke={C.ink} strokeWidth={7} />}
        </g>
      </Svg>
      {/* labels on the big square */}
      <Eq x={376} y={OY + 190} start={30} tex={T`n^2+18`} size={50} center />
      <Win from={30} to={L(1, 0.05)}>
        <div style={{ position: 'absolute', left: 78, top: OY + 496 - 34, transform: 'translate(-50%,0) rotate(-90deg)', whiteSpace: 'nowrap' }}><Tex tex={T`n^2+18`} size={50} /></div>
      </Win>
      <Win from={80} to={L(1, 0.05)}>
        <Eq x={492} y={OY + 565} start={0} tex={tr('6n')} size={56} center />
        <Eq x={660} y={OY + 590} start={0} tex={tr('6n')} size={56} center />
      </Win>
      {/* L2: sides of the rectangle */}
      <Eq x={732} y={OY + 190} start={L(2, 0.05)} tex={T`${to('6n')}`} size={50} center />
      <Svg>
        <g opacity={ease(f, L(2, 0.1), 12)} stroke={ORG} strokeWidth={7} strokeLinecap="round" fill="none">
          <path d={`M140 ${OY + 176} L852 ${OY + 176} M140 ${OY + 164} L140 ${OY + 188} M852 ${OY + 164} L852 ${OY + 188}`} />
        </g>
      </Svg>
      <Eq x={496} y={OY + 96} start={L(2, 0.25)} tex={to('n^2+18+6n')} size={54} center />
      <Win from={L(2, 0.5)}>
        <div style={{ position: 'absolute', left: 78, top: OY + 330, transform: 'translate(-50%,0) rotate(-90deg)', whiteSpace: 'nowrap' }}><Tex tex={tp('n^2+18-6n')} size={50} /></div>
      </Win>
      {/* right panel */}
      <Eq x={940} y={150} start={L(2, 0.65)} tex={T`n^4+324=`} size={54} />
      <Eq x={940} y={235} start={L(2, 0.8)} tex={T`${tp('(n^2+18-6n)')}${to('(n^2+18+6n)')}`} size={54} />
      <Win from={L(3)}>
        <Eq x={940} y={370} start={L(3, 0.05)} tex={T`n=5:\;n^2+18=43,\;6n=30`} size={50} />
        <Eq x={940} y={470} start={L(3, 0.3)} tex={tp('43-30=13')} size={58} />
        <Eq x={940} y={570} start={L(3, 0.55)} tex={to('43+30=73')} size={58} />
        <Eq x={940} y={680} start={L(3, 0.85)} tex={T`949=13\times73`} size={52} color={GRN} />
        <div style={{ position: 'absolute', left: 1330, top: 690, opacity: ease(f, L(3, 0.9), 8) }}><InlineIcon size={52} /></div>
      </Win>
    </>
  );
};

// ---------- solution 1: why neither factor is 1 ----------
const CheckScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 600;
  const pulse = 1 + 0.06 * Math.max(0, Math.sin(((f - L(0, 0.55)) / 14) * Math.PI)) * (f >= L(0, 0.55) && f < L(0, 0.55) + 28 ? 1 : 0);
  return (
    <>
      <Svg>
        <g opacity={ease(f, 0, 12)}>
          <rect x={120} y={200} width={356} height={116} fill="rgba(245,158,11,0.18)" stroke={C.ink} strokeWidth={6} />
          <rect x={120} y={200} width={116} height={116} fill="rgba(123,97,255,0.22)" stroke="none" />
          <path d="M120 200 L120 316" stroke={PUR} strokeWidth={12} />
          <path d="M120 200 L476 200" stroke={ORG} strokeWidth={12} />
        </g>
      </Svg>
      <Label x={298} y={134} start={4} size={46} weight={800} color={ORG} center>longer</Label>
      <Label x={50} y={330} start={4} size={46} weight={800} color={PUR}>shorter</Label>
      <Eq x={X} y={120} start={L(0, 0.05)} tex={T`\text{output}=${tp('\\text{shorter}')}\times${to('\\text{longer}')}`} size={54} />
      <div style={{ position: 'absolute', left: 90, top: 400, width: 450, height: 220, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${ORG}`, background: '#fff', padding: '22px 26px', fontSize: 52, fontWeight: 900, lineHeight: 1.25, color: C.ink, textAlign: 'center', ...fadeUp(f, L(0, 0.5)), transform: `scale(${pulse})` }}>
        1 × prime<br /><span style={{ color: RED }}>= still prime!</span>
      </div>
      <Eq x={X} y={225} start={L(1, 0.35)} tex={T`n^2-6n+18=(n-3)^2+9`} size={54} />
      <Eq x={X} y={320} start={L(2, 0.3)} tex={T`(n-3)^2+9=n^2-6n+${tg('9+9')}`} size={54} />
      <Eq x={X + 60} y={405} start={L(2, 0.7)} tex={T`=n^2-6n+${tg('18')}`} size={54} />
      <Eq x={X} y={485} start={L(3, 0.1)} tex={T`(n-3)^2\ge0`} size={54} />
      <Eq x={X} y={570} start={L(3, 0.45)} tex={T`\Rightarrow\;${tp('\\text{shorter}')}\ge9`} size={54} />
      <Eq x={X} y={655} start={L(3, 0.75)} tex={T`${to('\\text{longer}')}>${tp('\\text{shorter}')}`} size={54} />
      <Chip x={X} y={745} start={L(4, 0.1)} color={RED} size={48}><InlineIcon bad size={42} />both factors &gt; 1: never prime</Chip>
      <Badge x={330} y={730} value="A · 0" start={L(4, 0.85)} />
      <Chime start={L(4) + scene.lines[4].frames - 6} />
      <Confetti x={330} y={730} start={L(4) + scene.lines[4].frames - 6} seed={7} />
    </>
  );
};

// ---------- solution 2: table ----------
const TROWS = [
  { n: '1', o: '325', s: '13', b: '25', ds: '4', ss: '2', db: '16', sb: '4' },
  { n: '2', o: '340', s: '10', b: '34', ds: '1', ss: '1', db: '25', sb: '5' },
  { n: '3', o: '405', s: '9', b: '45', ds: '0', ss: '0', db: '36', sb: '6' },
  { n: '4', o: '580', s: '10', b: '58', ds: '1', ss: '1', db: '49', sb: '7' },
  { n: '5', o: '949', s: '13', b: '73', ds: '4', ss: '2', db: '64', sb: '8' },
];
const CX = { n: 130, o: 350, s: 580, b: 790 };
const TY = (i: number) => 222 + i * 84;
const TableHead: React.FC = () => (
  <>
    <Eq x={CX.n} y={135} start={0} tex="n" size={56} center color={C.muted} />
    <Eq x={CX.o} y={135} start={0} tex="n^4+324" size={52} center color={C.muted} />
    <Eq x={CX.s} y={135} start={0} tex={T`\text{small}`} size={52} center color={PUR} />
    <Eq x={CX.b} y={135} start={0} tex={T`\text{big}`} size={52} center color={ORG} />
  </>
);
const TableRows: React.FC<{ starts: number[] }> = ({ starts }) => (
  <>
    {TROWS.map((r, i) => (
      <div key={i}>
        <Eq x={CX.n} y={TY(i)} start={starts[i]} tex={r.n} size={58} center />
        <Eq x={CX.o} y={TY(i)} start={starts[i] + 2} tex={r.o} size={58} center />
        <Eq x={CX.s} y={TY(i)} start={starts[i] + 5} tex={tp(r.s)} size={58} center />
        <Eq x={685} y={TY(i)} start={starts[i] + 5} tex={T`\times`} size={48} center color={GREY} />
        <Eq x={CX.b} y={TY(i)} start={starts[i] + 8} tex={to(r.b)} size={58} center />
      </div>
    ))}
  </>
);
const tableStarts = (scene: Scene) => [at(scene, 1, 0.25), at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 3, 0.1), at(scene, 3, 0.65)];

const Sol2Table: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TableHead />
      <TableRows starts={tableStarts(scene)} />
      <Chip x={1010} y={300} start={L(0, 0.35)} color={PUR} soft size={54}>hunt for factor pairs</Chip>
      <Label x={1010} y={420} start={L(2, 0.3)} size={48} weight={700} color={C.muted} w={800}>340 = 17 × 20 too, but we keep the pairs that fit one pattern</Label>
    </>
  );
};

const Sol2Spot: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const C1 = 1130;
  const C2 = 1590;
  const rect = ease(f, L(3, 0.3), 12);
  return (
    <>
      <TableHead />
      <TableRows starts={[-20, -20, -20, -20, -20]} />
      <Eq x={C1} y={110} start={L(0, 0.02)} tex={T`\text{small}-9`} size={52} center color={PUR} />
      <Eq x={C2} y={110} start={L(1, 0.02)} tex={T`\text{big}-9`} size={52} center color={ORG} />
      {TROWS.map((r, i) => (
        <div key={i}>
          <Eq x={C1 - 120} y={TY(i)} start={L(0, 0.15 + i * 0.1)} tex={tp(r.ds)} size={58} />
          <Eq x={C1 - 30} y={TY(i)} start={L(0, 0.6 + i * 0.07)} tex={tp(`=${r.ss}^2`)} size={58} />
          <Eq x={C2 - 130} y={TY(i)} start={L(1, 0.15 + i * 0.1)} tex={to(r.db)} size={58} />
          <Eq x={C2 - 30} y={TY(i)} start={L(1, 0.6 + i * 0.07)} tex={to(`=${r.sb}^2`)} size={58} />
        </div>
      ))}
      <Win from={L(2)} to={L(3)}>
        <Eq x={130} y={665} start={L(2, 0.1)} tex={T`\text{small}=${tp('(n-3)^2+9')}`} size={54} />
        <Eq x={130} y={755} start={L(2, 0.55)} tex={T`\text{big}=${to('(n+3)^2+9')}`} size={54} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={130} y={665} start={L(3, 0.05)} tex={T`${tp('(n-3)^2+9')}=n^2-6n+18`} size={54} />
        <Eq x={130} y={755} start={L(3, 0.2)} tex={T`${to('(n+3)^2+9')}=n^2+6n+18`} size={54} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Svg>
          <g opacity={rect}>
            <rect x={1000} y={715} width={400} height={90} fill="rgba(245,158,11,0.18)" stroke={C.ink} strokeWidth={5} />
            <path d="M1000 715 L1000 805" stroke={PUR} strokeWidth={12} />
            <path d="M1000 715 L1400 715" stroke={ORG} strokeWidth={12} />
          </g>
        </Svg>
        <Eq x={1200} y={640} start={L(3, 0.3)} tex={to('n^2+6n+18')} size={50} center />
        <Eq x={1425} y={725} start={L(3, 0.45)} tex={tp('n^2-6n+18')} size={50} />
      </Win>
      <Box x={130} y={680} w={1500} h={130} start={L(4)} color={GRN} />
      <Label x={880} y={715} start={L(4, 0.1)} size={56} weight={900} center>No square in sight? Try a small table.</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCorner: React.FC<{ start: number; red: number[] }> = ({ start, red }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 560, top: 110, display: 'flex', gap: 14, opacity: ease(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const r = red[i] !== undefined && f >= red[i];
        return (
          <div key={i} style={{ background: i === 0 ? GRN : r ? RED : '#fff', color: i === 0 || r ? '#fff' : C.ink, border: `4px solid ${i === 0 ? GRN : r ? RED : C.line}`, borderRadius: 16, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 52, fontWeight: 800, transform: `scale(${r ? 1.08 : 1})` }}>
            <span style={{ fontSize: 34, color: i === 0 || r ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
          </div>
        );
      })}
    </div>
  );
};
const TCard: React.FC<{ i: number; start: number; n: string; val: string; fac?: { start: number; tex: string }; q?: number; prime?: { start: number; tex: string }; letter: string; count: string }> = ({ i, start, n, val, fac, q, prime, letter, count }) => {
  const f = useCurrentFrame();
  const x = 100 + i * 440;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 225, width: 410, height: 410, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12), textAlign: 'center' }}>
        <div style={{ marginTop: 18 }}><Tex tex={n} size={56} color={C.muted} /></div>
        <div style={{ marginTop: 8 }}><Tex tex={val} size={62} /></div>
        {q !== undefined && (!fac || f < fac.start) && !(prime && f >= prime.start) && <div style={{ marginTop: 26, fontSize: 56, fontWeight: 900, color: GREY, opacity: ease(f, q, 8) }}>prime?</div>}
        {fac && <div style={{ marginTop: 16, opacity: ease(f, fac.start, 10) }}><Tex tex={fac.tex} size={52} color={PUR} /></div>}
        {fac && <div style={{ marginTop: 10, fontSize: 52, fontWeight: 900, color: RED, opacity: ease(f, fac.start + 10, 10) }}>not prime</div>}
        {prime && <div style={{ marginTop: 14, opacity: ease(f, prime.start, 10), fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>smallest prime factor<br /><Tex tex={prime.tex} size={52} color={PUR} /></div>}
      </div>
      <Chip x={x + 205} y={650} start={start + 12} color={RED} size={50} center soft>{letter} · {count}</Chip>
    </>
  );
};
const TrapsScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCorner start={0} red={[0, L(0, 0.2), L(1, 0.4), L(3, 0.1), L(3, 0.55)].map((v, i) => (i === 0 ? INF : v))} />
      <TCard i={0} start={L(0, 0.05)} n={T`n=5`} val="949" fac={{ start: L(0, 0.55), tex: T`=13\times73` }} letter="B" count="1" />
      <TCard i={1} start={L(1, 0.3)} n={T`n=25`} val={T`390{,}949`} q={L(1, 0.5)} fac={{ start: L(2, 0.2), tex: T`=493\times793` }} letter="C" count="2" />
      <TCard i={2} start={L(3, 0.05)} n={T`n=35`} val={T`1{,}500{,}949`} q={L(3, 0.2)} prime={{ start: L(4, 0.15), tex: T`1{,}033` }} letter="D" count="3" />
      <TCard i={3} start={L(3, 0.5)} n={T`n=55`} val={T`9{,}150{,}949`} q={L(3, 0.65)} prime={{ start: L(4, 0.5), tex: T`2{,}713` }} letter="E" count="4" />
      <Label x={100} y={765} start={L(2, 0.7)} size={48} weight={700} color={C.muted}>15 and 45 are skipped: the output is divisible by 3</Label>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 240, top: 140, width: 1440, boxSizing: 'border-box', background: '#fff', border: `6px solid ${PUR}`, borderRadius: 30, padding: '18px 34px', fontSize: 54, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 16) }}>
      For how many positive integers <Tex tex="n" size={54} /> is <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`n^4+4`} size={54} /></span> a prime number?
    </div>
  );
};
const VariantScene: SceneComponent = () => <VariantCard start={4} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard />
    <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 140;
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 128, width: 1130, height: 712, borderRadius: 34, background: '#fff', border: `5px solid ${C.line}`, boxSizing: 'border-box', boxShadow: '0 6px 24px rgba(30,40,80,0.07)' }} />
      <Eq x={X} y={150} start={L(0, 0.15)} tex={T`4=2^2`} size={56} />
      <Eq x={X} y={235} start={L(0, 0.55)} tex={T`(n^2+2)^2=n^4+4n^2+4`} size={56} />
      <Eq x={X} y={325} start={L(1, 0.45)} tex={T`n^4+4=(n^2+2)^2-(2n)^2`} size={56} />
      <Eq x={X} y={415} start={L(2, 0.45)} tex={T`=${tp('(n^2+2-2n)')}${to('(n^2+2+2n)')}`} size={56} />
      <Eq x={X} y={505} start={L(3, 0.1)} tex={T`${tp('n^2-2n+2')}=(n-1)^2+1`} size={56} />
      <Eq x={X} y={595} start={L(3, 0.6)} tex={T`n=1:\;0+1=${tp('1')}`} size={56} />
      <Eq x={X} y={690} start={L(4, 0.1)} tex={T`1^4+4=1\times5=5`} size={56} color={GRN} />
      <Chip x={820} y={695} start={L(4, 0.6)} color={GRN} size={46}><InlineIcon size={40} />prime</Chip>
      <Eq x={1300} y={190} start={L(5, 0.1)} tex={T`n\ge2:`} size={56} />
      <Label x={1300} y={280} start={L(5, 0.25)} size={50} weight={800} w={540}>both factors are bigger than 1</Label>
      <Chip x={1300} y={420} start={L(5, 0.45)} color={RED} size={48}><InlineIcon bad size={42} />not prime</Chip>
      <Badge x={1560} y={640} value="1" start={L(5, 0.85)} />
      <Chime start={L(5) + scene.lines[5].frames - 6} />
      <Confetti x={1560} y={640} start={L(5) + scene.lines[5].frames - 6} seed={11} />
    </>
  );
};

// ---------- recap ----------
const MiniCut: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <g opacity={ease(f, start, 14)}>
        <rect x={x} y={y} width={200} height={200} fill={FILL_BASE} stroke={C.ink} strokeWidth={6} />
        <rect x={x + 100} y={y + 100} width={100} height={100} fill="url(#hatch2)" stroke={RED} strokeWidth={5} />
        <path d={`M${x + 250} ${y + 100} L${x + 380} ${y + 100} M${x + 345} ${y + 70} L${x + 385} ${y + 100} L${x + 345} ${y + 130}`} fill="none" stroke={PUR} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={x + 430} y={y + 50} width={330} height={100} fill="rgba(245,158,11,0.18)" stroke={C.ink} strokeWidth={6} />
        <path d={`M${x + 430} ${y + 50} L${x + 430} ${y + 150}`} stroke={PUR} strokeWidth={12} />
        <path d={`M${x + 430} ${y + 50} L${x + 760} ${y + 50}`} stroke={ORG} strokeWidth={12} />
      </g>
      <defs>
        <pattern id="hatch2" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={14} height={14} fill="rgba(239,67,67,0.22)" />
          <line x1={0} y1={0} x2={0} y2={14} stroke={RED} strokeWidth={5} />
        </pattern>
      </defs>
    </Svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={130} start={0} size={60} weight={900} color={C.muted} center>The big idea</Label>
        <Eq x={960} y={230} start={L(0, 0.2)} tex={T`(\text{big square})-(\text{square})`} size={64} center />
        <MiniCut x={560} y={380} start={L(0, 0.45)} />
      </Win>
      <Win from={L(1)} to={L(2) + 10}>
        <Label x={960} y={130} start={L(1)} size={60} weight={900} color={C.muted} center>A prime hides…</Label>
        <Box x={260} y={230} w={1400} h={150} start={L(1) + 6} color={PUR} />
        <Eq x={330} y={275} start={L(1) + 14} tex={T`n^4+324`} size={60} />
        <Label x={760} y={285} start={L(1) + 20} size={50} weight={800}>smaller factor ≥ 9: <span style={{ color: GRN }}>0 primes</span></Label>
        <Box x={260} y={430} w={1400} h={150} start={L(1, 0.4)} color={GRN} />
        <Eq x={330} y={475} start={L(1, 0.4) + 8} tex={T`n^4+4`} size={60} />
        <Label x={760} y={485} start={L(1, 0.4) + 14} size={50} weight={800}>smaller factor = 1 at n = 1: <span style={{ color: GRN }}>1 prime</span></Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'digits-even': DigitsEven,
  'digits-odd': DigitsOdd,
  'digits-five': DigitsFive,
  'sol1-square': SolSquare,
  'sol1-area': AreaScene,
  'sol1-check': CheckScene,
  'sol2-table': Sol2Table,
  'sol2-spot': Sol2Spot,
  traps: TrapsScene,
  variant: VariantScene,
  try2: Pause2,
  'var-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the puzzle only (5⁴ + 324 = 949, prime?), no solving step.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Crack', 'n⁴ +', <span key="z" style={{ color: RED }}>324!</span>]}>
    <div style={{ width: 600, height: 460, margin: '40px 0', boxSizing: 'border-box', background: '#fff', border: `9px solid ${C.ink}`, borderRadius: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <Tex tex={T`5^4+324=949`} size={56} />
      <div style={{ fontSize: 110, fontWeight: 900, color: PUR }}>prime?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
