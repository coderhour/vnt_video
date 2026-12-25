import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-twentieth-power-ends-01';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa3b5';
const TEAL_BG = '#bff0dd';
const VIO_BG = '#e3dcff';
const RED_BG = '#fde2e2';
const OUT_BG = '#eceef4';
const OUT_FG = '#b7bdcb';

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✗</div>;
};

const Tick: React.FC<{ x: number; y: number; start: number; children?: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; dashed?: boolean; r?: number; children?: React.ReactNode; fs?: number; color?: string }> = ({ x, y, w, h, start, bg = '#fff', border, dashed, r = 22, children, fs = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: border ? `7px ${dashed ? 'dashed' : 'solid'} ${border}` : 'none', borderRadius: r, opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color, boxShadow: border && !dashed ? '0 6px 20px rgba(30,40,80,0.08)' : 'none', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Rule card: [even] 1 -> fifth power -> ...01 */
const RULE = T`\boxed{\text{even}}\,1\ \xrightarrow{\text{ fifth power }}\ \cdots 01`;

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.6 }}>
    {children}
  </div>
);
const qtext = (e: string, sz: number, m1 = INF, m2 = INF, m3 = INF, m4 = INF) => (
  <>
    For how many integers <Tex tex="k" size={sz} /> with <Mark on={m1}><Tex tex={T`1\le k\le100`} size={sz} /></Mark> does{' '}
    <Mark on={m2}><Tex tex={`k^{${e}}`} size={sz} /></Mark> leave <Mark on={m3}>remainder 1</Mark> when divided by <Mark on={m4}>100</Mark>?
  </>
);
const CHOICES = ['20', '40', '50', '60', '80'];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; start?: (i: number) => number }> = ({ cx, y, size, start = () => -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ opacity: ease(f, start(i), 10), transform: `translateY(${(1 - ease(f, start(i), 10)) * 20}px)`, background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- Fig A: the machine ----------
const Machine: React.FC<{ copies: number; kIn: number; brace: number; fill: number }> = ({ copies, kIn, brace, fill }) => {
  const f = useCurrentFrame();
  const kp = ease(f, kIn, 16);
  const fp = pop(f, fill);
  return (
    <>
      <div style={{ position: 'absolute', left: 610, top: 250, width: 700, height: 360, boxSizing: 'border-box', borderRadius: 40, background: '#fff', border: `8px solid ${VIO}`, boxShadow: '0 10px 40px rgba(30,40,80,0.10)' }} />
      <div style={{ position: 'absolute', left: 596, top: 390, width: 28, height: 100, borderRadius: 8, background: '#2b2f44' }} />
      <div style={{ position: 'absolute', left: 440, top: 385, width: 130, height: 130, borderRadius: 26, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: kp, transform: `translateX(${(1 - kp) * -240}px)`, boxShadow: '0 8px 24px rgba(123,97,255,0.35)' }}>
        <Tex tex="k" size={96} color="#fff" />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <Tex tex={T`k\times k\times\cdots\times k`} size={66} />
      </div>
      {f >= brace && (
        <>
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, brace, 10) }} width={1920} height={1080}>
            <path d="M700 420 v26 H1220 v-26" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
          </svg>
          <Label x={960} y={470} start={brace} size={56} weight={900}>{copies} copies</Label>
        </>
      )}
      <div style={{ position: 'absolute', left: 1310, top: 430, width: 60, height: 8, background: C.ink, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: 1370, top: 330, width: 320, height: 200, boxSizing: 'border-box', borderRadius: 30, background: '#f0f2f8', border: `8px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
        {f < fill ? (
          <span style={{ fontSize: 110, fontWeight: 900, color: GREY }}>…</span>
        ) : (
          ['0', '1'].map((d) => (
            <div key={d} style={{ width: 120, height: 150, borderRadius: 20, background: '#fff', border: `6px solid ${TEAL}`, color: TEAL, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${fp})` }}>{d}</div>
          ))
        )}
      </div>
      {f >= fill + 10 && <div style={{ position: 'absolute', left: 1530, top: 215, transform: `translateX(-50%) scale(${pop(f, fill + 10)})`, fontSize: 96, color: C.amber }}>★</div>}
    </>
  );
};

