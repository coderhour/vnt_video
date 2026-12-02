import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-raise-then-sale';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const JK = '#3c83f6'; // jacket / coat
const SH = '#c2255c'; // shirt / hat

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). Hyphenated numbers are one token ("twenty-five"). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const bc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;
const P = bc(VIO, 'p');
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- price tags ----------
type Kind = 'jacket' | 'shirt' | 'coat' | 'hat';
const KCOL: Record<Kind, string> = { jacket: JK, shirt: SH, coat: JK, hat: SH };
const Icon: React.FC<{ kind: Kind; color: string }> = ({ kind, color }) => {
  const d =
    kind === 'shirt'
      ? 'M22 8 L6 18 L12 30 L20 26 L20 56 L44 56 L44 26 L52 30 L58 18 L42 8 Q32 18 22 8 Z'
      : kind === 'jacket'
        ? 'M20 8 L6 18 L10 32 L18 28 L18 56 L46 56 L46 28 L54 32 L58 18 L44 8 L32 22 Z M32 22 L32 56'
        : kind === 'coat'
          ? 'M20 6 L6 16 L10 30 L18 26 L16 60 L48 60 L46 26 L54 30 L58 16 L44 6 L32 20 Z M32 20 L32 60'
          : 'M18 10 L46 10 L46 40 L18 40 Z M8 40 L56 40 L56 52 L8 52 Z M18 32 L46 32';
  return (
    <svg width={64} height={64} viewBox="0 0 64 64">
      <path d={d} fill="#fff" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          </svg>
  );
};

