import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-divisor-reciprocals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (word timing from the WAV, words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const FR = (a: string | number, b: string | number) => T`\dfrac{${a}}{${b}}`;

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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round number chip centred on (cx, cy). */
const Disc: React.FC<{ cx: number; cy: number; d?: number; label: React.ReactNode; start: number; end?: number; color?: string; soft?: boolean; ring?: number; size?: number }> = ({
  cx, cy, d = 100, label, start, end = INF, color = GRN, soft = false, ring = INF, size = 56,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const hot = f >= ring;
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: hot ? `7px solid ${AMB}` : soft ? `5px solid ${color}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {label}
    </div>
  );
};

/** Drawn curve from (x1,y) to (x2,y) bulging by h (down if h > 0). */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color: string; arrow?: boolean; width?: number }> = ({ x1, x2, y, h, start, end = INF, color, arrow = false, width = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 22);
  const dir = x2 < x1 ? -1 : 1;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {arrow && p > 0.95 && <polygon points={`${x2},${y} ${x2 - dir * 4 - dir * 22},${y + (h > 0 ? 26 : -26) + 0} ${x2 - dir * 4 - dir * 4},${y + (h > 0 ? 34 : -34)}`} fill={color} />}
    </svg>
  );
};

// ---------- fraction chain (intro, shrinks to the top in the question) ----------
const Chain: React.FC<{ cx: number; y: number; scale: number; flips: number[]; threeAt: number }> = ({ cx, y, scale, flips, threeAt }) => {
  const f = useCurrentFrame();
  const SW = 150, PW = 80;
  const total = 3 * SW + 3 * PW + 140 + 250;
  const slot = (k: number, n: number) => {
    const p = ease(f, flips[k], 16);
    const flipped = p > 0.5;
    return (
      <div key={`s${k}`} style={{ width: SW, height: 220, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scaleX(${Math.abs(1 - 2 * p)})`,
        background: flipped ? VT : NEU, border: `6px solid ${flipped ? VIO : '#cfd4e2'}`, fontSize: 100, fontWeight: 900 }}>
        {flipped ? <Tex tex={FR(1, n)} size={84} /> : n}
      </div>
    );
  };
  const plus = (k: number) => <div key={`p${k}`} style={{ width: PW, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.muted }}>+</div>;
  return (
    <div style={{ position: 'absolute', left: cx - (total * scale) / 2, top: y, width: total, display: 'flex', alignItems: 'center', transformOrigin: '0 0', transform: `scale(${scale})` }}>
      {slot(0, 1)}{plus(0)}{slot(1, 2)}{plus(1)}{slot(2, 3)}{plus(2)}
      <div style={{ width: 140, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.muted }}><Tex tex={T`\cdots`} size={100} /></div>
      <div style={{ width: 250, textAlign: 'center', opacity: ease(f, threeAt, 10), transform: `scale(${0.8 + 0.2 * pop(f, threeAt)})` }}>
        <Tex tex={T`= ${gc(3)}`} size={110} />
      </div>
    </div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The sum of the {mk(m1, 'reciprocals')} of {mk(m2, 'all the positive divisors')} of a number <Tex tex="n" size={sz} /> {mk(m3, 'is 3')}. If {mk(m4, <Tex tex={T`n < 150`} size={sz} />)}, what is <Tex tex="n" size={sz} />?
    </div>
  );
};
const CHOICES = ['60', '90', '96', '120', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; bad?: Record<number, number>; green?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], bad = {}, green = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isG = i === 3 && f >= green;
        const isBad = bad[i] !== undefined && f >= bad[i];
        const gp = isG ? pop(f, green) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: isG ? OK : C.card, color: isG ? '#fff' : C.ink, border: `4px solid ${isG ? OK : isBad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: isBad ? 0.55 : 1, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: size * 0.62, color: isG ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{isG ? ' ✓' : ''}{isBad && <span style={{ color: RED, marginLeft: 8 }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = wd(scene, 0, 'upside');
  return (
    <>
      <Chain cx={960} y={330} scale={1.1} flips={[up, up + 8, up + 16]} threeAt={wd(scene, 0, 'three')} />
      <div style={{ position: 'absolute', left: 960, top: 160, transform: `translateX(-50%) scale(${0.9 + 0.1 * pop(f, wd(scene, 0, 'mystery'))})`, opacity: ease(f, wd(scene, 0, 'mystery'), 10), background: VIO, color: '#fff', borderRadius: 999, padding: '6px 52px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <i>n</i> = ?
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 2, 'sixty'), wd(scene, 2, 'ninety'), wd(scene, 2, 'ninety-six'), wd(scene, 2, 'twenty', 0, -18), wd(scene, 2, 'forty-four', 0, -26)];
  return (
    <>
      <Chain cx={960} y={330 - 205 * k} scale={1.1 - 0.5 * k} flips={[-100, -100, -100]} threeAt={-100} />
      <QCard y={290} w={1800} sz={50} m1={wd(scene, 1, 'reciprocals')} m2={wd(scene, 1, 'all')} m3={wd(scene, 1, 'is')} m4={wd(scene, 2, 'less')} />
      <ChoiceRow x={120} y={560} size={68} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = wd(scene, 0, 'one', 1);
  const p = ease(f, flip, 16);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={330} size={48} />
      <Label x={60} y={420} center={false} size={52} color={VIO} start={wd(scene, 0, 'reciprocal')}>What we know</Label>
      <Label x={100} y={510} center={false} size={60} start={wd(scene, 0, 'reciprocal', 1)}>reciprocal of</Label>
      <Disc cx={700} cy={545} d={110} label="4" start={wd(scene, 0, 'four')} color={GRN} size={64} end={flip + 8} />
      <div style={{ position: 'absolute', left: 625, top: 445, width: 150, height: 200, boxSizing: 'border-box', borderRadius: 24, background: VT, border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p > 0.5 ? 1 : 0, transform: `scaleX(${Math.abs(1 - 2 * p)})` }}>
        <Tex tex={FR(1, 4)} size={80} />
      </div>
      <Chip x={60} y={680} start={wd(scene, 1, 'every')} color={VIO} soft size={50}>every divisor of <i>n</i></Chip>
      <Label x={640} y={685} center={false} size={56} color={C.muted} start={wd(scene, 1, 'flip')}>→</Label>
      <Chip x={740} y={680} start={wd(scene, 1, 'flip')} color={GRN} soft size={50}>flip each one</Chip>
      <Label x={1130} y={685} center={false} size={56} color={C.muted} start={wd(scene, 1, 'add')}>→</Label>
      <Chip x={1230} y={680} start={wd(scene, 1, 'add')} color={AMB} soft size={50}>add them up</Chip>
      <EqSplit x={80} y={765} parts={[[T`1,\ \dots,`, wd(scene, 1, 'one')], [T`n`, wd(scene, 1, 'n', 1)]]} size={60} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: warm-up with six ----------
const SIX = [1, 2, 3, 6];
const CX6 = [420, 600, 780, 960];
const Six: SceneComponent = ({ scene }) => {
  const dstart = [wd(scene, 0, 'one'), wd(scene, 0, 'two'), wd(scene, 0, 'three'), wd(scene, 0, 'six', 1)];
  const rstart = [wd(scene, 1, 'one'), wd(scene, 1, 'one', 1), wd(scene, 1, 'one', 2), wd(scene, 1, 'one', 3)];
  const sixths = [6, 3, 2, 1];
  const sstart = [wd(scene, 2, 'six', 1), wd(scene, 2, 'three'), wd(scene, 2, 'two'), wd(scene, 2, 'one')];
  const nstart = [wd(scene, 3, 'six'), wd(scene, 3, 'three'), wd(scene, 3, 'two'), wd(scene, 3, 'one')];
  return (
    <>
      <EqSplit x={60} y={160} parts={[[T`n = 6`, wd(scene, 0, 'six')]]} size={64} lastColor={VIO} />
      {SIX.map((d, k) => <Disc key={k} cx={CX6[k]} cy={205} d={92} size={52} label={d} start={dstart[k]} />)}
      {SIX.map((d, k) => <Eq key={k} x={CX6[k]} y={265} center start={rstart[k]} tex={FR(1, d)} size={64} />)}
      {sixths.map((n, k) => <SixBox key={k} x={CX6[k] - 58} y={490} start={sstart[k]} />)}
      {sixths.map((n, k) => <Eq key={k} x={CX6[k]} y={505} center start={sstart[k]} tex={FR(n, vc(6))} size={64} />)}
      {sixths.map((n, k) => {
        const f0 = nstart[k];
        return <GlowBox key={k} x={CX6[k] - 62} y={488} w={124} h={184} start={f0} />;
      })}
      <Arc x1={960} x2={420} y={705} h={30} start={wd(scene, 3, 'divisors')} color={AMB} arrow />
      <Label x={690} y={750} size={48} color={AMB} start={wd(scene, 3, 'reverse')}>the same divisors, backwards</Label>
      <Win from={at(scene, 4)} to={INF}>
        <EqSplit x={1140} y={300} parts={[[FR('6+3+2+1', 6) + ' =', wd(scene, 4, 'so')], [FR(12, 6) + ' =', wd(scene, 4, 'twelve')], [T`2`, wd(scene, 4, 'two')]]} size={54} lastColor={GRN} />
        <Label x={1140} y={500} center={false} size={48} color={AMB} start={wd(scene, 4, 'top')}>top = divisor sum</Label>
        <Label x={1140} y={570} center={false} size={48} color={VIO} start={wd(scene, 4, 'bottom')}>bottom = 6</Label>
      </Win>
    </>
  );
};
const SixBox: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 116, height: 180, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `4px solid ${VIO}`, opacity: ease(f, start, 8) }} />;
};
const GlowBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.12)', opacity: ease(f, start, 8) }} />;
};

// ---------- solution 1: why it works ----------
const GoalPill: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Chip x={60} y={140} start={start} end={end} color={GRN} size={48}>{children}</Chip>
);
const Rule: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const f = useCurrentFrame();
  const k = pop(f, L3 + 4);
  return (
    <>
      <Win from={0} to={L3}>
        {SIX.map((d, i) => <Disc key={i} cx={360 + i * 200} cy={230} label={d} start={wd(scene, 0, 'divisors')} />)}
        <Arc x1={360} x2={960} y={290} h={80} start={wd(scene, 0, 'pairs')} color={GRN} />
        <Arc x1={560} x2={760} y={290} h={40} start={wd(scene, 0, 'pairs', 0, 10)} color={VIO} />
        <EqSplit x={1170} y={190} parts={[[T`2 \times`, wd(scene, 0, 'two')], [T`3`, wd(scene, 0, 'three')], [T`= 6`, wd(scene, 0, 'six')]]} size={76} />
        <EqSplit x={150} y={385} parts={[[FR(1, 2) + ' =', wd(scene, 1, 'one')], [FR(3, 6), wd(scene, 1, 'three')]]} size={72} />
        <EqSplit x={150} y={615} parts={[[FR(1, 'd') + ' =', wd(scene, 1, 'each')], [FR(ac('\\text{partner}'), 'n'), wd(scene, 1, 'partner')]]} size={72} />
        <Label x={760} y={560} center={false} size={48} color={C.muted} start={wd(scene, 1, 'partner')} end={L3}>(a square&apos;s middle divisor pairs with itself)</Label>
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 960, top: 300, transform: `translateX(-50%) scale(${0.85 + 0.15 * Math.min(1.1, k)})`, background: '#fff', border: `8px solid ${GRN}`, borderRadius: 36, padding: '26px 60px', boxShadow: `0 0 ${24 + 16 * Math.sin(f / 8)}px rgba(12,194,129,0.45)`, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\text{sum of reciprocals} = ${FR('\\text{sum of divisors}', 'n')}`} size={84} />
        </div>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={960} y={300} center parts={[[FR('\\text{sum of divisors}', 'n') + ' =', wd(scene, 3, 'we')], [T`${gc(3)} \;\Rightarrow\;`, wd(scene, 3, 'three')], [T`\text{sum of divisors} =`, wd(scene, 3, 'so')], [T`3n`, wd(scene, 3, 'three', 1)]]} size={64} />
        <GoalPill start={wd(scene, 3, 'three', 1, 6)}>divisors add to 3n</GoalPill>
      </Win>
    </>
  );
};