// ---------- Fig B: the 100-board ----------
const DIG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
type Shade = (r: number, d: number, f: number) => { bg: string; fg: string };
const PLAIN = { bg: '#fff', fg: C.muted };
const Board: React.FC<{ x?: number; y?: number; s?: number; start?: number; shade: Shade; header?: boolean }> = ({ x = 124, y = 125, s = 0.9, start = -20, shade, header = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', opacity: ease(f, start, 10) }}>
      {header && DIG.map((d, c) => {
        const sh = shade(-1, d, f);
        return <div key={d} style={{ position: 'absolute', left: 160 + 78 * c - 36 - 124, top: 0, width: 72, height: 56, borderRadius: 14, background: sh.bg === '#fff' ? 'transparent' : sh.bg, color: sh.bg === '#fff' ? C.ink : sh.fg, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>;
      })}
      {Array.from({ length: 100 }, (_, i) => {
        const r = Math.floor(i / 10), c = i % 10, d = DIG[c], n = 10 * r + c + 1;
        const sh = shade(r, d, f);
        return <div key={i} style={{ position: 'absolute', left: 160 + 78 * c - 36 - 124, top: 180 + 70 * r - 32 - 82, width: 72, height: 64, borderRadius: 12, boxSizing: 'border-box', background: sh.bg, color: sh.fg, fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: sh.bg === '#fff' ? `2px solid ${C.line}` : '2px solid transparent' }}>{n}</div>;
      })}
    </div>
  );
};
/** Column d goes out (red flash, then grey) at frame o; purple (still in the game) from p; teal winners row by row via w(row). */
const outShade = (o: Record<number, number>, p: number, w?: (r: number) => number): Shade => (r, d, f) => {
  const out = o[d] ?? INF;
  if (f >= out + 14) return { bg: OUT_BG, fg: OUT_FG };
  if (f >= out) return { bg: RED_BG, fg: RED };
  if (w && f >= w(Math.max(r, 0)) && [1, 3, 7, 9].includes(d)) return { bg: TEAL_BG, fg: '#0a9e69' };
  if (f >= p && [1, 3, 7, 9].includes(d)) return { bg: VIO_BG, fg: VIO };
  return PLAIN;
};

// ---------- intro / question / asked / try1 ----------
const Intro: SceneComponent = ({ scene }) => (
  <Machine copies={20} kIn={at(scene, 0, 0.05)} brace={at(scene, 0, 0.4)} fill={at(scene, 1, 0.55)} />
);

const Question: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} sz={58}>{qtext('20', 58, b(0, 0.35), b(0, 0.7), b(1, 0.3), b(1, 0.7))}</QCard>
      <ChoiceRow cx={960} y={540} size={76} start={(i) => b(2, 0.05 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={140} tex={T`\cdots\,7\,3\,\boxed{4\,6}\ \div 100\ \to\ \text{remainder }46`} start={b(0, 0.15)} size={74} />
      <Eq x={960} y={250} tex={T`7346=73\times100+46`} start={b(0, 0.5)} size={70} />
      <Eq x={960} y={420} tex={T`\text{remainder }1=\text{ending }01`} start={b(1, 0.1)} size={84} color={TEAL} />
      <Label x={960} y={545} start={b(1, 0.35)} size={52} color={C.muted}>1 counts too: 1 → 01</Label>
      <Chip x={960} y={660} start={b(1, 0.65)} color={VIO} size={60}>count the winners</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46}>{qtext('20', 46)}</QCard>
    <ChoiceRow cx={680} y={500} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const S1Out: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const evens = [2, 4, 6, 8, 0];
  const o: Record<number, number> = {};
  evens.forEach((d, i) => { o[d] = b(1, 0.45 + 0.08 * i); });
  o[5] = b(2, 0.55);
  const shade = outShade(o, b(3, 0.15));
  return (
    <>
      <Board start={b(0, 0.1)} shade={shade} />
      <Win from={b(1, 0.4)}>
        <Eq x={1340} y={190} tex={T`\text{even}\times\text{even}=\text{even}`} start={b(1, 0.45)} size={60} />
        <Cross x={1800} y={225} start={b(1, 0.7)} size={70} />
      </Win>
      <Win from={b(2, 0.5)}>
        <Eq x={1340} y={350} tex={T`5\times5=25,\ 25\times5=125`} start={b(2, 0.55)} size={58} />
        <Cross x={1800} y={385} start={b(2, 0.85)} size={70} />
      </Win>
      <Win from={b(3, 0.12)}>
        <Label x={1400} y={500} start={b(3, 0.12)} size={52} color={VIO} weight={900}>still in the game</Label>
        {[1, 3, 7, 9].map((d, i) => <Chip key={d} x={1130 + i * 150} y={590} start={b(3, 0.15 + 0.05 * i)} color={VIO} size={56}>{d}</Chip>)}
        {[1, 3, 7, 9].map((d, i) => <Label key={d} x={1130 + i * 150} y={690} start={b(3, 0.62)} size={110} color={VIO} weight={900}>?</Label>)}
      </Win>
    </>
  );
};

// Fig C: the tail ladder
const CX = [300, 630, 960, 1290, 1620];
const CY = 490;
const TAILS = ['81', '61', '41', '21', '01'];
const TailCard: React.FC<{ j: number; start: number; tens?: number; win?: boolean }> = ({ j, start, tens = INF, win }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = TAILS[j];
  return (
    <div style={{ position: 'absolute', left: CX[j] - 110, top: CY, width: 220, height: 150, boxSizing: 'border-box', borderRadius: 28, background: win ? TEAL_BG : '#fff', border: `7px solid ${win ? TEAL : VIO}`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, opacity: ease(f, start, 8), transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, start))})` }}>
      <span style={{ color: f >= tens ? TEAL : C.ink }}>{t[0]}</span>{t[1]}
    </div>
  );
};
const Arcs: React.FC<{ starts: number[] }> = ({ starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {starts.map((s, j) => f >= s && (
          <g key={j} opacity={ease(f, s, 8)}>
            <path d={`M${CX[j] + 105} ${CY + 8} Q${CX[j] + 165} ${CY - 56} ${CX[j] + 225} ${CY + 8}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={`M${CX[j] + 205} ${CY - 12} L${CX[j] + 227} ${CY + 8} L${CX[j] + 200} ${CY + 14}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      {starts.map((s, j) => <Eq key={j} x={CX[j] + 165} y={CY - 108} tex={T`\times81`} start={s} size={52} />)}
    </>
  );
};

const S1Three: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const cardT = [0.04, 0.2, 0.36, 0.52];
  const work = [T`=\textcolor{#9aa3b5}{65}61`, T`=\textcolor{#9aa3b5}{49}41`, T`=\textcolor{#9aa3b5}{33}21`, T`=\textcolor{#9aa3b5}{17}01`];
  return (
    <>
      <Eq x={530} y={126} tex={T`3^4=3\times3\times3\times3=81`} start={b(0, 0.2)} size={62} />
      <Eq x={1400} y={126} tex={T`3^{20}=(3^4)^5=81^5`} start={b(1, 0.05)} size={62} />
      <Eq x={530} y={214} tex={T`4\times5=20`} start={b(1, 0.3)} size={56} />
      <Label x={1400} y={214} start={b(1, 0.6)} size={52} color={VIO} weight={900}>keep the last two digits</Label>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-90px)' }}>
      <TailCard j={0} start={b(2, 0.0)} />
      {[0, 1, 2, 3].map((j) => <TailCard key={j} j={j + 1} start={b(2, cardT[j] + 0.08)} win={j === 3 && false} />)}
      <Arcs starts={cardT.map((t) => b(2, t + 0.06))} />
      {[0, 1, 2, 3, 4].map((j) => <Eq key={j} x={CX[j]} y={652} tex={`81^{${j + 1}}`} start={j === 0 ? b(2, 0) : b(2, cardT[j - 1] + 0.1)} size={52} color={C.muted} />)}
      {[0, 1, 2, 3].map((j) => <Eq key={j} x={CX[j + 1]} y={718} tex={`${TAILS[j]}\\times81`} start={b(2, cardT[j] + 0.1)} size={50} />)}
      {[0, 1, 2, 3].map((j) => <Eq key={j} x={CX[j + 1]} y={776} tex={work[j]} start={b(2, cardT[j] + 0.14)} size={50} />)}
      <Win from={b(2, 0.72)}>
        <Box x={CX[4] - 110} y={CY} w={220} h={150} start={b(2, 0.72)} bg={TEAL_BG} border={TEAL} r={28} fs={92}>01</Box>
      </Win>
      </div>
      <Tick x={960} y={755} start={b(2, 0.88)}>3 wins</Tick>
    </>
  );
};

const S1Why: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tensT = [0.1, 0.2, 0.3, 0.4, 0.5];
  const tens = ['8', '16', '24', '32', '40'];
  const hl = ['8', '1\\textcolor{#0cc281}{6}', '2\\textcolor{#0cc281}{4}', '3\\textcolor{#0cc281}{2}', '4\\textcolor{#0cc281}{0}'];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - ease(f, 0, 14)) * -90}px)` }}>
        {TAILS.map((_, j) => <TailCard key={j} j={j} start={-20} tens={b(0, tensT[j])} />)}
        <Arcs starts={[-20, -20, -20, -20]} />
      </div>
      <Win from={0} to={b(1)}>
        <Eq x={960} y={150} tex={T`61\times81=61\times80+61=4880+61`} start={b(0, 0.05)} size={70} />
        <Label x={960} y={260} start={b(0, 0.3)} size={52} color={VIO} weight={900}>last digit 1 × 8 tens = 8 more tens</Label>
      </Win>
      {tens.map((t, j) => <Eq key={j} x={CX[j]} y={660} tex={j === 0 ? '8' : hl[j]} start={b(0, 0.15 + 0.12 * j)} size={64} color={C.ink} />)}
      <Win from={0} to={b(1)}><Label x={960} y={735} start={b(0, 0.7)} size={44} color={C.muted}>tens added so far</Label></Win>
      <Win from={b(1)} to={b(2)}>
        <Eq x={960} y={130} tex={T`5\times8=4\textcolor{#0cc281}{0}`} start={b(1, 0.1)} size={96} />
        <Eq x={960} y={275} tex={T`5\times0=\boxed{0},\quad 5\times2=1\boxed{0},\quad 5\times4=2\boxed{0},\quad 5\times6=3\boxed{0}`} start={b(1, 0.55)} size={52} />
      </Win>
      <Win from={b(2)}>
        <Eq x={960} y={170} tex={RULE} start={b(2, 0.2)} size={84} />
      </Win>
    </>
  );
};