/** A price tag. `prices` = the text shown from each frame on (the last started one wins, with a pop). */
const Tag: React.FC<{ x: number; y: number; kind: Kind; label: string; prices: [string, number][]; start?: number; end?: number; scale?: number; check?: number }> = ({
  x, y, kind, label, prices, start = 0, end = INF, scale = 1, check = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = KCOL[kind];
  let cur = prices[0];
  for (const p of prices) if (f >= p[1]) cur = p;
  const pp = cur === prices[0] ? 1 : 0.9 + 0.1 * Math.min(1.15, pop(f, cur[1]));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: 470, height: 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${col}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 16, padding: '0 26px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
        <Icon kind={kind} color={col} />
        <span style={{ fontSize: 48, fontWeight: 800, color: col }}>{label}</span>
        <span style={{ marginLeft: 'auto', fontSize: 68, fontWeight: 900, color: C.ink, display: 'inline-block', transform: `scale(${pp})` }}>{cur[0]}</span>
      </div>
      {f >= check && (
        <div style={{ position: 'absolute', right: -22, top: -26, width: 64, height: 64, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, check)})` }}>✓</div>
      )}
    </div>
  );
};

// ---------- question card and the choice row ----------
const CHOICES = ['2', '4', '5', '20', '25'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({
  x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      A store raises every price by the {mk(m1, 'same whole number percent')}, from {mk(m2, '1% to 100%')}. Then a sale takes {mk(m3, '20% off every new price')}. After both changes, a {mk(m4, '50-dollar jacket')} and a {mk(m5, '35-dollar shirt')} each cost a {mk(m6, 'whole number of dollars')}. How many percents are possible?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 1-100 strip ----------
type Lit = { v: number; at: number; color: string; above?: boolean };
const PStrip: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; lits?: Lit[]; ends?: boolean; endsAt?: number }> = ({
  x0, x1, y, start, end = INF, lits = [], ends = true, endsAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => x0 + ((v - 1) / 99) * (x1 - x0);
  const p = ease(f, start, 22);
  const ea = endsAt ?? start + 14;
  const ticks = [1, ...Array.from({ length: 20 }, (_, k) => (k + 1) * 5)];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
      {ticks.map((v) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 2, top: y - 13, width: 4, height: 26, borderRadius: 2, background: MET, opacity: px(v) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
      ))}
      {ends && [1, 100].map((v) => {
        const hide = lits.some((l) => l.v === v && f >= l.at);
        return !hide && <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, opacity: ease(f, ea, 8) }}>{v}</div>;
      })}
      {lits.map((l) => (
        f >= l.at && (
          <div key={l.v}>
            <div style={{ position: 'absolute', left: px(l.v) - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: l.color, transform: `scale(${pop(f, l.at)})`, boxShadow: `0 4px 12px ${l.color}66` }} />
            <div style={{ position: 'absolute', left: px(l.v) - 60, top: l.above ? y - 78 : y + 22, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: l.color, opacity: ease(f, l.at, 8) }}>{l.v}</div>
          </div>
        )
      ))}
    </div>
  );
};

// ---------- chains of operations ----------
const Box: React.FC<{ start: number; color?: string; border?: string; children: React.ReactNode }> = ({ start, color = C.ink, border = '#cfd4e2', children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-block', opacity: ease(f, start, 8), transform: `scale(${0.85 + 0.15 * ease(f, start, 10)})`, background: '#fff', border: `4px solid ${border}`, borderRadius: 18, padding: '2px 18px', fontSize: 54, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</span>
  );
};
const Arr: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, start, 8), fontSize: 54, fontWeight: 900, color: MET }}>→</span>;
};
const Op: React.FC<{ start: number; color: string; children: React.ReactNode }> = ({ start, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ display: 'inline-block', opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</span>;
};

// ---------- intro ----------
const Sticker: React.FC<{ x: number; y: number; start: number; color: string; rot: number; children: React.ReactNode }> = ({ x, y, start, color, rot, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const t = Math.min(1, (f - start) / 10);
  const sc = 1 + (1 - t) * 0.8; // slaps down from big
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, t * 2), transform: `rotate(${rot}deg) scale(${sc})`, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.22)' }}>
      {children}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bub = wf(scene, 0, 'twenty') - 4;
  const sP = wf(scene, 0, 'raises');
  const sS = wf(scene, 0, 'both');
  const wrong = wf(scene, 0, 'mistake');
  const wob = f >= wrong ? Math.sin((f - wrong) * 1.3) * 4 * (1 - ease(f, wrong, 26)) : 0;
  return (
    <>
      <Tag x={140} y={160} scale={1.6} kind="jacket" label="Jacket" prices={[['$50', 0]]} />
      <Tag x={1030} y={160} scale={1.6} kind="shirt" label="Shirt" prices={[['$35', 0]]} />
      <Sticker x={190} y={380} start={sP} color={VIO} rot={-4}>+p%</Sticker>
      <Sticker x={520} y={380} start={sS} color={BLU} rot={3}>−20%</Sticker>
      <Sticker x={1080} y={380} start={sP + 6} color={VIO} rot={3}>+p%</Sticker>
      <Sticker x={1410} y={380} start={sS + 6} color={BLU} rot={-4}>−20%</Sticker>
      {f >= bub && (
        <div style={{ position: 'absolute', left: 560, top: 560, width: 800, textAlign: 'center', boxSizing: 'border-box', background: '#fff', border: `5px solid ${f >= wrong ? RED : VIO}`, borderRadius: 40, padding: '12px 20px', fontSize: 64, fontWeight: 900, color: f >= wrong ? RED : C.ink, opacity: ease(f, bub, 8), transform: `scale(${pop(f, bub)}) rotate(${wob}deg)`, boxShadow: '0 6px 22px rgba(30,40,80,0.12)' }}>
          Clara: 20 raises work
        </div>
      )}
      <Strike x={590} y={622} w={740} start={wrong + 4} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 5, 'two'), wf(scene, 5, 'four'), wf(scene, 5, 'five'), wf(scene, 5, 'twenty'), wf(scene, 5, 'twenty-five')];
  return (
    <>
      <QCard w={1800} sz={50} y={150} start={10} m1={wf(scene, 1, 'same')} m2={wf(scene, 2, 'one percent')} m3={wf(scene, 3, 'twenty percent')} m4={wf(scene, 4, 'fifty dollars')} m5={wf(scene, 4, 'thirty-five dollars')} m6={wf(scene, 4, 'whole number')} />
      <ChoiceRow x={60} y={505} size={54} start={10} pulses={pulses} />
      <Tag x={140 - 40 * k} y={160 + 510 * k} scale={1.6 - 0.6 * k} kind="jacket" label="Jacket" prices={[['$50', 0]]} />
      <Tag x={1030 - 410 * k} y={160 + 510 * k} scale={1.6 - 0.6 * k} kind="shirt" label="Shirt" prices={[['$35', 0]]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const cA = wf(scene, 0, 'up');
  const cB = wf(scene, 0, 'percent', 0, 0, 1);
  const cC = wf(scene, 0, 'down');
  const cD = wf(scene, 0, 'twenty') - 6;
  const cE = wf(scene, 0, 'percent', 0, 0, 2);
  const noC = wf(scene, 1, 'cents');
  const chain = (y: number, kind: Kind, price: string) => (
    <ChainAsked y={y} kind={kind} price={price} cA={cA} cB={cB} cC={cC} cD={cD} cE={cE} noC={noC} />
  );
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={466} size={48} />
      {chain(562, 'jacket', '$50')}
      {chain(655, 'shirt', '$35')}
      <EqSplit x={60} y={755} parts={[[T`\text{raise} = ${P}\%`, wf(scene, 0, 'p')]]} size={64} />
      <Chip x={620} y={760} start={wf(scene, 1, 'count')} color={GRN} soft size={48}>count the <V>p</V> with BOTH finals whole</Chip>
    </>
  );
};
const ChainAsked: React.FC<{ y: number; kind: Kind; price: string; cA: number; cB: number; cC: number; cD: number; cE: number; noC: number }> = ({ y, kind, price, cA, cB, cC, cD, cE, noC }) => {
  const f = useCurrentFrame();
  const bad = f >= noC;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      <Box start={0} border={KCOL[kind]}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <span style={{ transform: 'scale(0.8)', display: 'inline-block', margin: '-8px 0' }}><Icon kind={kind} color={KCOL[kind]} /></span>
          {price}
        </span>
      </Box>
      <Arr start={cA} />
      <Op start={cA} color={VIO}>+<span style={{ fontStyle: 'italic' }}>p</span>%</Op>
      <Arr start={cB} />
      <Box start={cB}>$ ?</Box>
      <Arr start={cC} />
      <Op start={cD} color={BLU}>−20%</Op>
      <Arr start={cE} />
      <Box start={cE} color={bad ? RED : C.ink} border={bad ? RED : '#cfd4e2'}>{bad ? '$xx.yy ✗' : '$ ?'}</Box>
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-swap ----------
const SwapChain: React.FC<{ x: number; y: number; kind: Kind; price: string; swapAt: number; end: number }> = ({ x, y, kind, price, swapAt, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const k = ease(f, swapAt, 26);
  const arc = Math.sin(Math.PI * k) * 46;
  const X1 = 250, X2 = 560;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 90, opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap' }}>
      <div style={{ position: 'absolute', left: 0, top: 0 }}><Box start={0} border={KCOL[kind]}>{price}</Box></div>
      <div style={{ position: 'absolute', left: 160, top: 0 }}><Arr start={0} /></div>
      <div style={{ position: 'absolute', left: X1 + (X2 - X1) * k, top: -arc }}><Op start={0} color={VIO}>+<span style={{ fontStyle: 'italic' }}>p</span>%</Op></div>
      <div style={{ position: 'absolute', left: X1 + (X2 - X1) * (1 - k), top: arc }}><Op start={0} color={BLU}>−20%</Op></div>
      <div style={{ position: 'absolute', left: 475, top: 0, opacity: ease(f, swapAt + 22, 8) }}><Arr start={0} /></div>
      <div style={{ position: 'absolute', left: 800, top: 0 }}><Arr start={0} /></div>
      <div style={{ position: 'absolute', left: 880, top: 0 }}><Box start={0}>$ ?</Box></div>
    </div>
  );
};
const Swap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Tag x={100} y={150} kind="jacket" label="Jacket" prices={[['$50', 0], ['$40', wf(scene, 1, 'forty')]]} />
      <Tag x={620} y={150} kind="shirt" label="Shirt" prices={[['$35', 0], ['$28', wf(scene, 1, 'twenty-eight')]]} />
      <SwapChain x={100} y={350} kind="jacket" price="$50" swapAt={wf(scene, 0, 'off', 0, 0, 0)} end={L1} />
      <SwapChain x={100} y={500} kind="shirt" price="$35" swapAt={wf(scene, 0, 'off', 0, 6, 0)} end={L1} />
      <Eq x={1000} y={620} start={wf(scene, 0, 'multiplies')} tex={T`-20\% = \times \dfrac{4}{5}`} size={64} />
      <EqSplit x={100} y={380} parts={[[T`50 \times \dfrac{4}{5}`, wf(scene, 1, 'fifty')], [T`= 40`, wf(scene, 1, 'forty')]]} size={64} />
      <EqSplit x={100} y={590} parts={[[T`35 \times \dfrac{4}{5}`, wf(scene, 1, 'thirty-five')], [T`= 28`, wf(scene, 1, 'twenty-eight')]]} size={64} />
    </>
  );
};

// ---------- sol1-jacket ----------
const JacketScene: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Tag x={100} y={150} kind="jacket" label="Jacket" prices={[['$40', 0]]} />
      <Tag x={620} y={150} kind="shirt" label="Shirt" prices={[['$28', 0]]} />
      <EqSplit x={100} y={340} size={68} parts={[[T`\text{gain} =`, wf(scene, 0, 'gains')], [T`40 \times`, wf(scene, 0, 'forty', 0, 0, 1)], [T`\dfrac{${P}}{100}`, wf(scene, 0, 'over', 0, 8)], [T`= \dfrac{2${P}}{5}`, wf(scene, 1, 'five', 0, -8)]]} />
      <Chip x={100} y={560} start={wf(scene, 1, 'multiple', 0, 4)} color={JK} soft size={60}><V>p</V> = multiple of 5</Chip>
    </>
  );
};

// ---------- sol1-shirt ----------
const ShirtScene: SceneComponent = ({ scene }) => {
  return (
    <>
      <Tag x={100} y={150} kind="jacket" label="Jacket" prices={[['$40', 0]]} check={wf(scene, 3, 'happy')} />
      <Tag x={620} y={150} kind="shirt" label="Shirt" prices={[['$28', 0]]} />
      <EqSplit x={100} y={340} size={68} parts={[[T`\text{gain} =`, wf(scene, 0, 'gains')], [T`28 \times`, wf(scene, 0, 'twenty-eight', 0, 0, 1)], [T`\dfrac{${P}}{100}`, wf(scene, 0, 'over', 0, 8)], [T`= \dfrac{7${P}}{25}`, wf(scene, 1, 'twenty-five', 0, -8)]]} />
      <Label x={100} y={510} center={false} size={54} color={SH} start={wf(scene, 1, 'seven', 0, -4, 1)}>7 and 25 share no factor</Label>
      <Label x={1000} y={510} center={false} size={52} color={SH} start={wf(scene, 2, 'divide')}>25 divides <V>p</V></Label>
      <Chip x={100} y={640} start={wf(scene, 2, 'multiple', 0, 0)} color={SH} soft size={60}><V>p</V> = multiple of 25</Chip>
      <Label x={800} y={640} center={false} size={80} color={MET} start={wf(scene, 3, 'multiple', 0, -2, 1)}>→</Label>
      <Chip x={930} y={640} start={wf(scene, 3, 'five') - 4} color={JK} soft size={60}><V>p</V> = multiple of 5</Chip>
      <Label x={880} y={750} center size={48} color={OK} start={wf(scene, 3, 'multiple', 0, 4, 1)}>also a multiple of 5</Label>
    </>
  );
};

// ---------- sol1-reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const lits: Lit[] = [
    { v: 25, at: wf(scene, 0, 'twenty-five', 0, 0, 1), color: OK },
    { v: 50, at: wf(scene, 0, 'fifty'), color: OK },
    { v: 75, at: wf(scene, 0, 'seventy-five'), color: OK },
    { v: 100, at: wf(scene, 0, 'hundred', 0, 0, 1), color: OK },
  ];
  return (
    <>
      <PStrip x0={140} x1={1780} y={400} start={wf(scene, 0, 'from')} end={L1} lits={lits} endsAt={wf(scene, 0, 'one hundred', 0, -4)} />
      <Chip x={960} y={250} center start={wf(scene, 0, 'multiples')} end={L1} color={GRN} soft size={56}>multiples of 25</Chip>
      {/* L2: 25% on the shirt */}
      <Win from={L1} to={INF}>
        <EqSplit x={100} y={230} size={60} parts={[
          [<Box key="a" start={0} border={SH}>$35</Box>, wf(scene, 1, 'check')],
          [<Arr key="b" start={0} />, wf(scene, 1, 'percent')],
          [<Op key="c" start={0} color={VIO}>+25%</Op>, wf(scene, 1, 'percent')],
          [<Arr key="d" start={0} />, wf(scene, 1, 'rises')],
          [<Box key="e" start={0} color={AMB} border={AMB}>$43.75</Box>, wf(scene, 1, 'seventy-five', 0, -4)],
        ]} />
        <EqSplit x={100} y={400} size={60} parts={[
          [<Box key="a" start={0} color={AMB} border={AMB}>$43.75</Box>, wf(scene, 2, 'cents')],
          [<Arr key="b" start={0} />, wf(scene, 2, 'sale')],
          [<Op key="c" start={0} color={BLU}>−20%</Op>, wf(scene, 2, 'sale')],
          [<Arr key="d" start={0} />, wf(scene, 2, 'exactly')],
          [<Box key="e" start={0} color={OK} border={OK}>$35 ✓</Box>, wf(scene, 2, 'thirty-five')],
        ]} />
        <Label x={100} y={520} center={false} size={50} color={AMB} start={wf(scene, 2, 'cents')} end={L3}>cents in the middle: fine</Label>
      </Win>
      <Label x={100} y={610} center={false} size={64} weight={900} start={wf(scene, 3, 'number')}>number of percents = ?</Label>
      <ChoiceRow x={100} y={730} size={52} start={L3} greenAt={wf(scene, 4, 'four', 0, 2)} />
      <Confetti x={1560} y={470} start={wf(scene, 4, 'four', 0, 2)} seed={4} />
      <Badge x={1560} y={470} value="4" start={wf(scene, 4, 'four', 0, 2)} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const mg = wf(scene, 0, 'both');
  const mg2 = wf(scene, 0, 'fraction', 0, -8);
  const k = ease(f, mg2, 18);
  const wCell = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cancelAt = wCell(3, 'needs', 0, 0);
  const t3 = wCell(3, 'three');
  const vals = [
    { b: '125', p: '25', at: wCell(4, 'twenty-five', 0, 0, 1) },
    { b: '150', p: '50', at: wCell(4, 'fifty') },
    { b: '175', p: '75', at: wCell(4, 'seventy-five') },
    { b: '200', p: '100', at: wCell(4, 'two', 0, 0) },
  ];
  return (
    <>
      <Win from={0} to={L1}>
        <Chip x={560 + 400 * k} y={380} start={mg - 6} color={VIO} soft size={64} end={mg2 + 14}>raise</Chip>
        <Chip x={1100 - 400 * k} y={380} start={mg - 2} color={BLU} soft size={64} end={mg2 + 14}>sale</Chip>
        <Chip x={960} y={380} center start={mg2 + 14} color={GRN} size={72}>one fraction</Chip>
      </Win>
      <Win from={L1} to={L3}>
        <EqSplit x={100} y={230} size={64} parts={[[T`\text{raise:} \times`, wf(scene, 1, 'multiplies')], [T`\dfrac{100 + ${P}}{100}`, wf(scene, 1, 'over', 0, 8)]]} />
        <EqSplit x={100} y={410} size={64} parts={[[T`\text{sale:} \times`, wf(scene, 1, 'sale')], [T`\dfrac{4}{5}`, wf(scene, 1, 'over', 0, 6, 1)]]} />
        <EqSplit x={100} y={600} size={64} parts={[[T`\dfrac{100 + ${P}}{100} \times \dfrac{4}{5}`, at(scene, 2, 0.04)], [T`= \dfrac{100 + ${P}}{125}`, wf(scene, 2, 'twenty-five', 0, -10)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={100} y={200} size={64} parts={[[T`\text{shirt} = 35 \times`, wf(scene, 3, 'thirty-five')], [T`\dfrac{100 + ${P}}{125}`, wf(scene, 3, 'times', 0, 6)]]} />
        <Eq x={100} y={430} start={wf(scene, 3, 'thirty-five', 0, 0, 1)} end={cancelAt} tex={T`35 = 5 \times 7`} />
        <Eq x={100} y={430} start={cancelAt} tex={T`35 = \cancel{5} \times 7`} />
        <Eq x={100} y={560} start={wf(scene, 3, 'one', 0, 0, 1)} end={cancelAt} tex={T`125 = 5 \times 5 \times 5`} />
        <Eq x={100} y={560} start={cancelAt} tex={T`125 = \cancel{5} \times 5 \times 5`} />
        <Chip x={920} y={560} start={t3} color={AMB} soft size={56}>three 5s</Chip>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={100} y={210} size={64} parts={[[T`100 + ${P}`, wf(scene, 4, 'plus')], [T`= \text{a multiple of } 25`, wf(scene, 4, 'multiple')]]} />
        {vals.map((v, i) => f >= v.at && (
          <div key={i}>
            <div style={{ position: 'absolute', left: 130 + i * 440, top: 400, width: 330, height: 110, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.ink, transform: `scale(${pop(f, v.at)})` }}>
              {v.b}
            </div>
            <div style={{ position: 'absolute', left: 130 + i * 440, top: 540, width: 330, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted, opacity: ease(f, v.at + 6, 10) }}>
              <V>p</V> = {v.p}
            </div>
          </div>
        ))}
      </Win>
      <Label x={960} y={260} start={wf(scene, 5, 'when')} size={72} weight={900} color={GRN}>When to use it</Label>
      <Chip x={960} y={450} center start={wf(scene, 5, 'changes')} color={VIO} soft size={56}>changes pile on → merge into one fraction</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; appear: number; dim: number; head: string; sub?: React.ReactNode; subAt?: number; children: React.ReactNode }> = ({
  x, y, w, h, appear, dim, head, sub, subAt = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, appear, 8) * (1 - 0.62 * ease(f, dim, 10)) }}>
      <div style={{ position: 'absolute', left: 28, top: 14, fontSize: 112, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{head}</div>
      {sub && <div style={{ position: 'absolute', left: 24, top: 150, opacity: ease(f, subAt, 8), fontSize: 48, fontWeight: 800, color: VIO }}>{sub}</div>}
      {children}
    </div>
  );
};
const CX = 200; // content x inside a card
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L5 = at(scene, 5), L6 = at(scene, 6), L4 = at(scene, 4);
  const w = wf;
  const redLits = (vals: number[], ats: number[]): Lit[] => vals.map((v, i) => ({ v, at: ats[i], color: RED }));
  const s3 = scene;
  return (
    <>
      {/* 20 */}
      <TCard x={30} y={140} w={910} h={390} appear={0} dim={L2} head="20" sub="Clara" subAt={w(s3, 0, "clara's")}>
        <Label x={CX} y={26} center={false} size={56} start={w(s3, 0, 'multiple')}>multiples of 5</Label>
        <Strike x={CX - 8} y={64} w={350} start={w(s3, 0, 'instead')} />
        <Label x={CX + 420} y={26} center={false} size={56} color={OK} start={w(s3, 0, 'twenty-five')}>need 25</Label>
        <Label x={CX} y={106} center={false} size={52} color={C.muted} start={w(s3, 0, 'multiple')}>(5, 10, …, 100)</Label>
        <Chip x={CX} y={192} start={w(s3, 1, 'jacket')} color={OK} soft size={48}>jacket ✓</Chip>
        <Chip x={CX + 290} y={192} start={w(s3, 1, 'shirt')} color={RED} soft size={48}>shirt ✗</Chip>
        <div style={{ position: 'absolute', left: 30, top: 285, display: 'flex', gap: 10, alignItems: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900 }}>
          <span style={{ opacity: ease(f, w(s3, 1, 'five', 0, 0), 8) }}>$35</span>
          <span style={{ opacity: ease(f, w(s3, 1, 'five'), 8), color: MET }}>→</span>
          <span style={{ opacity: ease(f, w(s3, 1, 'five'), 8), color: VIO }}>+5%</span>
          <span style={{ opacity: ease(f, w(s3, 1, 'ends'), 8), color: MET }}>→</span>
          <span style={{ opacity: ease(f, w(s3, 1, 'ends'), 8), color: BLU }}>−20%</span>
          <span style={{ opacity: ease(f, w(s3, 1, 'twenty-nine'), 8), color: MET }}>→</span>
          <span style={{ opacity: ease(f, w(s3, 1, 'twenty-nine'), 8), color: AMB }}>$29.40</span>
        </div>
      </TCard>
      {/* 5 */}
      <TCard x={980} y={140} w={910} h={390} appear={L2 - 6} dim={L5}  head="5">
        <div style={{ position: 'absolute', left: CX, top: 24, width: 660, fontSize: 52, fontWeight: 800, lineHeight: 1.2, opacity: ease(f, w(s3, 2, 'checked'), 8) * (1 - ease(f, at(scene, 3), 8)) }}>checked right after the raise</div>
        <div style={{ position: 'absolute', left: 30, top: 150, display: 'flex', gap: 10, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, opacity: ease(f, w(s3, 4, 'yet'), 8) }}>
          <span>$35</span><span style={{ color: MET }}>→</span><span style={{ color: VIO, opacity: ease(f, w(s3, 4, 'twenty'), 8) }}>+20%</span>
          <span style={{ color: MET, opacity: ease(f, w(s3, 4, 'ends'), 8) }}>→</span><span style={{ color: BLU, opacity: ease(f, w(s3, 4, 'ends'), 8) }}>−20%</span>
          <span style={{ color: MET, opacity: ease(f, w(s3, 4, 'thirty-three'), 8) }}>→</span><span style={{ color: RED, opacity: ease(f, w(s3, 4, 'thirty-three'), 8) }}>$33.60</span>
        </div>
        <Label x={CX} y={40} center={false} size={50} color={C.muted} start={w(s3, 3, 'then')} end={L4}>multiples of 20</Label>
        <Label x={CX + 440} y={40} center={false} size={50} color={RED} start={w(s3, 3, 'five', 0, -4)} end={L4}>5 values</Label>
        <PStrip x0={70} x1={830} y={300} start={w(s3, 3, 'then')} ends={false}
          lits={[...redLits([20, 40, 60, 80, 100], [w(s3, 3, 'twenty', 0, 0, 1), w(s3, 3, 'forty'), w(s3, 3, 'sixty'), w(s3, 3, 'eighty'), w(s3, 3, 'hundred')]), { v: 25, at: w(s3, 4, 'twenty-five'), color: OK, above: true }]} />
        <Label x={340} y={222} center={false} size={50} color={OK} start={w(s3, 4, 'left')}>left out!</Label>
      </TCard>
      {/* 25 */}
      <TCard x={30} y={545} w={910} h={295} appear={L5 - 6} dim={L6} head="25">
        <Label x={CX} y={24} center={false} size={52} start={w(s3, 5, 'step')}>the step, not the count</Label>
        <PStrip x0={CX + 40} x1={CX + 640} y={205} start={w(s3, 5, 'step')} ends={false}
          lits={[25, 50, 75, 100].map((v, i) => ({ v, at: w(s3, 5, 'step', 0, i * 6), color: AMB }))} />
        {[0, 1, 2].map((i) => {
          const x0 = CX + 40 + ((25 * (i + 1) - 1) / 99) * 600;
          return (
            <div key={i} style={{ position: 'absolute', left: x0, top: 120, width: (25 / 99) * 600, height: 60, opacity: ease(f, w(s3, 5, 'twenty-five', 0, i * 8, 1), 8) }}>
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, borderLeft: `5px solid ${AMB}`, borderRight: `5px solid ${AMB}`, borderBottom: `5px solid ${AMB}`, borderRadius: '0 0 8px 8px' }} />
              <div style={{ position: 'absolute', left: -20, right: -20, bottom: 16, textAlign: 'center', fontSize: 48, fontWeight: 900, color: AMB }}>25</div>
            </div>
          );
        })}
      </TCard>
      {/* 2 */}
      <TCard x={980} y={545} w={910} h={295} appear={L6 - 6} dim={INF} head="2">
        <Label x={CX} y={24} center={false} size={52} start={w(s3, 6, 'only')}>only 50% and 100%</Label>
        <PStrip x0={CX + 40} x1={CX + 640} y={195} start={w(s3, 6, 'only')} ends={false}
          lits={[
            { v: 50, at: w(s3, 6, 'fifty'), color: MET },
            { v: 100, at: w(s3, 6, 'hundred'), color: MET },
            { v: 25, at: w(s3, 6, 'twenty-five'), color: OK },
            { v: 75, at: w(s3, 6, 'seventy-five'), color: OK },
          ]} />
        <Label x={400} y={95} center={false} size={48} color={OK} start={w(s3, 6, 'twenty-five')}>also work!</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1150} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tag x={100} y={150} kind="coat" label="Coat" prices={[['$60', wf(scene, 2, 'sixty-dollar')]]} start={wf(scene, 2, 'sixty-dollar') - 4} />
    <Tag x={620} y={150} kind="hat" label="Hat" prices={[['$40', wf(scene, 2, 'forty-dollar')]]} start={wf(scene, 2, 'forty-dollar') - 4} />
    <Chip x={100} y={350} start={wf(scene, 0, 'from')} color={VIO} soft size={56}>raise <V>p</V>: 1% to 100%</Chip>
    <Chip x={100} y={480} start={wf(scene, 1, 'twenty-five')} color={BLU} soft size={56}>then a sale: −25%</Chip>
    <Chip x={100} y={610} start={wf(scene, 2, 'both')} color={GRN} soft size={56}>both finals whole dollars</Chip>
    <Chip x={100} y={740} start={wf(scene, 2, 'how')} color={GRN} size={60}>How many percents?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={1150} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tag x={100} y={150} kind="coat" label="Coat" prices={[['$60', 0]]} />
    <Tag x={620} y={150} kind="hat" label="Hat" prices={[['$40', 0]]} />
    <Chip x={100} y={350} start={0} color={VIO} soft size={52}>raise <V>p</V>: 1% to 100%</Chip>
    <Chip x={100} y={470} start={0} color={BLU} soft size={52}>then a sale: −25%</Chip>
    <Chip x={100} y={590} start={0} color={GRN} soft size={52}>both finals whole dollars</Chip>
    <Chip x={100} y={710} start={0} color={GRN} size={56}>How many percents?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const lits: Lit[] = [
    { v: 20, at: w(3, 'twenty'), color: OK },
    { v: 40, at: w(3, 'forty'), color: OK },
    { v: 60, at: w(3, 'sixty'), color: OK },
    { v: 80, at: w(3, 'eighty'), color: OK },
    { v: 100, at: w(3, 'hundred'), color: OK },
  ];
  return (
    <>
      <Win from={0} to={L3}>
        <Tag x={100} y={150} kind="coat" label="Coat" prices={[['$60', 0], ['$45', w(0, 'forty-five')]]} />
        <Tag x={1000} y={150} kind="hat" label="Hat" prices={[['$40', 0], ['$30', w(0, 'thirty')]]} />
        <Label x={960} y={520} size={52} start={w(0, 'twenty-five')} end={at(scene, 1)} color={BLU}>−25% = × 3/4</Label>
        <EqSplit x={100} y={285} size={64} parts={[[T`60 \times \dfrac{3}{4}`, w(0, 'sixty')], [T`= 45`, w(0, 'forty-five')]]} />
        <EqSplit x={1000} y={285} size={64} parts={[[T`40 \times \dfrac{3}{4}`, w(0, 'forty')], [T`= 30`, w(0, 'thirty')]]} />
        {/* L2: coat */}
        <EqSplit x={100} y={490} size={64} parts={[[T`45 \times \dfrac{${P}}{100}`, w(1, 'over', 0, 8)], [T`= \dfrac{9${P}}{20}`, w(1, 'twenty', 0, -10)]]} />
        <Chip x={100} y={665} start={w(1, 'multiple', 0, 6)} color={JK} soft size={56}><V>p</V> = multiple of 20</Chip>
        <EqSplit x={1000} y={490} size={64} parts={[[T`30 \times \dfrac{${P}}{100}`, w(2, 'over', 0, 8)], [T`= \dfrac{3${P}}{10}`, w(2, 'ten', 0, -10)]]} />
        <Chip x={1000} y={665} start={w(2, 'ten', 0, 14)} color={SH} soft size={56}><V>p</V> = multiple of 10</Chip>
        <Chip x={1000} y={755} start={w(2, 'twenty', 0, 0)} color={OK} size={52}>multiples of 20 ✓</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <PStrip x0={140} x1={1780} y={400} start={L3 + 2} lits={lits} endsAt={w(3, 'twenty')} />
        <Label x={100} y={610} center={false} size={64} weight={900} start={w(3, 'number')}>number of percents = ?</Label>
        <Confetti x={1560} y={700} start={w(4, 'five', 0, 2)} seed={5} />
        <Badge x={1560} y={700} value="5" start={w(4, 'five', 0, 2)} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wf(scene, 0, 'write')} end={L2} size={76} weight={900}>Write each final price</Label>
      <Label x={960} y={350} start={wf(scene, 0, 'using')} end={L2} size={64} weight={800} color={C.muted}>using the raise</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'then')} end={L2} color={GRN} size={64}>find which raises keep it whole</Chip>
      <Label x={960} y={260} start={wf(scene, 1, 'cents')} end={L3 + 400} size={76} weight={900} color={AMB}>Cents in the middle: OK</Label>
      <Chip x={960} y={420} center start={wf(scene, 1, 'only')} end={L3 + 400} color={OK} size={68}>Final price: whole</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the bargains!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-swap': Swap,
  'sol1-jacket': JacketScene,
  'sol1-shirt': ShirtScene,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the two price tags with +p% / -20% stickers and a "$?" final. No answer, no choices.
const TagRow: React.FC<{ kind: Kind; label: string; price: string }> = ({ kind, label, price }) => (
  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16 }}>
    <div style={{ width: 330, height: 170, boxSizing: 'border-box', background: '#fff', border: `7px solid ${KCOL[kind]}`, borderRadius: 34, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 26px', boxShadow: '0 8px 24px rgba(30,40,80,0.14)' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: KCOL[kind], lineHeight: 1 }}>{label}</div>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05 }}>{price}</div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: 52, fontWeight: 900, transform: 'rotate(-4deg)' }}>+p%</div>
      <div style={{ background: BLU, color: '#fff', borderRadius: 999, padding: '2px 18px', fontSize: 52, fontWeight: 900, transform: 'rotate(3deg)' }}>−20%</div>
    </div>
    <div style={{ width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>$?</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No Cents', <span key="u" style={{ color: RED }}>Allowed!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 34, marginLeft: -20 }}>
      <TagRow kind="jacket" label="Jacket" price="$50" />
      <TagRow kind="shirt" label="Shirt" price="$35" />
    </div>
  </ThumbFrame>
);

export type { Scene };