// ---------- solution 1: test sixty, then one hundred twenty ----------
const PairBox: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number; dim?: boolean }> = ({ x, y, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, height: 78, boxSizing: 'border-box', borderRadius: 40, background: '#fff', border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 54, fontWeight: 900, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)`, boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}>
      <span style={{ color: GRN }}>{a}</span><span style={{ color: C.muted }}>·</span><span style={{ color: VIO }}>{b}</span>
    </div>
  );
};
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L8 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const g = wd(scene, 7, 'twenty');
  const P = 80;
  const p60A = [[1, 60, wd(scene, 0, 'one')], [2, 30, wd(scene, 0, 'two')], [3, 20, wd(scene, 0, 'three')]] as const;
  const p60B = [[4, 15, wd(scene, 1, 'four')], [5, 12, wd(scene, 1, 'five')], [6, 10, wd(scene, 1, 'six')]] as const;
  const p120A = [[1, 120, wd(scene, 4, 'one')], [2, 60, wd(scene, 4, 'two')], [3, 40, wd(scene, 4, 'three')], [4, 30, wd(scene, 4, 'four')]] as const;
  const p120B = [[5, 24, wd(scene, 5, 'five')], [6, 20, wd(scene, 5, 'six')], [8, 15, wd(scene, 5, 'eight')], [10, 12, wd(scene, 5, 'ten')]] as const;
  const Y0 = 318;
  return (
    <>
      <GoalPill start={0}>divisors add to 3n</GoalPill>
      <ChoiceRow x={880} y={140} size={48} start={0} bad={{ 0: wd(scene, 2, 'out') }} green={g} />
      {/* n = 60 */}
      <EqSplit x={100} y={205} parts={[[T`n = 60`, wd(scene, 0, 'sixty')]]} size={68} />
      {p60A.map(([a, b, s], k) => <PairBox key={k} x={80} y={Y0 + k * P} a={a} b={b} start={s} />)}
      {p60B.map(([a, b, s], k) => <PairBox key={k} x={440} y={Y0 + k * P} a={a} b={b} start={s} />)}
      <EqSplit x={90} y={Y0 + 3 * P + 10} parts={[[T`\text{all } 12 \text{ add up to}`, wd(scene, 1, 'twelve')], [T`168`, wd(scene, 1, 'one', 0)]]} size={56} lastColor={VIO} />
      <EqSplit x={90} y={Y0 + 3 * P + 100} parts={[[T`3 \times 60 =`, wd(scene, 2, 'three')], [T`180`, wd(scene, 2, 'hundred')]]} size={60} />
      <EqSplit x={90} y={Y0 + 3 * P + 190} parts={[[T`168`, wd(scene, 2, 'one', 1)], [T`${rc('<')}`, wd(scene, 2, 'falls')], [T`180`, wd(scene, 2, 'falls')]]} size={64} />
      {/* x 2, n = 120 */}
      <Arc x1={520} x2={960} y={245} h={-40} start={wd(scene, 3, 'double')} color={VIO} arrow width={9} />
      <Label x={695} y={140} size={56} color={VIO} start={wd(scene, 3, 'double')} end={INF}>× 2</Label>
      <Win from={wd(scene, 3, 'one')} to={INF}>
        <EqSplit x={1000} y={205} parts={[[T`n = 120`, wd(scene, 3, 'one') + 2]]} size={68} lastColor={f >= g ? OK : C.ink} />
      </Win>
      {p120A.map(([a, b, s], k) => <PairBox key={k} x={990} y={Y0 + k * P} a={a} b={b} start={s} />)}
      {p120B.map(([a, b, s], k) => <PairBox key={k} x={1380} y={Y0 + k * P} a={a} b={b} start={s} />)}
      <EqSplit x={990} y={Y0 + 4 * P + 10} parts={[[T`\text{all } 16 \text{ add up to}`, wd(scene, 6, 'sixteen')], [T`360`, wd(scene, 6, 'three')]]} size={56} lastColor={VIO} />
      <EqSplit x={990} y={Y0 + 4 * P + 100} parts={[[T`360 =`, wd(scene, 6, 'exactly')], [T`3 \times`, wd(scene, 6, 'three', 1)], [T`n`, wd(scene, 6, 'number')]]} size={64} />
      {/* answer */}
      <Win from={L8} to={INF}>
        <Confetti x={1300} y={260} start={g} seed={29} />
        <div style={{ position: 'absolute', left: 985, top: 198, width: 380, height: 100, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${OK}`, background: 'rgba(33,196,93,0.12)', transform: `scale(${1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - g) / 20)))})` }} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one bracket per prime ----------