// Fig D: area model of 23 x 23
const S1Square: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 240, Y0 = 200, U = 25;
  const list = [
    { tex: T`1\times1=01`, hi: T`1\times1=\textcolor{#0cc281}{0}1`, t: 0.48 },
    { tex: T`3\times3=09`, hi: T`3\times3=\textcolor{#0cc281}{0}9`, t: 0.08 },
    { tex: T`5\times5=25`, hi: T`5\times5=\textcolor{#0cc281}{2}5`, t: 0.62 },
    { tex: T`7\times7=49`, hi: T`7\times7=\textcolor{#0cc281}{4}9`, t: 0.76 },
    { tex: T`9\times9=81`, hi: T`9\times9=\textcolor{#0cc281}{8}1`, t: 0.9 },
  ];
  return (
    <>
      <Label x={X0 + 250} y={118} start={b(0, 0.4)} size={52} weight={900}>20</Label>
      <Label x={X0 + 537} y={118} start={b(0, 0.4)} size={52} weight={900}>3</Label>
      <Label x={X0 - 45} y={X0 + 190} start={b(0, 0.4)} size={52} weight={900}>20</Label>
      <Label x={X0 - 40} y={Y0 + 520} start={b(0, 0.4)} size={52} weight={900}>3</Label>
      <Box x={X0} y={Y0} w={23 * U} h={23 * U} start={b(0, 0.2)} border={C.ink} r={6} bg="#fff" />
      <Box x={X0} y={Y0} w={20 * U} h={20 * U} start={b(1, 0.1)} bg="#e4e7ef" r={4} fs={80} color={C.ink}>400</Box>
      <Box x={X0 + 20 * U} y={Y0} w={3 * U} h={20 * U} start={b(2, 0.15)} bg={TEAL} r={4} fs={48} color="#fff">60</Box>
      <Box x={X0} y={Y0 + 20 * U} w={20 * U} h={3 * U} start={b(2, 0.3)} bg={TEAL} r={4} fs={48} color="#fff">60</Box>
      <Box x={X0 + 20 * U} y={Y0 + 20 * U} w={3 * U} h={3 * U} start={b(3, 0.1)} bg={C.amber} r={4} />
      {f >= b(3, 0.1) && <div style={{ position: 'absolute', left: X0 + 23 * U + 6, top: Y0 + 20 * U + 37, width: 40, height: 5, background: C.amber }} />}
      <Label x={X0 + 23 * U + 78} y={Y0 + 20 * U + 6} start={b(3, 0.1)} size={64} color={C.amber} weight={900}>9</Label>
      <Win from={0}>
        <Label x={1400} y={140} start={b(0, 0.05)} size={58} weight={900}>Why is the tens digit even?</Label>
        <Eq x={1400} y={220} tex={T`23\times23`} start={b(0, 0.35)} size={72} />
      </Win>
      <Win from={b(1)} to={b(3)}>
        <Eq x={1400} y={370} tex={T`400=4\text{ hundreds},\ 0\text{ tens}`} start={b(1, 0.3)} size={56} />
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={1400} y={470} tex={T`60+60=6\text{ tens}+6\text{ tens}`} start={b(2, 0.25)} size={56} />
        <Label x={1400} y={570} start={b(2, 0.6)} size={52} color={TEAL} weight={900}>same strip twice = even</Label>
      </Win>
      <Win from={b(3, 0.02)} to={b(5)}>
        {list.map((it, j) => (
          <Eq key={j} x={1400} y={350 + 82 * j} tex={f >= b(4, 0.15 + 0.14 * j) ? it.hi : it.tex} start={b(3, it.t)} size={62} />
        ))}
      </Win>
      <Win from={b(5)}>
        <Eq x={1400} y={370} tex={T`400+60+60+9=5\textcolor{#0cc281}{2}9`} start={b(5, 0.1)} size={64} />
        <Label x={1400} y={480} start={b(5, 0.35)} size={52} color={TEAL} weight={900}>odd square → even tens digit</Label>
        <Eq x={1400} y={570} tex={T`(\text{even tens})+(\text{even tens})=\text{even tens}`} start={b(5, 0.6)} size={48} color={C.muted} />
      </Win>
    </>
  );
};

