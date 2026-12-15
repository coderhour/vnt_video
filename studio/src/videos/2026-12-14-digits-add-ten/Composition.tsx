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

export const SLUG = '2026-12-14-digits-add-ten';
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
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken word (exact token from words.json, e.g. 'sixty-three') in line i; nth = which occurrence. */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
void vc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number cards: every digit in its own cell ----------
const CW = 110, CHT = 150, CG = 8, CP = 14;
const cardW = (n: number) => n * CW + (n - 1) * CG + 2 * CP;
const NumCard: React.FC<{ cx: number; y: number; digits: string; scale?: number; start?: number; end?: number; glow?: number; appear?: number[]; ghost?: number[] }> = ({
  cx, y, digits, scale = 1, start = 0, end = INF, glow = INF, appear = [], ghost = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = digits.length;
  const w = cardW(n);
  const g = f >= glow;
  return (
    <div style={{ position: 'absolute', left: cx - (w * scale) / 2, top: y, width: w, height: CHT + 2 * CP, boxSizing: 'border-box', padding: CP, display: 'flex', gap: CG, transformOrigin: '0 0', transform: `scale(${scale})`,
      background: '#fff', borderRadius: 28, border: `5px solid ${g ? AMB : '#cfd4e2'}`, boxShadow: g ? `0 0 ${14 + 8 * Math.sin(f / 5)}px ${AMB}` : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {digits.split('').map((d, i) => (
        <div key={i} style={{ width: CW, height: CHT - 10, boxSizing: 'border-box', borderRadius: 18, background: ghost[i] !== undefined ? 'rgba(123,97,255,0.14)' : NEU, color: ghost[i] !== undefined ? VIO : C.ink, border: ghost[i] !== undefined ? `4px dashed ${VIO}` : 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, opacity: ghost[i] !== undefined ? ease(f, ghost[i], 10) : appear[i] === undefined ? 1 : ease(f, appear[i], 8) }}>
          {d}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; total?: string; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, total = '10', m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from {mk(m1, '1 to 999')} have {mk(m2, `digits that add up to ${total}`)}?
    </div>
  );
};
const CHOICES = ['54', '55', '63', '66', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; letters?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, letters = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {letters && <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>}
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- marbles, dividers, jars ----------
const Marble: React.FC<{ x: number; y: number; r?: number; o?: number; red?: boolean }> = ({ x, y, r = 40, o = 1, red = false }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: o,
    background: red ? 'radial-gradient(circle at 35% 30%, #ffb3b3, #ef4343 55%, #b32525)' : 'radial-gradient(circle at 35% 30%, #8ff2cd, #0cc281 55%, #08966a)', boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
);
const Divider: React.FC<{ x: number; y: number; o?: number; color?: string }> = ({ x, y, o = 1, color = VIO }) => (
  <div style={{ position: 'absolute', left: x - 9, top: y - 70, width: 18, height: 140, borderRadius: 9, background: color, opacity: o, boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
);
const JX = [420, 960, 1500];
const JT = 250, JH = 340, JW = 300;
const Jar: React.FC<{ cx: number; start: number; end?: number; red?: boolean }> = ({ cx, start, end = INF, red = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - JW / 2, top: JT, width: JW, height: JH, boxSizing: 'border-box', border: `8px solid ${red ? RED : '#9ec5ff'}`, borderTop: 'none', borderRadius: '0 0 60px 60px', background: red ? 'rgba(239,67,67,0.08)' : 'rgba(158,197,255,0.16)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }} />
  );
};
/** Resting position of the j-th marble in a jar centred at cx. */
const jarPos = (cx: number, j: number) => ({ x: cx - 84 + (j % 4) * 56, y: JT + JH - 8 - 30 - Math.floor(j / 4) * 56 });
const SX = (k: number) => 300 + 125 * k; // 12-slot row
const RY = 440;

// ---------- the staircase chart (hundreds digit 1..9) ----------
const BX = (k: number) => 920 + (k - 1) * 104;
const BASE = 740, UNIT = 40;
const VAL = (k: number) => 11 - k;
const Chart: React.FC<{ grow: (k: number) => number; label?: (k: number) => number; tick?: (k: number) => number; minus?: (k: number) => number; start?: number }> = ({
  grow, label = () => INF, tick = () => INF, minus = () => INF, start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: BASE - 2, width: 950 * ease(f, start, 14), height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: 9 }, (_, i) => i + 1).map((k) => {
        const g = f >= grow(k) ? ease(f, grow(k), 16) : 0;
        const h = VAL(k) * UNIT * g;
        return (
          <div key={k}>
            {f >= grow(k) && <div style={{ position: 'absolute', left: BX(k), top: BASE - h, width: 80, height: h, borderRadius: '10px 10px 0 0', background: GRN }} />}
            {f >= minus(k) && (
              <div style={{ position: 'absolute', left: BX(k), top: BASE - VAL(k) * UNIT + 6, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: '#fff', opacity: ease(f, minus(k), 8) }}>−1</div>
            )}
            {f >= label(k) && (
              <div style={{ position: 'absolute', left: BX(k) - 20, top: BASE - h - 62, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink, opacity: ease(f, label(k), 8) }}>{VAL(k)}</div>
            )}
            {f >= tick(k) && (
              <div style={{ position: 'absolute', left: BX(k) - 20, top: BASE + 12, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, tick(k), 8) }}>{k}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** Small chart for the trap cards (no labels). Bars 1..9 fade in at `start`; optional 10th bar of height 1. */
const MX = (k: number) => 150 + (k - 1) * 56;
const MB = 770, MU = 30;
const MiniChart: React.FC<{ start: number; end?: number; tenth?: number; tenthColor?: string }> = ({ start, end = INF, tenth = INF, tenthColor = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 140, top: MB - 2, width: 580, height: 6, borderRadius: 3, background: MET }} />
      {Array.from({ length: 9 }, (_, i) => i + 1).map((k) => (
        <div key={k} style={{ position: 'absolute', left: MX(k), top: MB - VAL(k) * MU, width: 40, height: VAL(k) * MU, borderRadius: '6px 6px 0 0', background: GRN }} />
      ))}
      {f >= tenth && <div style={{ position: 'absolute', left: MX(10), top: MB - MU, width: 40, height: MU * ease(f, tenth, 12), marginTop: MU * (1 - ease(f, tenth, 12)), borderRadius: '6px 6px 0 0', background: tenthColor }} />}
    </div>
  );
};

/** A chip with a number whose tens digit can turn amber. */
const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; n: string; hot?: number }> = ({ x, y, start, end = INF, n, hot = INF }) => {
  const f = useCurrentFrame();
  return (
    <Chip x={x} y={y} start={start} end={end} color={GRN} soft size={56}>
      <span style={{ color: f >= hot ? AMB : GRN }}>{n[0]}</span>
      <span style={{ marginLeft: -6 }}>{n.slice(1)}</span>
    </Chip>
  );
};

/** Three cells (jar contents) such as 10 | 0 | 0. */
const Triple: React.FC<{ x: number; y: number; vals: (string | number)[]; start: number; end?: number; bad?: number; color?: string }> = ({ x, y, vals, start, end = INF, bad = -1, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {vals.map((v, i) => (
        <div key={i} style={{ width: 130, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${i === bad ? color : '#cfd4e2'}`, background: i === bad ? 'rgba(239,67,67,0.10)' : NEU, color: i === bad ? color : C.ink, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
      ))}
    </div>
  );
};

/** One overflow card: three cells with the 10 (or 11) in jar `bad`, plus a tag. */
const Overflow: React.FC<{ x: number; y: number; vals: number[]; bad: number; start: number; end?: number; tag?: string; ghost?: boolean }> = ({ x, y, vals, bad, start, end = INF, tag, ghost = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ghost ? 0.45 : 1 }}>
      <Card x={x} y={y} w={520} h={tag ? 290 : 190} start={start} end={end} color={RED} />
      <Triple x={x + 51} y={y + 40} vals={vals} bad={bad} start={start + 4} end={end} />
      {tag && <Label x={x + 260} y={y + 190} start={start + 10} end={end} size={48} color={RED}>{tag}</Label>}
      {f < 0 && null}
    </div>
  );
};

// ---------- intro ----------
const XS = [440, 960, 1480];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sec = wd(scene, 0, 'secret');
  return (
    <>
      <NumCard cx={XS[0]} y={330} digits="19" start={wd(scene, 0, 'nineteen') - 6} />
      <NumCard cx={XS[1]} y={330} digits="208" start={wd(scene, 0, 'two') - 4} />
      <NumCard cx={XS[2]} y={330} digits="901" start={wd(scene, 0, 'nine') - 4} />
      <Chip x={960} y={150} center start={4} color={VIO} size={56}>Ansel</Chip>
      <div style={{ position: 'absolute', left: 960, top: 640, transform: `translateX(-50%) scale(${pop(f, sec)})`, opacity: ease(f, sec, 8), display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 40, padding: '14px 40px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        same secret number?
        <span style={{ width: 84, height: 84, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, transform: `scale(${1 + 0.12 * Math.sin(f / 5)})` }}>?</span>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'fifty-four'), wd(scene, 3, 'fifty-five'), wd(scene, 3, 'sixty-three'), wd(scene, 3, 'sixty-six'), wd(scene, 3, 'seventy-two')];
  return (
    <>
      {['19', '208', '901'].map((d, i) => (
        <NumCard key={d} cx={XS[i]} y={lerp(330, 118, k)} digits={d} scale={lerp(1, 0.55, k)} />
      ))}
      <QCard y={260} w={1800} sz={54} m1={wd(scene, 1, 'from')} m2={wd(scene, 2, 'digits')} />
      <ChoiceRow x={120} y={560} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end0 = lineEnd(scene, 0);
  const like = wd(scene, 1, 'like');
  const mv = ease(f, like, 24);
  const tx = [230, 516, 1570];
  const cy = lerp(118, 430, mv);
  const c1 = [[T`1`, wd(scene, 0, 'one')], [T`+ 9`, wd(scene, 0, 'nine')], [T`= 10`, wd(scene, 0, 'two')]] as Part[];
  const c2 = [[T`2`, wd(scene, 0, 'two')], [T`+ 0`, wd(scene, 0, 'zero')], [T`+ 8`, wd(scene, 0, 'eight')], [T`= 10`, wd(scene, 0, 'nine', 1)]] as Part[];
  const c3 = [[T`9`, wd(scene, 0, 'nine', 1)], [T`+ 0`, wd(scene, 0, 'zero', 1)], [T`+ 1`, wd(scene, 0, 'one', 1)], [T`= 10`, end0]] as Part[];
  return (
    <>
      {['19', '208', '901'].map((d, i) => (
        <NumCard key={d} cx={lerp(XS[i], tx[i], mv)} y={cy} digits={d} scale={0.55} glow={end0} />
      ))}
      <EqSplit x={XS[0]} y={236} center size={60} parts={c1} end={L2} />
      <EqSplit x={XS[1]} y={236} center size={60} parts={c2} end={L2} />
      <EqSplit x={XS[2]} y={236} center size={60} parts={c3} end={L2} />
      <Chip x={960} y={420} center start={wd(scene, 0, 'ten')} end={L2} color={VIO} size={60}>the secret: 10</Chip>
      {/* L2: the whole range */}
      <div style={{ position: 'absolute', left: 140, top: 596, width: 1640 * ease(f, wd(scene, 1, 'up'), 18), height: 10, borderRadius: 5, background: MET }} />
      <Label x={1780} y={620} start={wd(scene, 1, 'ninety-nine')} size={56} weight={900}>999</Label>
      <Chip x={460} y={740} center start={wd(scene, 1, 'one')} color={VIO} soft size={52}>1 digit</Chip>
      <Chip x={960} y={740} center start={wd(scene, 1, 'two')} color={VIO} soft size={52}>2 digits</Chip>
      <Chip x={1460} y={740} center start={wd(scene, 1, 'three')} color={VIO} soft size={52}>3 digits</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one and two digits ----------
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = wd(scene, 0, 'one');
  const nine = wd(scene, 0, 'nine');
  const big = wd(scene, 0, 'biggest');
  const dg = wd(scene, 0, 'digit', 1);
  const chips: [string, number][] = [['19', wd(scene, 1, 'nineteen')], ['28', wd(scene, 1, 'twenty-eight')], ['37', wd(scene, 1, 'thirty-seven')]];
  const tens = wd(scene, 1, 'tens');
  void f;
  return (
    <>
      <Card x={80} y={180} w={740} h={640} start={one - 4} color={VIO} />
      <Label x={450} y={200} start={one} size={60} weight={900}>1 digit</Label>
      <NumCard cx={450} y={310} digits="9" start={nine} />
      <Chip x={450} y={520} center start={big} color={VIO} soft size={48}>biggest digit</Chip>
      <EqSplit x={450} y={610} center size={64} parts={[[T`9 < 10`, big]]} />
      <Chip x={450} y={720} center start={dg} color={MET} size={56}>0 numbers</Chip>

      <Card x={900} y={180} w={940} h={640} start={wd(scene, 1, 'two') - 4} color={GRN} />
      <Label x={1370} y={200} start={wd(scene, 1, 'two')} size={60} weight={900}>2 digits</Label>
      {chips.map(([n, s], i) => <NumChip key={n} x={940 + i * 165} y={330} start={s} n={n} hot={tens} />)}
      <Chip x={940 + 3 * 165} y={330} start={wd(scene, 1, 'up')} color={GRN} soft size={56}>…</Chip>
      <NumChip x={940 + 4 * 165} y={330} start={wd(scene, 1, 'ninety-one')} n="91" hot={tens} />
      <Label x={940} y={470} center={false} start={tens} size={52} color={AMB}>tens digit</Label>
      <EqSplit x={1250} y={470} size={56} parts={[[T`1`, wd(scene, 1, 'one')], [T`\to 9`, wd(scene, 1, 'nine')]]} />
      <Chip x={1370} y={640} center start={wd(scene, 1, 'nine', 1)} color={GRN} size={72}>9 numbers</Chip>
    </>
  );
};

// ---------- solution 1: one row per hundreds digit ----------
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const grow: Record<number, number> = {
    1: wd(scene, 2, 'ten'),
    2: wd(scene, 3, 'nine'),
    3: wd(scene, 3, 'each'), 4: wd(scene, 3, 'each') + 6, 5: wd(scene, 3, 'each') + 12, 6: wd(scene, 3, 'each') + 18, 7: wd(scene, 3, 'each') + 24, 8: wd(scene, 3, 'each') + 30,
    9: wd(scene, 4, 'two'),
  };
  const tick: Record<number, number> = { 1: wd(scene, 1, 'one'), 2: wd(scene, 3, 'two'), 9: wd(scene, 4, 'nine') };
  for (let k = 3; k <= 8; k++) tick[k] = grow[k];
  const lab: Record<number, number> = { 1: grow[1], 2: grow[2], 9: grow[9] };
  const minus: Record<number, number> = {};
  for (let k = 2; k <= 8; k++) minus[k] = wd(scene, 3, 'each') + (k - 2) * 6 + 4;
  const tileVal = f < L[1] ? '?' : f < L[3] ? '1' : f < L[4] ? '2' : '9';
  const tileAt = f < L[1] ? 0 : f < L[3] ? wd(scene, 1, 'one') : f < L[4] ? wd(scene, 3, 'two') : wd(scene, 4, 'nine');
  const bracket = f < L[1] ? wd(scene, 0, 'share') : f < L[3] ? wd(scene, 1, 'nine') : f < L[4] ? wd(scene, 3, 'eight') : wd(scene, 4, 'one');
  const bracketTxt = f < L[1] ? "share what's left" : f < L[3] ? 'add to 9' : f < L[4] ? 'add to 8' : 'add to 1';
  return (
    <>
      <Chip x={80} y={118} start={wd(scene, 0, 'hundreds')} end={L[1]} color={VIO} soft size={52}>hundreds first</Chip>
      <Label x={1380} y={185} start={wd(scene, 0, 'hundreds')} size={48} color={MET}>ways, for each hundreds digit</Label>
      {/* tiles */}
      <div style={{ position: 'absolute', left: 80, top: 230, display: 'flex', gap: 12, ...fadeUp(f, 0, 10) }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 140, height: 170, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
            background: i === 0 ? 'rgba(123,97,255,0.16)' : '#fff', color: i === 0 ? VIO : C.ink, border: i === 0 ? `6px solid ${VIO}` : '6px dashed #b9bfd0',
            transform: i === 0 ? `scale(${0.9 + 0.1 * Math.min(1.2, pop(f, tileAt))})` : 'none', fontStyle: i === 0 && tileVal === '?' ? 'italic' : 'normal' }}>
            {i === 0 ? tileVal : ''}
          </div>
        ))}
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, bracket, 10) }} width={900} height={500}>
        <path d="M 244 432 L 244 446 L 556 446 L 556 432" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={400} y={462} start={bracket} size={52} color={GRN}>{bracketTxt}</Label>
      {/* pairs */}
      <Chip x={80} y={600} start={wd(scene, 1, 'nine', 1)} end={wd(scene, 2, 'from')} color={GRN} soft size={56}>0 9</Chip>
      <Chip x={260} y={600} start={wd(scene, 1, 'eight')} end={wd(scene, 2, 'from')} color={GRN} soft size={56}>1 8</Chip>
      <Chip x={430} y={600} start={wd(scene, 1, 'up')} end={wd(scene, 2, 'from')} color={GRN} soft size={56}>…</Chip>
      <Chip x={580} y={600} start={wd(scene, 1, 'zero', 1)} end={wd(scene, 2, 'from')} color={GRN} soft size={56}>9 0</Chip>
      <Chip x={80} y={600} start={wd(scene, 2, 'from')} end={L[3]} color={VIO} soft size={56}>109</Chip>
      <Chip x={290} y={600} start={wd(scene, 2, 'up')} end={L[3]} color={VIO} soft size={56}>…</Chip>
      <Chip x={450} y={600} start={wd(scene, 2, 'ninety')} end={L[3]} color={VIO} soft size={56}>190</Chip>
      <Chip x={80} y={600} start={wd(scene, 4, 'one', 0)} color={GRN} soft size={56}>0 1</Chip>
      <Chip x={260} y={600} start={wd(scene, 4, 'zero', 1)} color={GRN} soft size={56}>1 0</Chip>
      <Chart grow={(k) => grow[k] ?? INF} label={(k) => lab[k] ?? INF} tick={(k) => tick[k] ?? INF} minus={(k) => minus[k] ?? INF} start={wd(scene, 0, 'hundreds')} />
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const lab: Record<number, number> = { 1: wd(scene, 0, 'ten'), 2: wd(scene, 0, 'nine'), 3: wd(scene, 0, 'eight'), 9: wd(scene, 0, 'two') };
  for (let k = 4; k <= 8; k++) lab[k] = wd(scene, 0, 'all') + (k - 4) * 5;
  const cx = (k: number) => BX(k) + 40;
  const top = (k: number) => BASE - VAL(k) * UNIT - 70;
  const arc = (a: number, b: number, cy: number, s: number) => {
    const x1 = cx(a), y1 = top(a), x2 = cx(b), y2 = top(b);
    const len = 1500;
    return (
      <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${cy} ${x2} ${y2}`} fill="none" stroke={s === 0 ? VIO : AMB} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ease(f, s === 0 ? wd(scene, 1, 'two') : wd(scene, 1, 'three'), 22))} opacity={f >= (s === 0 ? wd(scene, 1, 'ten', 0) : wd(scene, 1, 'nine', 1)) ? 1 : 0} />
    );
  };
  return (
    <>
      <Chart grow={() => 0} label={(k) => lab[k]} tick={() => 0} />
      {/* L2 */}
      {f >= wd(scene, 1, 'middle') && f < L3 && (
        <div style={{ position: 'absolute', left: 900, top: BASE - 6 * UNIT - 2, width: 950, height: 0, borderTop: `6px dashed ${AMB}`, opacity: ease(f, wd(scene, 1, 'middle'), 12) }} />
      )}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860}>
        {f < L3 && arc(1, 9, 120, 0)}
        {f < L3 && arc(2, 8, 200, 1)}
      </svg>
      <Chip x={80} y={250} start={wd(scene, 1, 'six')} end={L3} color={AMB} soft size={52}>middle row: 6</Chip>
      <Chip x={80} y={340} start={wd(scene, 1, 'average')} end={L3} color={VIO} soft size={52}>10 and 2: avg 6</Chip>
      <Chip x={80} y={430} start={wd(scene, 1, 'three')} end={L3} color={AMB} soft size={52}>9 and 3: avg 6</Chip>
      {/* L3 */}
      <EqSplit x={80} y={250} size={84} parts={[[T`9 \times 6 =`, wd(scene, 2, 'nine')], [T`54`, wd(scene, 2, 'fifty-four')]]} />
      <Chip x={80} y={370} start={wd(scene, 2, 'three-digit')} color={VIO} soft size={48}>three-digit numbers</Chip>
      {/* L4 */}
      <SlideChip start={wd(scene, 3, 'two-digit') - 8} />
      <EqSplit x={80} y={560} size={90} end={L5} parts={[[T`54 + 9`, wd(scene, 3, 'nine')], [T`= ?`, wd(scene, 3, 'is')]]} />
      <ChoiceRow x={60} y={730} size={52} start={L4} greenAt={end} letters={false} />
      {/* L5 */}
      <EqSplit x={80} y={560} size={90} parts={[[T`54 + 9 =`, L5], [T`63`, wd(scene, 4, 'sixty-three')]]} lastColor={OK} />
      <Confetti x={740} y={330} start={end} seed={3} />
      <Badge x={740} y={330} value="63" start={end} />
      <Chime start={end} />
    </>
  );
};
/** The "2 digits: 9" bin chip slides in from the left. */
const SlideChip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: lerp(-500, 80, p), top: 460, opacity: p, whiteSpace: 'nowrap', background: '#fff', color: GRN, border: `4px solid ${GRN}`, borderRadius: 999, padding: '8px 28px', fontSize: 52, fontWeight: 900 }}>2 digits: 9</div>
  );
};

// ---------- solution 2: marbles and jars ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  // marbles of 019: tens jar 1, ones jar 9 (hundreds jar empty)
  const drop0 = wd(scene, 2, 'marbles');
  const dropEnd = lineEnd(scene, 2) - 20;
  const mar: { jar: number; j: number; slot: number }[] = [{ jar: 1, j: 0, slot: 1 }, ...Array.from({ length: 9 }, (_, j) => ({ jar: 2, j, slot: 3 + j }))];
  const pour = wd(scene, 3, 'marbles');
  const row = (
    <>
      {mar.map((m, i) => {
        const home = jarPos(JX[m.jar], m.j);
        const ds = drop0 + (i * (dropEnd - drop0)) / 10;
        const dp = ease(f, ds, 14);
        const pp = ease(f, pour + i * 2, 22);
        const x = lerp(home.x, SX(m.slot), pp);
        const y = f < L[3] ? lerp(-60, home.y, dp) : lerp(home.y, RY, pp);
        const o = f < ds ? 0 : 1;
        return <Marble key={i} x={x} y={y} r={f < L[3] ? 28 : 28 + 12 * pp} o={o} />;
      })}
    </>
  );
  const spotNums = Array.from({ length: 12 }, (_, i) => i + 1);
  const ringRow = (
    <>
      {spotNums.map((n, i) => (
        <div key={n}>
          <div style={{ position: 'absolute', left: SX(i + 0) - 36 + 0, top: RY - 36, width: 72, height: 72, borderRadius: '50%', border: '5px solid #b9bfd0', boxSizing: 'border-box' }} />
        </div>
      ))}
    </>
  );
  void ringRow;
  // L6: hopping dividers over 12 rings (x spacing 125, from slot 0)
  const tw = wd(scene, 5, 'twelve');
  const hopA = (() => {
    const p = Math.min(1, Math.max(0, (f - tw) / 32));
    return Math.min(11, Math.floor(p * 12 - 0.001 + (p >= 1 ? 1 : 0)));
  })();
  const restA = 3, restB = 8;
  const el = wd(scene, 5, 'eleven');
  const hopB = (() => {
    const p = Math.min(1, Math.max(0, (f - el) / 28));
    const idx = Math.min(10, Math.floor(p * 11 - 0.001 + (p >= 1 ? 1 : 0)));
    return idx >= restA ? idx + 1 : idx; // skips A's spot
  })();
  const aDone = f >= tw + 32;
  const bDone = f >= el + 28;
  const swap = ease(f, wd(scene, 5, 'order'), 26);
  const ax = aDone ? lerp(SX(11), SX(restA), ease(f, tw + 32, 12)) : SX(hopA);
  const bx = bDone ? lerp(SX(11), SX(restB), ease(f, el + 28, 12)) : SX(hopB);
  const axs = lerp(ax, SX(restB), swap);
  const bxs = lerp(bx, SX(restA), swap);
  return (
    <>
      {/* L1-L2 */}
      <Win from={0} to={L[2]}>
        <NumCard cx={960} y={190} digits="019" ghost={[wd(scene, 0, 'zeros')]} start={wd(scene, 0, 'with')} />
        <Label x={960} y={400} start={wd(scene, 0, 'zeros')} size={56} color={VIO}>zeros in front</Label>
        <EqSplit x={960} y={510} center size={92} parts={[[T`0 +`, wd(scene, 1, 'zero')], [T`1 +`, wd(scene, 1, 'one')], [T`9`, wd(scene, 1, 'nine')], [T`= 10`, wd(scene, 1, 'ten')]]} lastColor={GRN} />
      </Win>
      {/* L3: jars + marbles; L4: the marbles pour into a row */}
      {JX.map((x, i) => <Jar key={i} cx={x} start={wd(scene, 2, 'jars')} end={L[3] + 60} />)}
      {['hundreds', 'tens', 'ones'].map((t, i) => (
        <Label key={t} x={JX[i]} y={JT + JH + 20} start={wd(scene, 2, t)} end={L[3] + 30} size={52}>{t}</Label>
      ))}
      <Win from={wd(scene, 2, 'drop')} to={L[4]}>{row}</Win>
      {[0, 1].map((d) => {
        const s = wd(scene, 3, 'dividers');
        const p = ease(f, s + d * 8, 16);
        return f >= s && f < L[4] ? <Divider key={d} x={SX(d === 0 ? 0 : 2)} y={lerp(120, RY, p)} o={p} /> : null;
      })}
      <Label x={225} y={RY + 100} start={wd(scene, 3, 'before')} end={L[4]} size={48} color={VIO}>hundreds</Label>
      <Label x={SX(1)} y={RY + 100} start={wd(scene, 3, 'between')} end={L[4]} size={48} color={VIO}>tens</Label>
      <Label x={SX(7)} y={RY + 100} start={wd(scene, 3, 'after')} end={L[4]} size={48} color={VIO}>ones</Label>
      {/* L5: spots 1..12 and 10 + 2 = 12 (the row from L4 stays) */}
      {f >= L[4] && f < L[5] && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L[5] - 8, 8) }}>
          {mar.map((m, i) => <Marble key={i} x={SX(m.slot)} y={RY} r={40} />)}
          <Divider x={SX(0)} y={RY} />
          <Divider x={SX(2)} y={RY} />
          {spotNums.map((n, i) => (
            <div key={n} style={{ position: 'absolute', left: SX(i) - 40, top: RY + 80, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, wd(scene, 4, 'spots') + i * 3, 8) }}>{n}</div>
          ))}
        </div>
      )}
      <EqSplit x={960} y={620} center size={90} parts={[[T`10 +`, wd(scene, 4, 'ten')], [T`2 =`, wd(scene, 4, 'two')], [T`12`, wd(scene, 4, 'twelve')]]} end={L[5]} lastColor={GRN} />
      {/* L6: choose the two divider spots */}
      <Win from={L[5]} to={L[6]}>
        {spotNums.map((n, i) => (
          <div key={n}>
            <div style={{ position: 'absolute', left: SX(i) - 36, top: RY - 36, width: 72, height: 72, borderRadius: '50%', border: '5px solid #b9bfd0', boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: SX(i) - 40, top: RY + 80, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{n}</div>
          </div>
        ))}
        {f >= tw && (
          <>
            {/* faint ghosts along A's hop */}
            {spotNums.map((n, i) => (f >= tw && !aDone && i < hopA ? <div key={n} style={{ position: 'absolute', left: SX(i) - 9, top: RY - 70, width: 18, height: 140, borderRadius: 9, background: VIO, opacity: 0.18 }} /> : null))}
            <Divider x={axs} y={RY} color={VIO} />
          </>
        )}
        {f >= el && <Divider x={bxs} y={RY} color={AMB} />}
        <Chip x={420} y={610} center start={tw} color={VIO} soft size={56}>12 choices</Chip>
        <Chip x={960} y={610} center start={el} color={AMB} soft size={56}>11 choices</Chip>
        <Chip x={960} y={745} center start={wd(scene, 5, 'divide')} color={GRN} size={56}>same row → ÷ 2</Chip>
      </Win>
      {/* L7 */}
      <EqSplit x={960} y={330} center size={120} end={L[7]} parts={[[T`\dfrac{12 \times 11}{2} =`, wd(scene, 6, 'twelve')], [T`66`, wd(scene, 6, 'sixty-six')]]} lastColor={GRN} />
      {/* L8: three overflow jars */}
      <Chip x={960} y={170} center start={wd(scene, 7, 'nine')} end={L[8]} color={VIO} soft size={52}>a digit stops at 9</Chip>
      <Overflow x={100} y={270} vals={[10, 0, 0]} bad={0} start={wd(scene, 7, 'ten')} end={L[8]} tag="10 isn't a digit" />
      <Overflow x={700} y={270} vals={[0, 10, 0]} bad={1} start={wd(scene, 7, 'jar')} end={L[8]} tag="10 isn't a digit" />
      <Overflow x={1300} y={270} vals={[0, 0, 10]} bad={2} start={wd(scene, 7, 'happen')} end={L[8]} tag="10 isn't a digit" />
      <Chip x={960} y={650} center start={wd(scene, 7, 'three')} end={L[8]} color={RED} size={72}>3 ways</Chip>
      {/* L9 */}
      <EqSplit x={960} y={330} center size={130} end={L[9]} parts={[[T`66 - 3 =`, wd(scene, 8, 'sixty-six')], [T`63`, wd(scene, 8, 'sixty-three')]]} lastColor={OK} />
      <Chip x={960} y={560} center start={wd(scene, 8, 'same')} end={L[9]} color={OK} size={64}>✓ same answer</Chip>
      {/* L10 */}
      <Card x={300} y={230} w={1320} h={480} start={L[9]} color={VIO} />
      <Chip x={960} y={290} center start={L[9] + 8} color={VIO} size={62}>When to use it</Chip>
      <Label x={960} y={440} start={wd(scene, 9, 'bigger')} size={64} weight={900}>big totals or more digits</Label>
      <Label x={960} y={560} start={wd(scene, 9, 'rows')} size={64} weight={900} color={VIO}>no long row list</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3), L5 = at(scene, 5);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('Choice D: 66', wd(scene, 0, 'sixty-six'), L1)}
      {hdr('Choice A: 54', wd(scene, 1, 'fifty-four'), L3)}
      {hdr('Choice B: 55', wd(scene, 3, 'fifty-five'), L5)}
      {hdr('Choice E: 72', wd(scene, 5, 'seventy-two'), INF)}
      {/* D */}
      <EqSplit x={150} y={335} end={L1} size={80} parts={[[T`\dfrac{12 \times 11}{2} = 66`, wd(scene, 0, 'sixty-six')]]} />
      <Chip x={1180} y={380} start={wd(scene, 0, 'remove')} end={L1} color={RED} size={56}>not removed</Chip>
      {[100, 640, 1180].map((x, i) => (
        <Overflow key={x} x={x + 50} y={560} vals={[[10, 0, 0], [0, 10, 0], [0, 0, 10]][i]} bad={i} start={wd(scene, 0, 'three') + i * 6} end={L1} ghost />
      ))}
      {/* A */}
      <MiniChart start={wd(scene, 1, 'fifty-four')} end={L3} />
      <EqSplit x={800} y={330} end={L3} size={100} parts={[[T`54`, wd(scene, 1, 'fifty-four')]]} />
      <Label x={800} y={470} center={false} start={wd(scene, 1, 'three-digit')} end={L3} size={50} color={RED}>three-digit numbers only</Label>
      <Chip x={800} y={570} start={wd(scene, 2, 'misses')} end={L3} color={OK} soft size={52}>missing: 2 digits</Chip>
      <Chip x={800} y={660} start={wd(scene, 2, 'nine')} end={L3} color={OK} size={52}>9 numbers</Chip>
      <Chip x={1180} y={660} start={wd(scene, 2, 'nineteen')} end={L3} color={OK} soft size={52}>19 … 91</Chip>
      {/* B */}
      <MiniChart start={wd(scene, 3, 'fifty-five')} end={L5} tenth={wd(scene, 3, 'ten')} />
      <EqSplit x={800} y={300} end={L5} size={90} parts={[[T`54 + 1 =`, wd(scene, 3, 'rows')], [T`55`, wd(scene, 3, 'ten')]]} />
      <Label x={740} y={700} center={false} start={wd(scene, 3, 'ten')} end={L5} size={48} color={RED}>1 way?</Label>
      <Chip x={800} y={545} start={wd(scene, 4, 'hundreds')} end={L5} color={RED} size={52}>not a real row</Chip>
      <Chip x={800} y={460} start={wd(scene, 4, 'two-digit')} end={L5} color={OK} soft size={52}>2 digits: still missing</Chip>
      {/* E */}
      <EqSplit x={150} y={310} size={90} end={wd(scene, 6, 'but')} parts={[[T`63 +`, wd(scene, 5, 'sixty-three')], [T`9 =`, wd(scene, 5, 'nine')], [T`72`, wd(scene, 5, 'again') - 10]]} />
      <NumCard cx={480} y={300} digits="019" scale={0.8} start={wd(scene, 6, 'zero')} />
      <NumCard cx={1280} y={300} digits="19" scale={0.8} start={wd(scene, 6, 'nineteen')} />
      <ArrowPair start={wd(scene, 6, 'counted')} />
      <Chip x={880} y={560} center start={wd(scene, 6, 'nineteen')} color={VIO} soft size={56}>the number 19</Chip>
      <Chip x={880} y={670} center start={wd(scene, 6, 'twice')} color={RED} size={60}>counted twice</Chip>
    </>
  );
};
const ArrowPair: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860}>
      {[[480, 880 - 60], [1280, 880 + 60]].map(([x, tx], i) => (
        <g key={i} stroke={VIO} strokeWidth={8} fill={VIO} opacity={p}>
          <line x1={x} y1={470} x2={lerp(x, tx, p)} y2={lerp(470, 545, p)} strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={330} w={1800} sz={72} total="11" m1={wd(scene, 0, 'from')} m2={wd(scene, 0, 'digits')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard x={60} y={300} w={1240} sz={56} total="11" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VX = (k: number) => 280 + 120 * k; // 13-slot row
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const groups = [4, 3, 4];
  const slots: number[] = [];
  for (let k = 0; k < 13; k++) if (k !== 4 && k !== 8) slots.push(k);
  const m0 = wd(scene, 0, 'eleven');
  const dv = wd(scene, 0, 'dividers');
  void groups;
  const grid: [string[], number, number, number][] = [
    [['10', '1', '0'], 0, 0, wd(scene, 3, 'ten')],
    [['10', '0', '1'], 0, 1, wd(scene, 3, 'one')],
    [['1', '10', '0'], 1, 0, wd(scene, 3, 'three')],
    [['0', '10', '1'], 1, 1, wd(scene, 3, 'jars')],
    [['1', '0', '10'], 2, 0, wd(scene, 3, 'then')],
    [['0', '1', '10'], 2, 1, wd(scene, 3, 'two')],
  ];
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L[1]}>
        {JX.map((x, i) => <Jar key={i} cx={x} start={wd(scene, 0, 'jars')} end={m0 + 6} />)}
        {['hundreds', 'tens', 'ones'].map((t, i) => (
          <Label key={t} x={JX[i]} y={JT + JH + 20} start={wd(scene, 0, 'jars')} end={m0 + 6} size={52}>{t}</Label>
        ))}
        {slots.map((k, i) => <Marble key={k} x={VX(k)} y={RY} r={40} o={f >= m0 + i * 3 ? ease(f, m0 + i * 3, 8) : 0} />)}
        {[4, 8].map((k, i) => (f >= dv + i * 8 ? <Divider key={k} x={VX(k)} y={lerp(120, RY, ease(f, dv + i * 8, 16))} o={ease(f, dv + i * 8, 10)} /> : null))}
        <EqSplit x={960} y={600} center size={92} parts={[[T`11 +`, wd(scene, 0, 'plus')], [T`2 =`, wd(scene, 0, 'two')], [T`13`, wd(scene, 0, 'thirteen')]]} lastColor={GRN} />
      </Win>
      {/* L2 */}
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={330} center size={120} parts={[[T`\dfrac{13 \times 12}{2} =`, wd(scene, 1, 'thirteen')], [T`78`, wd(scene, 1, 'seventy-eight')]]} lastColor={GRN} />
      </Win>
      {/* L3 */}
      <Win from={L[2]} to={L[3]}>
        {[100, 700, 1300].map((x, i) => (
          <Overflow key={x} x={x} y={270} vals={[[11, 0, 0], [0, 11, 0], [0, 0, 11]][i]} bad={i} start={[wd(scene, 2, 'eleven'), wd(scene, 2, 'marbles'), wd(scene, 2, 'jar')][i]} />
        ))}
        <Chip x={960} y={650} center start={wd(scene, 2, 'three')} color={RED} size={72}>3 ways</Chip>
      </Win>
      {/* L4 */}
      <Win from={L[3]} to={L[4]}>
        {grid.map(([v, c, r, s], i) => (
          <Triple key={i} x={130 + c * 590} y={230 + r * 150} vals={v} start={s} bad={v.indexOf('10')} color={VIO} />
        ))}
        <EqSplit x={960} y={600} center size={96} parts={[[T`3 \times 2 =`, wd(scene, 3, 'two')], [T`6`, wd(scene, 3, 'six')]]} lastColor={GRN} />
      </Win>
      {/* L5-L6 */}
      <EqSplit x={960} y={330} center size={120} parts={[[T`78`, L[4]], [T`- 3`, wd(scene, 4, 'three')], [T`- 6`, wd(scene, 4, 'six')], [T`= ?`, wd(scene, 4, 'leaves')]]} end={L[5]} />
      <EqSplit x={960} y={330} center size={120} parts={[[T`78 - 3 - 6 =`, L[5]], [T`69`, wd(scene, 5, 'sixty-nine')]]} lastColor={OK} />
      <Confetti x={960} y={630} start={end} seed={9} />
      <Badge x={960} y={630} value="69" start={end} />
      <Label x={960} y={770} start={end} size={56} weight={900} color={OK}>numbers!</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'write')} end={L2} size={72} weight={900}>Write every number with 3 digits</Label>
      <Label x={960} y={340} start={wd(scene, 0, 'write') + 30} end={L2} size={56} weight={800} color={C.muted}>(zeros in front)</Label>
      <Chip x={960} y={480} center start={wd(scene, 0, 'share')} end={L2} color={GRN} size={62}>then share out the digit total</Chip>
      <Label x={960} y={260} start={wd(scene, 1, 'remove')} end={L3 + 400} size={72} weight={900} color={RED}>Remove the shares</Label>
      <Label x={960} y={370} start={wd(scene, 1, 'where')} end={L3 + 400} size={62} weight={800}>where a digit goes past 9</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the hunt!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': Small,
  'sol1-rows': Rows,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three number cards and a glowing "?". No answer, no choices.
const ThumbCard: React.FC<{ d: string }> = ({ d }) => (
  <div style={{ display: 'flex', gap: 8, padding: 12, background: '#fff', borderRadius: 26, border: '6px solid #cfd4e2', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
    {d.split('').map((c, i) => (
      <div key={i} style={{ width: 78, height: 100, borderRadius: 14, background: NEU, color: C.ink, fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</div>
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Ansel’s', 'Secret', <span key="u" style={{ color: RED }}>Number?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <ThumbCard d="19" />
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 36px ${AMB}` }}>?</div>
      <ThumbCard d="208" />
      <div style={{ width: 72, height: 72, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 36px ${AMB}` }}>?</div>
      <ThumbCard d="901" />
    </div>
  </ThumbFrame>
);

export type { Scene };