type Br = { x0: number; col: string; terms: [string, number][]; wcell: number; collapse: number; res: string; resAt: number; ring?: number; ringTerm?: number };
const Bracket: React.FC<Br & { y: number }> = ({ x0, col, terms, wcell, collapse, res, resAt, y, ring = INF, ringTerm = 0 }) => {
  const f = useCurrentFrame();
  const first = terms[0][1];
  if (f < first) return null;
  const tw = terms.length * wcell;
  const termO = 1 - ease(f, collapse, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y - 14, fontSize: 120, fontWeight: 300, color: col, opacity: ease(f, first, 8), lineHeight: 1 }}>(</div>
      <div style={{ position: 'absolute', left: x0 + 36 + tw, top: y - 14, fontSize: 120, fontWeight: 300, color: col, opacity: ease(f, first, 8), lineHeight: 1 }}>)</div>
      {terms.map(([t, s], i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + 40 + i * wcell, top: y, width: wcell, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: ease(f, s, 8) * termO, transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={70} color={col} />
        </div>
      ))}
      {f >= ring && <div style={{ position: 'absolute', left: x0 + 40 + ringTerm * wcell + 8, top: y - 20, width: wcell - 16, height: 190, borderRadius: 26, border: `6px solid ${AMB}`, background: 'rgba(245,159,10,0.12)', opacity: ease(f, ring, 8) * termO }} />}
      <div style={{ position: 'absolute', left: x0 + 40 + tw / 2 - 90, top: y - 6, width: 180, textAlign: 'center', opacity: ease(f, resAt, 10), transform: `scale(${0.85 + 0.15 * pop(f, resAt)})` }}>
        <Tex tex={res} size={76} color={col} />
      </div>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5), L7 = at(scene, 6), L5 = at(scene, 4), L4 = at(scene, 3);
  const BY = 300;
  const c1 = wd(scene, 4, 'fifteen'), c2 = wd(scene, 4, 'four'), c3 = wd(scene, 4, 'six');
  const ring = wd(scene, 3, 'every');
  const ringEnd = L5;
  return (
    <>
      <EqSplit x={110} y={170} parts={[
        [T`120 =`, wd(scene, 0, 'one')],
        [T`${gc(2)}`, wd(scene, 0, 'two')], [T`\times ${gc(2)}`, wd(scene, 0, 'two', 1)], [T`\times ${gc(2)}`, wd(scene, 0, 'two', 2)],
        [T`\times ${vc(3)}`, wd(scene, 0, 'three')], [T`\times ${ac(5)}`, wd(scene, 0, 'five')],
      ]} size={84} />
      <Bracket y={BY} x0={70} col={GRN} wcell={150} collapse={c1} res={FR(15, 8)} resAt={c1 + 4} ring={ring} ringTerm={2}
        terms={[['1', wd(scene, 1, 'one')], [T`+ ${FR(1, 2)}`, wd(scene, 1, 'one', 1)], [T`+ ${FR(1, 4)}`, wd(scene, 1, 'one', 2)], [T`+ ${FR(1, 8)}`, wd(scene, 1, 'one', 3)]]} />
      <Label x={805} y={BY + 20} size={80} color={C.muted} start={wd(scene, 2, 'for')}>×</Label>
      <Bracket y={BY} x0={860} col={VIO} wcell={150} collapse={c2} res={FR(4, 3)} resAt={c2 + 4} ring={ring} ringTerm={1}
        terms={[['1', wd(scene, 2, 'one')], [T`+ ${FR(1, 3)}`, wd(scene, 2, 'one', 1)]]} />
      <Label x={1290} y={BY + 20} size={80} color={C.muted} start={wd(scene, 2, 'for', 1)}>×</Label>
      <Bracket y={BY} x0={1350} col={AMB} wcell={150} collapse={c3} res={FR(6, 5)} resAt={c3 + 4} ring={ring} ringTerm={1}
        terms={[['1', wd(scene, 2, 'one', 2)], [T`+ ${FR(1, 5)}`, wd(scene, 2, 'one', 3)]]} />
      {/* L4 */}
      <Label x={960} y={535} size={54} color={AMB} start={ring} end={ringEnd}>↑ 1/4 × 1/3 × 1/5 = 1/60, one divisor&apos;s reciprocal</Label>
      <Chip x={960} y={635} center start={wd(scene, 3, 'exactly')} end={L5} color={OK} size={56}>✓ every divisor exactly once</Chip>
      {/* L6 */}
      <Win from={L6} to={INF}>
        <EqSplit x={110} y={540} parts={[[FR('15 \\times 4 \\times 6', '8 \\times 3 \\times 5'), wd(scene, 5, 'fifteen')], [(f < wd(scene, 5, 'one') ? T`= ${FR(360, '\\phantom{120}')}` : T`= ${FR(360, 120)}`), wd(scene, 5, 'three')], [T`= 3`, wd(scene, 5, 'three', 2)]]} size={72} lastColor={OK} />
      </Win>
      <Chip x={1400} y={740} center start={wd(scene, 6, 'when', 1)} color={VIO} soft size={50}>lots of divisors → one bracket per prime</Chip>
    </>
  );
};