const S1Count: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { lab: T`k\text{ ends in}`, d: ['1', '3', '7', '9'], t: 0.0 },
    { lab: T`k^2\text{ ends in}`, d: ['1', '9', '9', '1'], t: 0.3 },
    { lab: T`k^4\text{ ends in}`, d: ['1', '1', '1', '1'], t: 0.62 },
  ];
  const f = useCurrentFrame();
  const shade = outShade({ 2: -100, 4: -100, 6: -100, 8: -100, 0: -100, 5: -100 }, -100, (r) => b(2, 0.03 + 0.065 * r));
  return (
    <>
      <Win from={0} to={b(2)}>
        {rows.map((r, i) => (
          <div key={i}>
            <Eq x={460} y={125 + 100 * i} tex={r.lab} start={b(0, r.t)} size={64} center />
            {r.d.map((d, j) => (
              <Box key={j} x={870 + j * 230} y={125 + 100 * i} w={170} h={90} start={b(0, r.t + 0.03 * j)} bg={i === 2 && f >= b(1, 0.75) ? TEAL_BG : VIO_BG} border={i === 2 && f >= b(1, 0.75) ? TEAL : undefined} fs={80} color={i === 2 && f >= b(1, 0.75) ? '#0a9e69' : VIO}>{d}</Box>
            ))}
          </div>
        ))}
        <Eq x={420} y={465} tex={T`k^4=(k^2)^2`} start={b(1, 0.1)} size={64} />
        <Chip x={1060} y={470} start={b(1, 0.25)} color={VIO} size={50} soft>odd square → even tens digit</Chip>
        <Chip x={1640} y={470} start={b(1, 0.4)} color={VIO} size={50} soft>ends in 1</Chip>
        <Eq x={960} y={585} tex={RULE} start={b(1, 0.5)} size={68} />
        <Eq x={960} y={715} tex={T`(k^4)^5=k^{20}\ \text{ends in }01`} start={b(1, 0.62)} size={72} />
        <Tick x={1700} y={725} start={b(1, 0.85)}>win</Tick>
      </Win>
      <Win from={b(2)}>
        <Board start={b(2)} shade={shade} />
        <Eq x={1400} y={260} tex={T`4\times10`} start={b(2, 0.45)} size={110} />
        <Eq x={1400} y={420} tex={T`=40`} start={b(2, 0.86)} size={130} color={OK} />
        <Chip x={1400} y={620} start={b(2, 0.9)} color={OK} size={64}>Choice B ✓</Chip>
        <Answer x={1740} y={500} value="40" start={b(2, 1)} chime={CHIME} />
        <Confetti x={1740} y={500} start={b(2, 1)} seed={7} />
      </Win>
    </>
  );
};

