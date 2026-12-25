import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-digits-add-five-under-500';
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
/** Frame at fraction t of line i of a scene (no word timings: cues are fractions of the line). */
const cu = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the spoken end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + Math.round(s.lines[i].frames * 0.93));

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
void vc;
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

const Marble: React.FC<{ x: number; y: number; r?: number; o?: number; red?: boolean }> = ({ x, y, r = 40, o = 1, red = false }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: o,
    background: red ? 'radial-gradient(circle at 35% 30%, #ffb3b3, #ef4343 55%, #b32525)' : 'radial-gradient(circle at 35% 30%, #8ff2cd, #0cc281 55%, #08966a)', boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
);
const Divider: React.FC<{ x: number; y: number; o?: number; color?: string }> = ({ x, y, o = 1, color = VIO }) => (
  <div style={{ position: 'absolute', left: x - 9, top: y - 70, width: 18, height: 140, borderRadius: 9, background: color, opacity: o, boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
);
/** A chip with one number. */
const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; n: string }> = ({ x, y, start, end = INF, n }) => (
  <Chip x={x} y={y} start={start} end={end} color={GRN} soft size={56}>{n}</Chip>
);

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

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; total?: string; lim?: string; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, total = '5', lim = '500', m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {mk(m1, `less than ${lim}`)}<br />have {mk(m2, `digits that add up to ${total}`)}?
    </div>
  );
};
const CHOICES = ['15', '19', '20', '21', '28'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- jars ----------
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
const jarPos = (cx: number, j: number) => ({ x: cx - 84 + (j % 4) * 56, y: JT + JH - 8 - 30 - Math.floor(j / 4) * 56 });

// ---------- the staircase chart (hundreds digit 0..4, plus a wall column 5) ----------
const BX = (k: number) => 1000 + k * 150;
const BASE = 740, UNIT = 60;
const VAL = (k: number) => 6 - k;
const Chart: React.FC<{ grow: (k: number) => number; label?: (k: number) => number; tick?: (k: number) => number; minus?: (k: number) => number; start?: number }> = ({
  grow, label = () => INF, tick = () => INF, minus = () => INF, start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 980, top: BASE - 2, width: 850 * ease(f, start, 14), height: 8, borderRadius: 4, background: MET }} />
      {[0, 1, 2, 3, 4].map((k) => {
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
              <div style={{ position: 'absolute', left: BX(k) - 40, top: BASE + 12, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, tick(k), 8) }}>{k === 0 ? 'none' : k}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro: a counter that stops on a match ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ask = cu(scene, 0, 0.45);
  // five misses, then 203 (digits add to 5) lands with the question chip
  const v = ['128', '207', '316', '094', '350', '203'][Math.min(5, Math.floor((f * 5) / ask))];
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', display: 'flex', gap: 14, padding: 18, background: '#fff', borderRadius: 32, border: '6px solid #cfd4e2', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        {v.split('').map((d, i) => (
          <div key={i} style={{ width: 170, height: 230, borderRadius: 22, background: NEU, color: C.ink, fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
        ))}
      </div>
      <Chip x={960} y={640} center start={ask} color={VIO} size={64}>digits add to 5?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.15, 0.3, 0.45, 0.62, 0.8].map((t) => cu(scene, 3, t));
  return (
    <>
      <QCard y={200} w={1800} sz={60} m1={cu(scene, 1, 0.55)} m2={cu(scene, 2, 0.25)} />
      <ChoiceRow x={120} y={560} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const wall = 1560;
  return (
    <>
      <NumCard cx={520} y={170} digits="41" start={cu(scene, 0, 0.08)} end={L2} glow={cu(scene, 0, 0.45)} />
      <NumCard cx={1280} y={170} digits="203" start={cu(scene, 0, 0.5)} end={L2} glow={cu(scene, 0, 0.95)} />
      <EqSplit x={520} y={400} center size={72} end={L2} parts={[[T`4 +`, cu(scene, 0, 0.2)], [T`1 =`, cu(scene, 0, 0.32)], [T`5`, cu(scene, 0, 0.42)]]} lastColor={OK} />
      <EqSplit x={1280} y={400} center size={72} end={L2} parts={[[T`2 +`, cu(scene, 0, 0.68)], [T`0 +`, cu(scene, 0, 0.8)], [T`3`, cu(scene, 0, 0.9)]]} />
      {/* L2: the range, up to a wall */}
      <div style={{ position: 'absolute', left: 140, top: 480, width: (wall - 140) * ease(f, cu(scene, 1, 0.15), 18), height: 10, borderRadius: 5, background: MET }} />
      <div style={{ position: 'absolute', left: wall, top: 380, width: 18, height: 200, borderRadius: 9, background: RED, opacity: ease(f, cu(scene, 1, 0.2), 10) }} />
      <Label x={wall + 9} y={600} start={cu(scene, 1, 0.2)} size={56} weight={900} color={RED}>500</Label>
      <Chip x={460} y={700} center start={cu(scene, 1, 0.55)} color={VIO} soft size={52}>1 digit</Chip>
      <Chip x={860} y={700} center start={cu(scene, 1, 0.7)} color={VIO} soft size={52}>2 digits</Chip>
      <Chip x={1260} y={700} center start={cu(scene, 1, 0.85)} color={VIO} soft size={52}>3 digits</Chip>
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

// ---------- solution 1 ----------
const Small: SceneComponent = ({ scene }) => {
  const nums = ['5', '14', '23', '32', '41', '50'];
  const t0 = cu(scene, 1, 0.2);
  return (
    <>
      <Chart grow={(k) => (k === 0 ? cu(scene, 2, 0.2) : INF)} label={(k) => (k === 0 ? cu(scene, 2, 0.35) : INF)} tick={(k) => (k === 0 ? cu(scene, 0, 0.5) : cu(scene, 0, 0.5) + k * 6)} start={cu(scene, 0, 0.3)} />
      <Label x={1380} y={150} start={cu(scene, 0, 0.4)} size={48} color={MET}>hundreds digit →</Label>
      <Chip x={80} y={150} start={cu(scene, 0, 0.3)} color={VIO} soft size={52}>sort by hundreds digit</Chip>
      <Label x={80} y={260} center={false} start={cu(scene, 1, 0.1)} size={52} color={AMB}>no hundreds</Label>
      {nums.map((n, i) => (
        <NumChip key={n} x={80 + (i % 3) * 220} y={360 + Math.floor(i / 3) * 110} start={t0 + i * Math.round(scene.lines[1].frames * 0.11)} n={n} />
      ))}
    </>
  );
};

const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const grow = [INF, cu(scene, 1, 0.75), cu(scene, 2, 0.5), cu(scene, 3, 0.2), cu(scene, 3, 0.55)];
  const minus = [INF, INF, cu(scene, 2, 0.8), cu(scene, 3, 0.3), cu(scene, 3, 0.65)];
  const tileVal = f < L[1] ? '?' : f < L[2] ? '1' : f < L[3] ? '2' : f < cu(scene, 3, 0.45) ? '3' : f < L[4] ? '4' : '5';
  const tileAt = f < L[1] ? 0 : f < L[2] ? L[1] : f < L[3] ? L[2] : f < cu(scene, 3, 0.45) ? L[3] : f < L[4] ? cu(scene, 3, 0.45) : L[4];
  const bracketTxt = f < L[1] ? "share what's left" : f < L[2] ? 'add to 4' : f < L[3] ? 'add to 3' : f < cu(scene, 3, 0.45) ? 'add to 2' : f < L[4] ? 'add to 1' : 'add to 0';
  const bracket = f < L[1] ? cu(scene, 0, 0.5) : tileAt + 6;
  const lst = (arr: string[], s: number, e: number, o = 0) => arr.map((n, i) => (
    <NumChip key={n} x={80 + (i % 3) * 220} y={560 + Math.floor(i / 3) * 115} start={s + o + i * 9} end={e} n={n} />
  ));
  const wallX = BX(5) + 20;
  return (
    <>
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
        <path d="M 232 432 L 232 446 L 524 446 L 524 432" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={378} y={462} start={bracket} size={52} color={GRN}>{bracketTxt}</Label>
      {lst(['104', '113', '122', '131', '140'], cu(scene, 1, 0.3), L[2])}
      {lst(['203', '212', '221', '230'], cu(scene, 2, 0.15), L[3])}
      {lst(['401', '410'], cu(scene, 3, 0.7), L[4])}
      <Chart grow={(k) => (k === 0 ? 0 : grow[k])} label={(k) => (k === 0 ? 0 : grow[k])} tick={() => 0} minus={(k) => minus[k]} />
      <Label x={wallX} y={BASE + 22} start={cu(scene, 4, 0.1)} size={48} color={RED}>500</Label>
      <div style={{ position: 'absolute', left: wallX - 40, top: BASE - UNIT, width: 80, height: UNIT, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: '10px 10px 0 0', opacity: ease(f, cu(scene, 4, 0.1), 10) }} />
      {f >= cu(scene, 4, 0.3) && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, cu(scene, 4, 0.3), 8) }} width={1920} height={860}>
          <path d={`M ${wallX - 22} ${BASE - UNIT + 14} L ${wallX + 22} ${BASE - 14}  M ${wallX + 22} ${BASE - UNIT + 14} L ${wallX - 22} ${BASE - 14}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
      <Chip x={80} y={560} start={cu(scene, 4, 0.1)} color={RED} size={56}>500 ✕ not below 500</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const lab = (k: number) => at(scene, 0, 0.05 + k * 0.06);
  return (
    <>
      <Chart grow={() => 0} label={lab} tick={() => 0} />
      <EqSplit x={80} y={190} size={84} end={L2} parts={[[T`6 +`, cu(scene, 0, 0.25)], [T`5 +`, cu(scene, 0, 0.4)], [T`4 +`, cu(scene, 0, 0.5)], [T`3 +`, cu(scene, 0, 0.62)], [T`2`, cu(scene, 0, 0.72)], [T`= ?`, cu(scene, 0, 0.85)]]} />
      <EqSplit x={80} y={190} size={84} parts={[[T`6 + 5 + 4 + 3 + 2 =`, L2], [T`20`, cu(scene, 1, 0.2)]]} lastColor={OK} />
      <ChoiceRow x={40} y={700} size={44} start={at(scene, 0, 0.8)} greenAt={end} />
      <Confetti x={520} y={500} start={end} seed={3} />
      <Badge x={520} y={500} value="20" start={end} />
      <Chime start={end} />
      {f < 0 && null}
    </>
  );
};

// ---------- solution 2: marbles and jars ----------
const SX = (k: number) => 555 + 135 * k; // 7-slot row
const RY = 440;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  // marbles of 041: tens jar 4, ones jar 1 (hundreds jar empty)
  const mar: { jar: number; j: number; slot: number }[] = [
    ...[0, 1, 2, 3].map((j) => ({ jar: 1, j, slot: j + 1 })),
    { jar: 2, j: 0, slot: 6 },
  ];
  const drop0 = cu(scene, 2, 0.5);
  const dropEnd = lineEnd(scene, 2) - 20;
  const pour = cu(scene, 3, 0.15);
  const spots = [0, 1, 2, 3, 4, 5, 6];
  const ring = (i: number) => <div key={i} style={{ position: 'absolute', left: SX(i) - 36, top: RY - 36, width: 72, height: 72, borderRadius: '50%', border: '5px solid #b9bfd0', boxSizing: 'border-box' }} />;
  const num = (i: number, o = 1) => <div key={i} style={{ position: 'absolute', left: SX(i) - 40, top: RY + 80, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: o }}>{i + 1}</div>;
  // L6: two dividers hop over the 7 spots, then swap
  const a0 = cu(scene, 5, 0.3), b0 = cu(scene, 5, 0.5);
  const hop = (s: number, dur: number, n: number, skip: number) => {
    const p = Math.min(1, Math.max(0, (f - s) / dur));
    const idx = Math.min(n - 1, Math.floor(p * n));
    return skip >= 0 && idx >= skip ? idx + 1 : idx;
  };
  const restA = 1, restB = 5;
  const aDone = f >= a0 + 26, bDone = f >= b0 + 22;
  const swap = ease(f, cu(scene, 5, 0.75), 26);
  const ax = aDone ? lerp(SX(6), SX(restA), ease(f, a0 + 26, 12)) : SX(hop(a0, 26, 7, -1));
  const bx = bDone ? lerp(SX(6), SX(restB), ease(f, b0 + 22, 12)) : SX(hop(b0, 22, 6, restA));
  const axs = lerp(ax, SX(restB), swap);
  const bxs = lerp(bx, SX(restA), swap);
  return (
    <>
      {/* L1-L2 */}
      <Win from={0} to={L[2]}>
        <div style={{ position: 'absolute', left: 810, top: 190, display: 'flex', gap: 12, opacity: 1 - ease(f, L[1] - 6, 6) }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 100, height: 130, borderRadius: 18, border: '6px dashed #b9bfd0', background: '#fff' }} />)}
        </div>
        <Label x={960} y={350} start={cu(scene, 0, 0.55)} size={56} color={VIO}>zeros in front</Label>
        <NumCard cx={620} y={190} digits="041" scale={0.8} ghost={[cu(scene, 1, 0.1)]} start={cu(scene, 1, 0.05)} />
        <Chip x={1320} y={230} start={cu(scene, 1, 0.05)} color={VIO} soft size={56}>41 → 041</Chip>
        <EqSplit x={960} y={480} center size={92} parts={[[T`0 +`, cu(scene, 1, 0.5)], [T`4 +`, cu(scene, 1, 0.62)], [T`1 =`, cu(scene, 1, 0.72)], [T`5`, cu(scene, 1, 0.82)]]} lastColor={GRN} />
      </Win>
      {/* L3: jars + marbles; L4: the marbles pour into a row */}
      {JX.map((x, i) => <Jar key={i} cx={x} start={cu(scene, 2, 0.3)} end={L[3] + 60} />)}
      {['hundreds', 'tens', 'ones'].map((t, i) => (
        <Label key={t} x={JX[i]} y={JT + JH + 20} start={cu(scene, 2, 0.35 + i * 0.05)} end={L[3] + 30} size={52}>{t}</Label>
      ))}
      <Win from={drop0} to={L[4]}>
        {mar.map((m, i) => {
          const home = jarPos(JX[m.jar], m.j);
          const ds = drop0 + (i * (dropEnd - drop0)) / 6;
          const dp = ease(f, ds, 14);
          const pp = ease(f, pour + i * 3, 22);
          const x = lerp(home.x, SX(m.slot), pp);
          const y = f < L[3] ? lerp(-60, home.y, dp) : lerp(home.y, RY, pp);
          return <Marble key={i} x={x} y={y} r={f < L[3] ? 28 : 28 + 12 * pp} o={f < ds ? 0 : 1} />;
        })}
      </Win>
      {[0, 1].map((d) => {
        const s = cu(scene, 3, 0.4);
        const p = ease(f, s + d * 8, 16);
        return f >= s && f < L[4] ? <Divider key={d} x={SX(d === 0 ? 0 : 5)} y={lerp(120, RY, p)} o={p} /> : null;
      })}
      <Label x={SX(0) - 130} y={RY + 100} start={cu(scene, 3, 0.55)} end={L[4]} size={48} color={VIO}>hundreds</Label>
      <Label x={SX(2.5)} y={RY + 100} start={cu(scene, 3, 0.7)} end={L[4]} size={48} color={VIO}>tens</Label>
      <Label x={SX(6) + 90} y={RY + 100} start={cu(scene, 3, 0.85)} end={L[4]} size={48} color={VIO}>ones</Label>
      {/* L5: 7 spots */}
      {f >= L[4] && f < L[5] && (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L[5] - 8, 8) }}>
          {mar.map((m, i) => <Marble key={i} x={SX(m.slot)} y={RY} r={40} />)}
          <Divider x={SX(0)} y={RY} />
          <Divider x={SX(5)} y={RY} />
          {spots.map((i) => num(i, ease(f, cu(scene, 4, 0.6) + i * 4, 8)))}
        </div>
      )}
      <EqSplit x={960} y={620} center size={90} end={L[5]} parts={[[T`5 +`, cu(scene, 4, 0.2)], [T`2 =`, cu(scene, 4, 0.4)], [T`7`, cu(scene, 4, 0.55)]]} lastColor={GRN} />
      {/* L6 */}
      <Win from={L[5]} to={L[6]}>
        {spots.map((i) => (<div key={i}>{ring(i)}{num(i)}</div>))}
        {f >= a0 && <Divider x={axs} y={RY} color={VIO} />}
        {f >= b0 && <Divider x={bxs} y={RY} color={AMB} />}
        <Chip x={SX(1)} y={610} center start={a0} color={VIO} soft size={56}>7 choices</Chip>
        <Chip x={SX(5)} y={610} center start={b0} color={AMB} soft size={56}>6 choices</Chip>
        <Chip x={960} y={722} center start={cu(scene, 5, 0.8)} color={GRN} size={56}>same row → ÷ 2</Chip>
      </Win>
      {/* L7 */}
      <EqSplit x={960} y={330} center size={120} end={L[7]} parts={[[T`\dfrac{7 \times 6}{2} =`, cu(scene, 6, 0.3)], [T`21`, cu(scene, 6, 0.7)]]} lastColor={GRN} />
      {/* L8: all marbles in the hundreds jar */}
      <Jar cx={JX[0]} start={cu(scene, 7, 0.1)} end={L[8]} red />
      {[0, 1, 2, 3, 4].map((j) => {
        const s = cu(scene, 7, 0.15 + j * 0.05);
        const hp = jarPos(JX[0], j);
        return f >= s && f < L[8] ? <Marble key={j} x={hp.x} y={lerp(-60, hp.y, ease(f, s, 12))} r={28} red /> : null;
      })}
      <Label x={JX[0]} y={JT + JH + 20} start={cu(scene, 7, 0.15)} end={L[8]} size={52}>hundreds</Label>
      <Chip x={1200} y={330} center start={cu(scene, 7, 0.45)} end={L[8]} color={RED} size={120}>500</Chip>
      <Label x={1200} y={535} start={cu(scene, 7, 0.75)} end={L[8]} size={56} color={RED}>too big</Label>
      {/* L9 */}
      <EqSplit x={960} y={330} center size={130} end={L[9]} parts={[[T`21 - 1 =`, L[8]], [T`20`, cu(scene, 8, 0.4)]]} lastColor={OK} />
      <Chip x={960} y={560} center start={cu(scene, 8, 0.7)} end={L[9]} color={OK} size={64}>✓ same answer</Chip>
      {/* L10 */}
      <Card x={300} y={230} w={1320} h={480} start={L[9]} color={VIO} />
      <Chip x={960} y={290} center start={L[9] + 8} color={VIO} size={62}>When to use it</Chip>
      <Label x={960} y={440} start={cu(scene, 9, 0.45)} size={64} weight={900}>a bigger total</Label>
      <Label x={960} y={560} start={cu(scene, 9, 0.75)} size={64} weight={900} color={VIO}>long rows to list</Label>
    </>
  );
};

// ---------- traps ----------
const SX8 = (k: number) => 330 + 150 * k;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const fall = ease(f, cu(scene, 4, 0.7), 24);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('Choice D: 21', cu(scene, 0, 0.1), L1)}
      {hdr('Choice B: 19', cu(scene, 1, 0.1), L2)}
      {hdr('Choice A: 15', cu(scene, 2, 0.1), L3)}
      {hdr('Choice E: 28', cu(scene, 3, 0.1), L4)}
      <Label x={960} y={660} start={cu(scene, 4, 0.5)} size={56} color={VIO}>two dividers make three jars</Label>
      {/* D */}
      <EqSplit x={150} y={335} end={L1} size={80} parts={[[T`\dfrac{7 \times 6}{2} = 21`, cu(scene, 0, 0.15)]]} />
      <Chip x={150} y={560} start={cu(scene, 0, 0.45)} end={L1} color={RED} size={80}>500</Chip>
      <Label x={470} y={575} center={false} start={cu(scene, 0, 0.6)} end={L1} size={56} color={RED}>still in the list</Label>
      {/* B */}
      <Chip x={150} y={340} start={cu(scene, 1, 0.1)} end={L2} color={RED} soft size={72}>5 ?</Chip>
      <Label x={150} y={470} center={false} start={cu(scene, 1, 0.3)} end={L2} size={54} color={RED}>the number 5 itself: missed</Label>
      <Label x={150} y={580} center={false} start={cu(scene, 1, 0.65)} end={L2} size={54} color={OK}>One digit is enough!</Label>
      <EqSplit x={150} y={680} end={L2} size={72} parts={[[T`20 - 1 = 19`, cu(scene, 1, 0.45)]]} />
      {/* A */}
      <EqSplit x={150} y={335} end={L3} size={80} parts={[[T`5 + 4 + 3 + 2 = 14`, cu(scene, 2, 0.3)]]} />
      <Label x={150} y={460} center={false} start={cu(scene, 2, 0.25)} end={L3} size={54} color={RED}>three-digit rows only</Label>
      <Chip x={150} y={570} start={cu(scene, 2, 0.6)} end={L3} color={RED} size={60}>+ 500</Chip>
      <EqSplit x={150} y={680} end={L3} size={80} parts={[[T`14 + 1 = 15`, cu(scene, 2, 0.8)]]} />
      {/* E */}
      {f >= L3 && f < L4 && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const dv = k === 1 || k === 4 || k === 6;
        return (
          <div key={k} style={{ opacity: ease(f, L3 + k * 4, 8) }}>
            {dv ? <Divider x={SX8(k)} y={380} color={VIO} /> : <Marble x={SX8(k)} y={380} r={40} />}
          </div>
        );
      })}
      <Chip x={1560} y={600} center start={cu(scene, 3, 0.45)} end={L4} color={VIO} soft size={52}>8 spots</Chip>
      <EqSplit x={960} y={580} center size={80} end={L4} parts={[[T`\dfrac{8 \times 7}{2} = 28`, cu(scene, 3, 0.6)]]} />
      {/* two walls are enough */}
      {JX.map((x, i) => <Jar key={i} cx={x} start={L4} />)}
      {[690, 1230].map((x, i) => (
        <div key={x} style={{ opacity: ease(f, cu(scene, 4, 0.3 + i * 0.1), 8) }}>
          <Divider x={x} y={JT + JH / 2} color={VIO} />
        </div>
      ))}
      {f >= cu(scene, 4, 0.7) && <Divider x={1730} y={JT + JH / 2 + fall * 320} o={1 - fall * 0.6} color={RED} />}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard x={60} y={330} w={1800} sz={72} total="7" lim="600" m1={cu(scene, 0, 0.35)} m2={cu(scene, 0, 0.6)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard x={60} y={300} w={1240} sz={56} total="7" lim="600" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VX = (k: number) => 360 + 150 * k; // 9-slot row
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const slots = [0, 1, 3, 4, 5, 7, 8]; // dividers at 2 and 6
  return (
    <>
      <Win from={0} to={L[1]}>
        {slots.map((k, i) => <Marble key={k} x={VX(k)} y={RY} r={40} o={ease(f, cu(scene, 0, 0.2) + i * 3, 8)} />)}
        {[2, 6].map((k, i) => (f >= cu(scene, 0, 0.45) + i * 8 ? <Divider key={k} x={VX(k)} y={RY} o={ease(f, cu(scene, 0, 0.45) + i * 8, 10)} /> : null))}
        <EqSplit x={960} y={600} center size={92} parts={[[T`7 +`, cu(scene, 0, 0.3)], [T`2 =`, cu(scene, 0, 0.55)], [T`9`, cu(scene, 0, 0.75)]]} lastColor={GRN} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={330} center size={120} parts={[[T`\dfrac{9 \times 8}{2} =`, cu(scene, 1, 0.15)], [T`36`, cu(scene, 1, 0.65)]]} lastColor={GRN} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <div style={{ position: 'absolute', left: 560, top: 250, width: 18, height: 330, borderRadius: 9, background: RED, opacity: ease(f, L[2], 8) }} />
        <Label x={569} y={600} start={L[2]} size={56} weight={900} color={RED}>600</Label>
        {[['601', 0.45], ['610', 0.65], ['700', 0.88]].map(([d, t], i) => (
          <NumCard key={d as string} cx={940 + i * 330} y={300} digits={d as string} scale={0.85} start={cu(scene, 2, t as number)} />
        ))}
      </Win>
      <EqSplit x={960} y={330} center size={120} end={L[4]} parts={[[T`36 - 3 =`, L[3]], [T`?`, cu(scene, 3, 0.6)]]} />
      <EqSplit x={960} y={330} center size={120} parts={[[T`36 - 3 =`, L[4]], [T`33`, cu(scene, 4, 0.5)]]} lastColor={OK} />
      <Confetti x={960} y={630} start={end} seed={9} />
      <Badge x={960} y={630} value="33" start={end} />
      <Label x={960} y={770} start={end} size={56} weight={900} color={OK}>numbers!</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const bounce = (s: number, k: number) => (f < s ? 0 : -Math.abs(Math.sin((f - s) / 7)) * 60 * Math.exp(-(f - s) / 80) - k);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 190, display: 'flex', gap: 12, opacity: ease(f, cu(scene, 0, 0.1), 10) * (1 - ease(f, L2 - 8, 8)) }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 110, height: 140, borderRadius: 18, border: '6px dashed #b9bfd0', background: '#fff' }} />)}
      </div>
      <Label x={1300} y={215} start={cu(scene, 0, 0.1)} end={L2} size={72} weight={900}>3 digits, zeros in front</Label>
      <Chip x={960} y={480} center start={cu(scene, 0, 0.55)} end={L2} color={GRN} size={62}>then share out the digit total</Chip>
      <div style={{ position: 'absolute', left: 1260, top: 250, width: 18, height: 360, borderRadius: 9, background: RED, opacity: ease(f, L2, 8) * (1 - ease(f, L3 + 400, 7)) }} />
      <Label x={1269} y={630} start={L2} end={L3 + 400} size={56} weight={900} color={RED}>600</Label>
      {['601', '610', '700'].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 1330 + i * 190, top: 340 + bounce(L2 + 20 + i * 12, 0), fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, L2, 8) * (1 - ease(f, L3 + 400, 7)) }}>{n}</div>
      ))}
      <Label x={560} y={260} start={cu(scene, 1, 0.3)} end={L3 + 400} size={72} weight={900} color={RED}>Remove the numbers</Label>
      <Label x={560} y={370} start={cu(scene, 1, 0.6)} end={L3 + 400} size={62} weight={800}>that reach the limit</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two number cards and a "< 500" sign. No answer, no choices.
const ThumbCard: React.FC<{ d: string }> = ({ d }) => (
  <div style={{ display: 'flex', gap: 8, padding: 12, background: '#fff', borderRadius: 26, border: '6px solid #cfd4e2', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
    {d.split('').map((c, i) => (
      <div key={i} style={{ width: 78, height: 100, borderRadius: 14, background: NEU, color: C.ink, fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</div>
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', 'List', <span key="u" style={{ color: RED }}>Them All?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <ThumbCard d="41" />
      <ThumbCard d="203" />
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 70, fontWeight: 900 }}>&lt; 500</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