// ---------- traps ----------
const RedHead: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Label x={160} y={172} center={false} size={64} color={RED} weight={900} start={start} end={end}>{children}</Label>
);
const PAIRS120: [number, number][] = [[1, 120], [2, 60], [3, 40], [4, 30], [5, 24], [6, 20], [8, 15], [10, 12]];
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const itself = w(0, 'itself');
  return (
    <>
      {/* L1-L2: forgetting 120 */}
      <Card x={100} y={150} w={1720} h={680} start={0} end={L3} />
      <RedHead start={0} end={L3}>trap: forgetting n itself</RedHead>
      {PAIRS120.map(([a, b], k) => (
        <PairBoxW key={k} x={k < 4 ? 160 : 520} y={290 + (k % 4) * 76} a={a} b={b} start={w(0, 'forgetting') + k * 3} end={L3} />
      ))}
      <Strike x={160 + 205} y={290 + 36} w={110} start={itself} end={L3} />
      <Disc cx={1330} cy={420} d={240} label="120" size={90} start={w(0, 'twenty')} end={L3} color="#9aa0b0" soft />
      <Strike x={1200} y={410} w={260} start={itself} end={L3} />
      <EqSplit x={160} y={650} end={L3} parts={[[T`360 - 120 =`, w(1, 'sum')], [T`240`, w(1, 'two')], [T`= 2 \times n`, w(1, 'times')]]} size={62} />
      <Label x={160} y={745} center={false} size={50} color={RED} start={w(1, 'cross')} end={L3}>you&apos;d cross out the right answer!</Label>
      {/* L3-L4: 144 */}
      <Card x={100} y={150} w={1720} h={680} start={L3} end={L5} />
      <RedHead start={L3} end={L5}>trap: 144 (E)</RedHead>
      <Chip x={900} y={170} start={w(2, 'biggest')} end={L5} color={AMB} soft size={50}>biggest choice</Chip>
      <EqSplit x={160} y={290} end={L5} parts={[[T`\text{divisors add to}`, w(2, 'divisors')], [T`403`, w(2, 'four', 0, 0)]]} size={70} lastColor={RED} />
      <EqSplit x={160} y={430} end={L5} parts={[[T`3 \times 144 =`, w(3, 'three')], [T`432`, w(3, 'four')]]} size={70} />
      <EqSplit x={160} y={570} end={L5} parts={[[T`403`, w(3, 'bigger')], [T`${rc('<')}`, w(3, 'bigger')], [T`432`, w(3, 'bigger')]]} size={78} />
      <Label x={160} y={700} center={false} size={50} color={RED} start={w(3, 'doesn\'t')} end={L5}>bigger number, but a smaller sum</Label>
      {/* L5: 90 */}
      <Card x={100} y={150} w={1720} h={680} start={L5} end={L6} />
      <RedHead start={L5} end={L6}>trap: 90 (B)</RedHead>
      <EqSplit x={160} y={380} end={L6} parts={[[T`234`, w(4, 'two')], [T`${rc('<')}`, w(4, 'but')], [T`3 \times 90 =`, w(4, 'three')], [T`270`, w(4, 'two', 1)]]} size={86} />
      <Label x={160} y={560} center={false} size={50} color={RED} start={w(4, 'but')} end={L6}>falls short</Label>
      {/* L6: 96 */}
      <Card x={100} y={150} w={1720} h={680} start={L6} end={L7} />
      <RedHead start={L6} end={L7}>trap: 96 (C)</RedHead>
      <EqSplit x={160} y={290} end={L7} parts={[[T`96 =`, w(5, 'ninety-six')], [T`2^5 \times 3`, w(5, 'full')]]} size={84} />
      <Chip x={900} y={295} start={w(5, 'five')} end={L7} color={AMB} soft size={52}>five 2s</Chip>
      <EqSplit x={160} y={480} end={L7} parts={[[T`252`, w(5, 'two')], [T`${rc('<')}`, w(5, 'not')], [T`3 \times 96 =`, w(5, 'not')], [T`288`, w(5, 'two', 1)]]} size={86} />
      {/* L7: recap */}
      <ChoiceRow x={150} y={290} size={84} start={L7} bad={{ 1: L7 + 8, 2: L7 + 12, 4: L7 + 16, 0: w(6, 'sixty') }} green={w(6, 'twenty')} />
      <Label x={290} y={440} size={64} color={RED} start={w(6, 'sixty-eight')}>168</Label>
      <Label x={1252} y={440} size={72} color={OK} start={w(6, 'three')}>= 3</Label>
    </>
  );
};
const PairBoxW: React.FC<{ x: number; y: number; a: number; b: number; start: number; end?: number }> = (p) => <PairBox {...p} />;