// ---------- Solution 2 ----------
const Gate: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, w = 360, start, color = VIO, children }) => (
  <Box x={x - w / 2} y={y} w={w} h={110} start={start} border={color} bg="#fff" r={55} fs={56}>{children}</Box>
);

const S2Split: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={b(2)}>
        <Eq x={960} y={140} tex={T`100=4\times25`} start={b(0, 0.35)} size={96} />
        <Gate x={560} y={320} start={b(1, 0.1)}>÷4 → 1</Gate>
        <Gate x={1360} y={320} start={b(1, 0.2)}>÷25 → 1</Gate>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, b(1, 0.4), 10) }} width={1920} height={1080}>
          <path d="M560 432 V480 H1360 V432 M960 480 V530" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
        <Gate x={960} y={535} start={b(1, 0.45)} color={OK}>÷100 → 1</Gate>
        <Eq x={960} y={690} tex={T`k^{20}-1\ \text{is a multiple of }4\text{ and of }25,\ \text{so of }100`} start={b(1, 0.65)} size={52} />
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={960} y={140} tex={T`k^2-1=(k-1)(k+1)`} start={b(2, 0.1)} size={84} />
        {[-1, 0, 1].map((o, i) => (
          <div key={i}>
            <Box x={640 + i * 300 - 100} y={300} w={200} h={120} start={b(2, 0.3 + 0.1 * i)} border={o === 0 ? VIO : TEAL} bg="#fff" r={24} fs={60}><Tex tex={o === 0 ? 'k' : o < 0 ? 'k-1' : 'k+1'} size={60} /></Box>
            {o !== 0 && <Chip x={640 + i * 300} y={450} start={b(2, 0.5)} color={TEAL} size={50}>even</Chip>}
          </div>
        ))}
        <Eq x={960} y={600} tex={T`7^2-1=6\times8`} start={b(2, 0.7)} size={84} />
      </Win>
      <Win from={b(3)}>
        <Eq x={960} y={150} tex={T`\text{even}\times\text{even}=\text{multiple of }4`} start={b(3, 0.05)} size={72} />
        <Eq x={960} y={290} tex={T`k^2:\ \div4\to1`} start={b(3, 0.3)} size={80} />
        <Eq x={960} y={420} tex={T`(k^2)^{10}=k^{20}:\ \div4\to1`} start={b(3, 0.55)} size={80} />
        <Tick x={960} y={600} start={b(3, 0.8)}>gate 4: k odd</Tick>
      </Win>
    </>
  );
};

const TOP = [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24];
const BOT = [3, 6, 9, 12, 18, 21, 24, 2, 8, 11, 14, 17, 23, 1, 4, 7, 13, 16, 19, 22];
const px = (i: number) => 150 + (i % 10) * 140;
const py = (i: number, y0: number) => y0 + Math.floor(i / 10) * 100;
const NCard: React.FC<{ x: number; y: number; start: number; v: string; color?: string; fs?: number }> = ({ x, y, start, v, color = VIO, fs = 56 }) => (
  <Box x={x} y={y} w={120} h={88} start={start} border={color} bg="#fff" r={18} fs={fs}>{v}</Box>
);

const S2Shuffle: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fly = b(1, 0.72);
  return (
    <>
      <Win from={0} to={b(2)}>
        {TOP.map((v, i) => {
          const land = fly + BOT.indexOf(v) + 18;
          return <NCard key={v} x={px(i)} y={py(i, 150)} start={b(0, 0.02 + 0.02 * i)} v={String(v)} color={f >= land && f < land + 14 ? OK : VIO} />;
        })}
        {[5, 10, 15, 20].map((v, i) => {
          const s = b(0, 0.3 + 0.03 * i), d = b(0, 0.6 + 0.03 * i);
          const k = Math.max(0, f - d);
          return (
            <div key={v} style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${k * k * 0.5}px)`, opacity: 1 - ease(f, d + 6, 14) }}>
              <NCard x={1700} y={150 + i * 100} start={s} v={String(v)} color={RED} />
              <Cross x={1760} y={194 + i * 100} start={b(0, 0.45 + 0.03 * i)} size={70} />
            </div>
          );
        })}
        <Win from={0} to={b(1)}><Label x={960} y={365} start={b(0, 0.8)} size={48} color={VIO} weight={900}>exactly 20 numbers below 25 that aren't multiples of 5</Label></Win>
        <Win from={b(1)}>
          <Label x={960} y={365} start={b(1)} size={52} color={C.ink} weight={900}>× 3, keep the remainder ÷ 25</Label>
          {BOT.map((v, i) => <NCard key={i} x={px(i)} y={py(i, 430)} start={b(1, 0.04 + 0.03 * i)} v={String(v)} color={TEAL} />)}
          <Eq x={960} y={700} tex={T`9\times3=27\to2`} start={b(1, 0.4)} size={72} />
          {BOT.map((v, i) => {
            const t = TOP.indexOf(v);
            const s = fly + i;
            const p = ease(f, s, 18);
            if (f < s || f >= s + 18) return null;
            return <div key={i} style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${(px(t) - px(i)) * p}px, ${(py(t, 150) - py(i, 430)) * p}px)`, opacity: 1 - 0.4 * p }}><NCard x={px(i)} y={py(i, 430)} start={-20} v={String(v)} color={OK} /></div>;
          })}
        </Win>
      </Win>
      <Win from={b(2)} to={b(3)}>
        <NCard x={760} y={190} start={b(2, 0.1)} v="a" color={VIO} fs={64} />
        <Label x={960} y={200} start={b(2, 0.25)} size={80} color={VIO} weight={900}>?</Label>
        <NCard x={1080} y={190} start={b(2, 0.1)} v="b" color={VIO} fs={64} />
        <Label x={960} y={290} start={b(2, 0.3)} size={48} color={C.muted}>same remainder?</Label>
        <Eq x={960} y={400} tex={T`3\times(a-b)=\text{multiple of }25\ ?`} start={b(2, 0.55)} size={76} />
      </Win>
      <Win from={b(3)}>
        <Eq x={960} y={150} tex={T`3\times(a-b)=\text{multiple of }25`} start={b(3, 0.02)} size={64} />
        <Label x={960} y={260} start={b(3, 0.15)} size={52} weight={900}>3 has no factor 5, so a − b must be a multiple of 25</Label>
        <Box x={460} y={380} w={23 * 40} h={90} start={b(3, 0.5)} bg={VIO} r={16} fs={48} color="#fff">biggest gap: 23</Box>
        <Box x={460} y={510} w={25 * 40} h={90} start={b(3, 0.62)} border={VIO} dashed bg="#fff" r={16} fs={48} color={VIO}>needs 25 or more</Box>
        <Cross x={1530} y={555} start={b(3, 0.8)} size={80} />
        <Label x={960} y={680} start={b(3, 0.88)} size={48} color={C.muted}>and none becomes a multiple of 5</Label>
      </Win>
    </>
  );
};