// ---------- variant ----------
const VCHOICES = [24, 28, 30, 36];
const VChoices: React.FC<{ x: number; y: number; size: number; pulses?: number[]; bad?: Record<number, number>; green?: number; start?: number }> = ({ x, y, size, pulses = [], bad = {}, green = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30, ...fadeUp(f, start, 8) }}>
      {VCHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isG = i === 1 && f >= green;
        const isBad = bad[i] !== undefined && f >= bad[i];
        const gp = isG ? pop(f, green) : 1;
        return (
          <div key={i} style={{ background: isG ? OK : C.card, color: isG ? '#fff' : C.ink, border: `4px solid ${isG ? OK : isBad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 20, padding: '8px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: isBad ? 0.55 : 1, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {c}{isG ? ' ✓' : ''}{isBad && <span style={{ color: RED, marginLeft: 8 }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; two: number }> = ({ x, y, w, sz, two }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The reciprocals of all the divisors of a number add up to exactly <span style={{ opacity: ease(f, two, 8), color: GRN, fontWeight: 900 }}>2</span>.
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 1, 'twenty-four'), wd(scene, 1, 'twenty-eight'), wd(scene, 1, 'thirty'), wd(scene, 1, 'thirty-six')];
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={110} y={270} w={1700} sz={60} two={wd(scene, 0, 'two')} />
      <VChoices x={330} y={560} size={96} pulses={pulses} start={wd(scene, 1, 'is')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={240} w={1240} sz={50} two={0} />
    <VChoices x={60} y={500} size={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, nth = 0, off = 0) => wd(scene, i, p, nth, off);
  const g = w(4, 'twenty-eight', 0, 4);
  const bad = { 0: w(1, 'more'), 2: w(1, 'more', 1), 3: w(2, 'more') };
  const dstart = [w(3, 'one'), w(3, 'two'), w(3, 'four'), w(3, 'seven'), w(3, 'fourteen')];
  return (
    <>
      <GoalPill start={w(0, 'two')}>divisors add to 2 × the number</GoalPill>
      <VChoices x={330} y={230} size={72} bad={bad} green={g} />
      <Win from={0} to={L4}>
        <EqSplit x={330} y={410} parts={[[T`24:`, w(1, 'twenty-four\'s')], [T`60`, w(1, 'sixty')], [T`${rc('>')} 48`, w(1, 'more')]]} size={70} />
        <EqSplit x={330} y={510} parts={[[T`30:`, w(1, 'thirty\'s')], [T`72`, w(1, 'seventy-two')], [T`${rc('>')} 60`, w(1, 'more', 1)]]} size={70} />
        <EqSplit x={330} y={610} parts={[[T`36:`, w(2, 'thirty-six\'s')], [T`91`, w(2, 'ninety-one')], [T`${rc('>')} 72`, w(2, 'more')]]} size={70} />
      </Win>
      <Win from={L4} to={INF}>
        {[1, 2, 4, 7, 14].map((d, k) => <Disc key={k} cx={380 + k * 150} cy={470} label={d} start={dstart[k]} />)}
        <Disc cx={380 + 5 * 150} cy={470} label="?" start={w(3, 'itself')} end={g} color={VIO} soft />
        <Disc cx={380 + 5 * 150} cy={470} label="28" start={g} color={OK} />
        <EqSplit x={330} y={580} parts={[[f >= g ? T`1 + 2 + 4 + 7 + 14 +\, ${gc(28)} =` : T`1 + 2 + 4 + 7 + 14 +\, ${vc('?')} =`, w(3, 'plus')], [T`56`, w(3, 'fifty-six')]]} size={70} lastColor={GRN} />
        <Label x={960} y={700} size={56} color={GRN} start={w(3, 'exactly')} end={L5}>exactly double!</Label>
      </Win>
      <Confetti x={960} y={470} start={end} seed={17} />
      <Chime start={end} />
      <Chip x={960} y={715} center start={w(5, 'perfect')} color={VIO} soft size={54}>perfect numbers: divisors add to double</Chip>
      <Disc cx={1500} cy={285} d={110} label="6" start={w(5, 'six')} color={VIO} soft size={64} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', background: '#fff', border: `8px solid ${GRN}`, borderRadius: 36, padding: '26px 60px', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{sum of reciprocals} = ${FR('\\text{divisor sum}', 'n')}`} size={84} />
        </div>
      </Win>
      <Win from={L2} to={at(scene, 2) + 400}>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', background: '#fff', border: `8px solid ${VIO}`, borderRadius: 36, padding: '26px 60px', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{reciprocal sum } ${gc(3)} \;\Rightarrow\; \text{divisors add to } 3n`} size={68} />
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-six': Six,
  'sol1-rule': Rule,
  'sol1-test': Test,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the intro chain. No 120, no choices, no 1/5 or 1/8 terms.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Mystery', <span key="u" style={{ color: VIO }}>Number?</span>]}>
    <div style={{ position: 'relative', width: 670, height: 580, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ background: '#fff', borderRadius: 30, padding: '16px 24px', border: `6px solid ${C.line}`, whiteSpace: 'nowrap' }}>
        <Tex tex={T`${FR(1, 1)} + ${FR(1, 2)} + ${FR(1, 3)} + \cdots`} size={56} />
      </div>
      <Tex tex={T`= ${gc(3)}`} size={170} />
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 68, fontWeight: 900, transform: 'rotate(-3deg)' }}><i>n</i> &lt; 150</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