const S2Cancel: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={b(3)}>
        <Eq x={620} y={140} tex={T`\text{before: }P`} start={b(0, 0.15)} size={72} />
        <Eq x={1320} y={140} tex={T`\text{after: }P\times3^{20}`} start={b(0, 0.4)} size={72} />
        <Chip x={960} y={255} start={b(0, 0.7)} color={VIO} size={52} soft>same remainder ÷25</Chip>
        <Eq x={960} y={350} tex={T`(3\cdot1)(3\cdot2)\cdots(3\cdot24)=3^{20}\times P`} start={b(1, 0.15)} size={64} />
        <Eq x={960} y={465} tex={T`P\times3^{20}-P`} start={b(2, 0.1)} size={72} />
        <Eq x={960} y={575} tex={T`=P\times(3^{20}-1)`} start={b(2, 0.4)} size={72} />
        <Chip x={960} y={720} start={b(2, 0.7)} color={TEAL} size={52}>multiple of 25</Chip>
      </Win>
      <Win from={b(3)} to={b(4)}>
        <Chip x={560} y={170} start={b(3, 0.1)} color={RED} size={52} soft>P: no factor 5</Chip>
        <Eq x={960} y={300} tex={T`3^{20}-1=\text{multiple of }25`} start={b(3, 0.35)} size={76} />
        <Eq x={960} y={430} tex={T`3^{20}:\ \div25\to1`} start={b(3, 0.65)} size={84} />
        <Tick x={960} y={580} start={b(3, 0.85)}>gate 25</Tick>
      </Win>
      <Win from={b(4)} to={b(5)}>
        <Eq x={960} y={160} tex={T`3\to k`} start={b(4, 0.05)} size={84} />
        <Chip x={620} y={300} start={b(4, 0.2)} color={TEAL} size={52} soft>k not a multiple of 5</Chip>
        <Tick x={1400} y={298} start={b(4, 0.35)}>gate 25</Tick>
        <Chip x={620} y={450} start={b(4, 0.6)} color={TEAL} size={52} soft>k odd</Chip>
        <Tick x={1400} y={448} start={b(4, 0.75)}>gate 4</Tick>
      </Win>
      <Win from={b(5)}>
        <Eq x={600} y={170} tex="50" start={b(5, 0.05)} size={120} />
        <Eq x={960} y={170} tex="-\,10" start={b(5, 0.35)} size={120} />
        <Eq x={1350} y={170} tex="=40" start={b(5, 0.78)} size={120} color={OK} />
        <Label x={600} y={330} start={b(5, 0.08)} size={52} color={C.muted}>odd numbers</Label>
        <Label x={980} y={330} start={b(5, 0.4)} size={52} color={C.muted}>multiples of 5</Label>
        <Tick x={960} y={430} start={b(5, 0.9)}>40</Tick>
        <Sequence from={b(5, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.12} /></Sequence>
      </Win>
      <Win from={b(6)}>
        <Chip x={960} y={600} start={b(6, 0.15)} color={VIO} size={60}>power 20 = 20 cards in the shuffle</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; val: string; children: React.ReactNode }> = ({ y, start, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1200, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px' }}>
      <div style={{ width: 300, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>{val}
        <span style={{ width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  const ODD = [1, 3, 5, 7, 9];
  const shade: Shade = (r, d, f) => {
    if (f >= b(3)) return [5, 0].includes(d) ? { bg: OUT_BG, fg: OUT_FG } : [2, 4, 6, 8].includes(d) ? { bg: '#fde9c8', fg: C.amber } : PLAIN;
    if (f >= b(2)) return [2, 4, 6, 8, 0, 5].includes(d) ? { bg: RED_BG, fg: RED } : PLAIN;
    if (f >= b(1)) return d === 5 ? { bg: RED_BG, fg: RED } : ODD.includes(d) ? { bg: VIO_BG, fg: VIO } : PLAIN;
    if (r < 0) return PLAIN;
    return r < 5 ? { bg: VIO_BG, fg: VIO } : { bg: OUT_BG, fg: OUT_FG };
  };
  const lab = ['rows 51–100: forgot these', 'column 5: all lose', 'the losers: 60', 'evens sneak in'];
  const li = [0, 1, 2, 3];
  return (
    <>
      <TrapCard y={130} start={b(0, 0.1)} letter="A" val="20"><Tex tex={T`4\times5=20`} size={56} /><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>only up to 50</span></TrapCard>
      <TrapCard y={305} start={b(1, 0.1)} letter="C" val="50"><Tex tex={T`5^{20}\ \text{ends in }25`} size={56} /></TrapCard>
      <TrapCard y={480} start={b(2, 0.1)} letter="D" val="60"><Tex tex={T`50+10=60`} size={56} /><Tex tex={T`100-60=40`} size={56} /></TrapCard>
      <TrapCard y={655} start={b(3, 0.1)} letter="E" val="80"><Tex tex={T`100-20=80`} size={50} /><Tex tex={T`2^{20}=10485\textcolor{#ef4343}{76}`} size={50} /></TrapCard>
      <Board x={1330} y={180} s={0.62} start={b(0, 0.1)} shade={shade} header />
      {li.map((i) => <Win key={i} from={b(i)} to={i === 3 ? INF : b(i + 1)}><Label x={1570} y={680} start={b(i, 0.3)} size={48} color={i === 2 ? RED : C.muted} weight={900}>{lab[i]}</Label></Win>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={b(1)}>
        <Machine copies={10} kIn={-30} brace={b(0, 0.35)} fill={-30} />
      </Win>
      <Win from={b(1)}>
        <QCard w={1800} sz={58}>{qtext('10', 58)}</QCard>
        <Eq x={620} y={470} tex={T`10=2\times5`} start={b(2, 0.3)} size={84} />
        <Eq x={1300} y={470} tex={T`k^{10}=(k^2)^5`} start={b(2, 0.55)} size={84} />
      </Win>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={290} w={1240} sz={46}>{qtext('10', 46)}</QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <HeaderRow scene={scene} />
      <Win from={b(1)} to={b(2)}>
        <Eq x={960} y={290} tex={T`k^{10}=(k^2)^5`} start={b(1, 0.1)} size={84} />
        <Eq x={960} y={440} tex={RULE} start={b(1, 0.5)} size={80} />
      </Win>
      <Win from={b(2)} to={b(3)}>
        <Eq x={620} y={350} tex={T`1^2=01`} start={b(2, 0.2)} size={90} />
        <Eq x={1300} y={350} tex={T`9^2=81`} start={b(2, 0.5)} size={90} />
      </Win>
      <Win from={b(3)} to={b(4)}>
        <Eq x={620} y={350} tex={T`3^2=09`} start={b(3, 0.15)} size={80} />
        <Eq x={1300} y={350} tex={T`7^2=49`} start={b(3, 0.3)} size={80} />
        <Eq x={960} y={470} tex={T`9,\ 1,\ 9,\ 1,\ 9`} start={b(3, 0.55)} size={84} color={RED} />
        <Label x={960} y={575} start={b(3, 0.6)} size={48} color={C.muted}>last digits of 1, 2, 3, 4, 5 copies of 9</Label>
        <Eq x={960} y={660} tex={T`3^{10}=59049`} start={b(3, 0.8)} size={80} />
      </Win>
      <Win from={b(4)}>
        <Win from={b(4, 0.45)} to={b(4, 0.8)}><Eq x={800} y={380} tex={T`2\times10`} start={b(4, 0.45)} size={120} /></Win>
        <Win from={b(4, 0.8)}><Eq x={800} y={380} tex={T`2\times10=20`} start={b(4, 0.8)} size={120} color={OK} /></Win>
        <Answer x={1580} y={520} value="20" start={b(4, 1)} chime={CHIME} />
        <Confetti x={1580} y={520} start={b(4, 1)} seed={11} />
      </Win>
    </>
  );
};
/** Last-digit header row 1..9,0 for the variant: evens and 5 greyed (L0), 1 and 9 teal (L2), 3 and 7 red (L3). */
const HeaderRow: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {DIG.map((d, i) => {
        const outT = b(0, 0.35 + 0.06 * i);
        const out = [2, 4, 5, 6, 8, 0].includes(d) && f >= outT;
        const win = [1, 9].includes(d) && f >= b(2, 0.7);
        const lose = [3, 7].includes(d) && f >= b(3, 0.7);
        return (
          <Box key={d} x={330 + i * 130 - 50} y={140} w={100} h={100} start={b(0, 0.02 + 0.02 * i)} bg={out ? OUT_BG : win ? TEAL_BG : lose ? RED_BG : '#fff'} border={out ? undefined : win ? TEAL : lose ? RED : C.line} fs={64} color={out ? OUT_FG : win ? '#0a9e69' : lose ? RED : C.ink}>{d}</Box>
        );
      })}
      {DIG.map((d, i) => ([1, 9].includes(d) && f >= b(2, 0.7)) ? <Label key={d} x={330 + i * 130} y={250} start={b(2, 0.7)} size={72} color={OK} weight={900}>✓</Label> : null)}
      {DIG.map((d, i) => ([3, 7].includes(d) && f >= b(3, 0.7)) ? <Cross key={d} x={330 + i * 130} y={290} start={b(3, 0.7)} size={64} /> : null)}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const b = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={b(2)}>
        <Chip x={560} y={230} start={b(0, 0.1)} color={RED} size={64}>1. throw out</Chip>
        <Label x={960} y={235} start={b(0, 0.3)} size={80} color={C.muted}>→</Label>
        <Chip x={1360} y={230} start={b(0, 0.55)} color={TEAL} size={64}>2. check the rest</Chip>
        <Label x={560} y={350} start={b(0, 0.3)} size={48} color={C.muted}>evens and 5s</Label>
        <Eq x={960} y={500} tex={RULE} start={b(1, 0.2)} size={84} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  's1-out': S1Out,
  's1-three': S1Three,
  's1-why': S1Why,
  's1-square': S1Square,
  's1-count': S1Count,
  's2-split': S2Split,
  's2-shuffle': S2Shuffle,
  's2-cancel': S2Cancel,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two cards, 3^20 ends in 01 (check) and 5^20 ends in 25 (cross). No count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: TEAL }}>3 Wins.</span>, <span key="b" style={{ color: RED }}>5 Loses.</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      {[{ base: '3', tail: '01', col: OK, mark: '✓' }, { base: '5', tail: '25', col: RED, mark: '✗' }].map((c) => (
        <div key={c.base} style={{ width: 660, height: 230, boxSizing: 'border-box', background: '#fff', border: `8px solid ${c.col}`, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '0 16px' }}>
          <Tex tex={`${c.base}^{20}=`} size={70} />
          <span style={{ fontSize: 112, fontWeight: 900, color: c.col, whiteSpace: 'nowrap' }}>…{c.tail}</span>
          <span style={{ width: 64, height: 64, borderRadius: '50%', background: c.col, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.mark}</span>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
