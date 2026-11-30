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

export const SLUG = '2026-11-29-snack-machine-coins';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const norm = (p: string) => p.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').filter(Boolean);
const normTok = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

/** Scene-relative frame of a spoken phrase in line i (hyphenated words are written with the hyphen: thirty-five). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = norm(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => normTok(ws[k + j][0]) === t)) {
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={20} cy={20} r={19} fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; op?: number }> = ({ x, y, w, h, start, end = INF, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * op }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins (identical coins look identical everywhere) ----------
type K = 'N' | 'D' | 'Q';
const CS: Record<K, { d: number; b: number; fill: string; ring: string }> = {
  N: { d: 104, b: 130, fill: '#e9ecf2', ring: MET },
  D: { d: 88, b: 112, fill: '#f4f1ff', ring: VIO },
  Q: { d: 124, b: 160, fill: '#e6faf2', ring: GRN },
};
const Coin: React.FC<{ k: K; cx: number; cy: number; big?: boolean; start?: number; end?: number; labels?: [string, number][]; ring?: string; op?: number; sc?: number; still?: boolean }> = ({
  k, cx, cy, big = false, start = 0, end = INF, labels, ring, op = 1, sc = 1, still = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = CS[k];
  const d = (big ? c.b : c.d) * sc;
  let lab = k as string;
  if (labels) for (const [t, s] of labels) if (f >= s) lab = t;
  const p = still ? 1 : Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: c.fill, border: `${Math.max(5, 7 * sc)}px solid ${ring ?? c.ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap',
      boxShadow: '0 4px 12px rgba(30,40,80,0.18)', opacity: op * ease(f, start, 5) * (1 - ease(f, end - 6, 6)), transform: `scale(${p})` }}>
      {lab}
    </div>
  );
};

const SL = 136;
const PITCH = 148;
const slotCx = (x: number, i: number) => x + i * PITCH + SL / 2;
const Slots: React.FC<{ x: number; y: number; n: number; start?: number; end?: number; glow?: number; glowAt?: number }> = ({ x, y, n, start = 0, end = INF, glow, glowAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const g = glow === i && f >= glowAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * PITCH, top: y, width: SL, height: SL, boxSizing: 'border-box', borderRadius: 22, border: `${g ? 6 : 4}px ${g ? 'solid' : 'dashed'} ${g ? AMB : '#c3c9d8'}`, background: g ? 'rgba(245,159,10,0.14)' : 'rgba(255,255,255,0.7)', boxShadow: g ? `0 0 ${12 + 8 * Math.sin(f / 6)}px ${AMB}` : 'none' }} />
        );
      })}
    </div>
  );
};

/** A row of slots with one coin kind filling them and one coin that steps from slot to slot (ghosts mark visited slots). */
const Slide: React.FC<{ x: number; y: number; n: number; move: K; base: K; steps: number[]; start: number; end?: number; countAt?: number; countColor?: string }> = ({
  x, y, n, move, base, steps, start, end = INF, countAt = INF, countColor = GRN,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let pos = 0;
  steps.forEach((s, i) => { if (f >= s) pos = i; });
  const cy = y + SL / 2;
  const lastStep = steps[Math.min(pos, steps.length - 1)];
  return (
    <>
      <Slots x={x} y={y} n={n} start={start} end={end} />
      {Array.from({ length: n }, (_, i) => {
        if (i === pos) return null;
        return <Coin key={i} k={base} cx={slotCx(x, i)} cy={cy} start={start + i * 2} end={end} still={i < pos} />;
      })}
      {Array.from({ length: pos }, (_, i) => (
        <Coin key={`g${i}`} k={move} cx={slotCx(x, i)} cy={cy + SL / 2 + 46} sc={0.5} op={0.35} start={start} end={end} still />
      ))}
      <Coin key={`m${pos}`} k={move} cx={slotCx(x, pos)} cy={cy} start={pos === 0 ? start : lastStep} end={end} ring={AMB} still={pos > 0 && f - lastStep > 8} />
      {f >= countAt && (
        <div style={{ position: 'absolute', left: x + n * PITCH + 10, top: cy - 52, background: countColor, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 80, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, countAt))})`, transformOrigin: '0 50%' }}>×{n}</div>
      )}
    </>
  );
};

// ---------- the snack machine ----------
const Machine: React.FC<{ x: number; y: number; scale: number; tag?: string; tagAt?: number; drops?: number[]; end?: number }> = ({ x, y, scale, tag, tagAt = 0, drops = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const bars = ['#f59f0a', '#ef4343', '#3c83f6', '#0cc281', '#7b61ff', '#f59f0a'];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 440, transformOrigin: '0 0', transform: `scale(${scale})`, boxSizing: 'border-box', background: '#fff', border: `8px solid ${VIO}`, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.14)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 284, height: 56, background: VIO, borderRadius: '20px 20px 0 0' }} />
        <div style={{ position: 'absolute', left: 22, top: 76, width: 170, height: 200, boxSizing: 'border-box', background: '#eef1f8', border: '6px solid #cfd4e2', borderRadius: 16 }}>
          {bars.map((c, i) => (
            <div key={i} style={{ position: 'absolute', left: 14 + (i % 2) * 74, top: 14 + Math.floor(i / 2) * 58, width: 58, height: 40, borderRadius: 8, background: c, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
          ))}
        </div>
        <div style={{ position: 'absolute', left: 210, top: 76, width: 56, height: 200, background: '#e3e6ee', borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: 222, top: 100, width: 32, height: 12, borderRadius: 6, background: '#333' }} />
        <div style={{ position: 'absolute', left: 224, top: 140, width: 28, height: 28, borderRadius: '50%', background: '#cfd4e2' }} />
        <div style={{ position: 'absolute', left: 22, top: 380, width: 236, height: 36, borderRadius: 12, background: '#333' }} />
        {tag && f >= tagAt && (
          <div style={{ position: 'absolute', left: 22, top: 290, width: 236, height: 78, boxSizing: 'border-box', borderRadius: 20, background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, tagAt))})`, opacity: ease(f, tagAt, 6) }}>{tag}</div>
        )}
      </div>
      {drops.map((d, i) => {
        const t = f - d;
        if (t < 0 || t > 22) return null;
        const p = ease(f, d, 14);
        const sx = x + 248 * scale;
        const sy = y + 106 * scale;
        return <Coin key={i} k="D" cx={sx} cy={sy - (1 - p) * 230 * scale} sc={scale} still op={1 - ease(f, d + 14, 8)} />;
      })}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Rob pays for a {mk(m1, '35-cent snack')} by putting coins into a machine {mk(m2, 'one at a time')}. He uses only {mk(m3, 'nickels, dimes and quarters')}, and {mk(m4, 'the order he puts them in matters')}. In how many ways can he pay {mk(m5, 'exactly 35 cents')}?
    </div>
  );
};
const CHOICES = ['21', '23', '26', '29', '34'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dropAt = wf(scene, 0, 'one coin');
  const qAt = wf(scene, 0, 'how many');
  return (
    <>
      <Machine x={160} y={150} scale={1.4} tag="35¢" tagAt={4} drops={[dropAt]} />
      <Coin k="N" cx={1060} cy={380} big start={6} />
      <Coin k="D" cx={1330} cy={380} big start={12} />
      <Coin k="Q" cx={1620} cy={380} big start={18} />
      <div style={{ position: 'absolute', left: 1330, top: 600, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, qAt, 12)})`, opacity: ease(f, qAt, 10), background: C.card, border: `5px solid ${VIO}`, borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many different orders?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'twenty-one'), wf(scene, 3, 'twenty-three'), wf(scene, 3, 'twenty-six'), wf(scene, 3, 'twenty-nine'), wf(scene, 3, 'thirty-four')];
  const nAt = wf(scene, 2, 'nickels');
  const dAt = wf(scene, 2, 'dimes');
  const qAt = wf(scene, 2, 'quarters');
  return (
    <>
      <Machine x={60 + 100 * (1 - k)} y={135 + 15 * (1 - k)} scale={0.5 + 0.9 * (1 - k)} />
      <QCard x={260} y={130} w={1600} sz={52} m1={wf(scene, 1, 'thirty-five-cent')} m2={wf(scene, 1, 'one at a')} m3={nAt} m4={wf(scene, 2, 'order')} m5={wf(scene, 3, 'exactly')} />
      <ChoiceRow x={260} y={500} size={64} pulses={pulses} />
      <Coin k="N" cx={420} cy={720} start={nAt} />
      <Coin k="D" cx={640} cy={720} start={dAt} />
      <Coin k="Q" cx={880} cy={720} start={qAt} />
      <Label x={420} y={790} start={nAt} size={48} color={C.muted}>nickels</Label>
      <Label x={640} y={790} start={dAt} size={48} color={C.muted}>dimes</Label>
      <Label x={880} y={790} start={qAt} size={48} color={C.muted}>quarters</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const nAt = wf(scene, 0, 'nickel');
  const dAt = wf(scene, 0, 'dime');
  const qAt = wf(scene, 0, 'quarter');
  const l2 = at(scene, 1);
  const rowA = [wf(scene, 1, 'dime'), wf(scene, 1, 'nickel')];
  const rowB = [wf(scene, 1, 'nickel', 0, 0, 1), wf(scene, 1, 'dime', 0, 0, 1)];
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={385} size={48} />
      <Label x={240} y={500} start={nAt} size={48} color={C.muted}>nickel</Label>
      <Label x={540} y={500} start={dAt} size={48} color={C.muted}>dime</Label>
      <Label x={840} y={500} start={qAt} size={48} color={C.muted}>quarter</Label>
      <Coin k="N" cx={240} cy={640} big start={nAt} labels={[['5¢', wf(scene, 0, 'five')]]} />
      <Coin k="D" cx={540} cy={640} big start={dAt} labels={[['10¢', wf(scene, 0, 'ten')]]} />
      <Coin k="Q" cx={840} cy={640} big start={qAt} labels={[['25¢', wf(scene, 0, 'twenty-five')]]} />
      {/* L2: order matters */}
      <Win from={l2 - 2}>
        <Slots x={1010} y={560} n={2} start={l2} />
        <Coin k="D" cx={slotCx(1010, 0)} cy={628} start={rowA[0]} />
        <Coin k="N" cx={slotCx(1010, 1)} cy={628} start={rowA[1]} />
        <div style={{ position: 'absolute', left: 1350, top: 590, fontSize: 96, fontWeight: 900, opacity: ease(useCurrentFrame(), wf(scene, 1, 'different'), 8) }}>≠</div>
        <Slots x={1480} y={560} n={2} start={l2} />
        <Coin k="N" cx={slotCx(1480, 0)} cy={628} start={rowB[0]} />
        <Coin k="D" cx={slotCx(1480, 1)} cy={628} start={rowB[1]} />
        <Label x={1540} y={730} start={wf(scene, 1, 'different')} size={56} color={VIO}>different ways</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: quarter or no quarter ----------
const Split: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const nine = wf(scene, 0, 'one');
  const cx = [480, 960, 1440];
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={140} start={wf(scene, 0, 'count in nickels')} size={72} weight={900} color={VIO}>count in nickels</Label>
        <Coin k="N" cx={cx[0]} cy={400} big start={0} labels={[['5¢', 0], ['1', nine]]} />
        <Coin k="D" cx={cx[1]} cy={400} big start={0} labels={[['10¢', 0], ['2', wf(scene, 0, 'two')]]} />
        <Coin k="Q" cx={cx[2]} cy={400} big start={0} labels={[['25¢', 0], ['5', wf(scene, 0, 'five')]]} />
        <Label x={cx[0]} y={510} start={0} size={48} color={C.muted}>nickel</Label>
        <Label x={cx[1]} y={510} start={0} size={48} color={C.muted}>dime</Label>
        <Label x={cx[2]} y={510} start={0} size={48} color={C.muted}>quarter</Label>
      </Win>
      <Chip x={960} y={135} center start={wf(scene, 1, 'seven')} color={VIO} size={72}>need 7</Chip>
      <Coin k="Q" cx={470} cy={350} start={wf(scene, 1, 'two quarters')} />
      <Label x={590} y={318} start={wf(scene, 1, 'two quarters', 1, 4)} size={72} weight={900}>+</Label>
      <Coin k="Q" cx={710} cy={350} start={wf(scene, 1, 'make')} />
      <EqSplit x={820} y={300} size={84} parts={[[T`= 10`, wf(scene, 1, 'ten')], [T`> 7`, wf(scene, 1, 'too')]]} />
      <Cross x={1280} y={350} start={wf(scene, 1, 'much')} />
      <Card x={140} y={550} w={760} h={260} start={wf(scene, 1, 'none')} color={VIO} />
      <Label x={520} y={650} start={wf(scene, 1, 'none')} size={64} weight={900}>no quarter</Label>
      <Card x={1020} y={550} w={760} h={260} start={wf(scene, 1, 'one')} color={GRN} />
      <Coin k="Q" cx={1190} cy={680} big start={wf(scene, 1, 'quarter')} />
      <Label x={1330} y={650} start={wf(scene, 1, 'quarter')} center={false} size={64} weight={900}>1 quarter</Label>
      <Chip x={520} y={440} center start={wf(scene, 1, 'two cases')} color={VIO} soft size={48}>Case 1</Chip>
      <Chip x={1400} y={440} center start={wf(scene, 1, 'two cases')} color={GRN} soft size={48}>Case 2</Chip>
    </>
  );
};

// ---------- tally ----------
const TX = 1250;
const NoQ: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hdr = (
    <>
      <EqSplit x={100} y={130} size={72} parts={[[W('Case 1: no quarter'), wf(scene, 0, 'case')]]} />
      <Label x={TX} y={130} start={wf(scene, 0, 'dimes', 0, 0, 0)} center={false} size={56} color={VIO} weight={900}>by dimes</Label>
    </>
  );
  const nAt = Array.from({ length: 7 }, (_, i) => wf(scene, 0, 'seven') + i * 3);
  const s2 = wf(scene, 1, 'can');
  const e2 = wf(scene, 1, 'ways');
  const st2 = Array.from({ length: 6 }, (_, i) => s2 + Math.round(((e2 - 8 - s2) / 5) * i));
  const s5 = wf(scene, 4, 'can');
  const e5 = wf(scene, 4, 'ways');
  const st5 = Array.from({ length: 4 }, (_, i) => s5 + Math.round(((e5 - 14 - s5) / 3) * i));
  const f = useCurrentFrame();
  // L3: two dimes pick two of five spots
  const pick = wf(scene, 2, 'spots');
  const fill = wf(scene, 2, 'choose') + 20;
  const mv = (a: number, b: number, t: number, d = 14) => a + (b - a) * ease(f, t, d);
  const swap = wf(scene, 3, 'alike');
  return (
    <>
      {hdr}
      {/* tally rows */}
      <EqSplit x={TX} y={230} size={64} parts={[[W('0 dimes:'), wf(scene, 0, 'zero')], [T`1`, wf(scene, 0, 'one', 0, 0, 1)]]} />
      <EqSplit x={TX} y={330} size={64} parts={[[W('1 dime:'), wf(scene, 1, 'six', 0, -6, 2)], [T`6`, wf(scene, 1, 'six', 0, 0, 2)]]} />
      <EqSplit x={TX} y={430} size={64} parts={[[W('2 dimes:'), wf(scene, 3, 'is')], [T`10`, wf(scene, 3, 'ten')]]} />
      <EqSplit x={TX} y={530} size={64} parts={[[W('3 dimes:'), wf(scene, 4, 'four', 0, -6, 2)], [T`4`, wf(scene, 4, 'four', 0, 0, 2)]]} />
      {/* L1: seven slots, all nickels */}
      <Win from={0} to={L(1)}>
        <Slots x={100} y={320} n={7} start={wf(scene, 0, 'zero')} />
        {nAt.map((s, i) => <Coin key={i} k="N" cx={slotCx(100, i)} cy={388} start={s} />)}
      </Win>
      {/* L2: one dime among five nickels */}
      <Win from={L(1)} to={L(2)}>
        <Slide x={100} y={320} n={6} move="D" base="N" steps={st2} start={wf(scene, 1, 'five')} countAt={wf(scene, 1, 'six', 0, 0, 2)} />
      </Win>
      {/* L3: two dimes, three nickels, five slots */}
      <Win from={L(2)} to={L(3)}>
        <Slots x={100} y={380} n={5} start={wf(scene, 2, 'five')} />
        <Coin k="D" cx={mv(300, slotCx(100, 1), pick)} cy={mv(300, 448, pick)} start={L(2)} />
        <Coin k="D" cx={mv(420, slotCx(100, 3), pick)} cy={mv(300, 448, pick)} start={L(2) + 4} />
        {[0, 1, 2].map((i) => (
          <Coin key={i} k="N" cx={940 + i * 115} cy={448} start={wf(scene, 2, 'three', 0, i * 2)} end={fill + i * 4} />
        ))}
        {[0, 1, 2].map((i) => (
          <Coin key={`s${i}`} k="N" cx={slotCx(100, [0, 2, 4][i])} cy={448} start={fill + i * 4} />
        ))}
        <Label x={470} y={570} start={wf(scene, 2, 'choose')} size={56} color={VIO}>pick 2 of the 5 spots</Label>
      </Win>
      {/* L4: 5 x 4 = 20, 20 / 2 = 10 */}
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={100} y={290} size={84} parts={[[T`5`, wf(scene, 3, 'five')], [T`\times 4`, wf(scene, 3, 'four')], [T`= 20`, wf(scene, 3, 'twenty')]]} />
        <EqSplit x={100} y={410} size={84} parts={[[T`20 \div 2`, wf(scene, 3, 'over')], [T`= 10`, wf(scene, 3, 'ten')]]} lastColor={OK} />
        <Slots x={100} y={560} n={2} start={wf(scene, 3, 'dimes') - 6} />
        <Coin k="D" cx={mv(slotCx(100, 0), slotCx(100, 1), swap, 16)} cy={628} start={wf(scene, 3, 'dimes') - 6} />
        <Coin k="D" cx={mv(slotCx(100, 1), slotCx(100, 0), swap, 16)} cy={628} start={wf(scene, 3, 'dimes') - 6} />
        <Label x={600} y={595} center={false} start={swap + 16} size={56} color={VIO}>same order</Label>
      </Win>
      {/* L5: one nickel among three dimes */}
      <Win from={L(4)} to={L(5)}>
        <Slide x={100} y={320} n={4} move="N" base="D" steps={st5} start={wf(scene, 4, 'make')} countAt={wf(scene, 4, 'four', 0, 0, 2)} />
      </Win>
      {/* L6: four dimes is too much; the sum */}
      <Win from={L(5)}>
        {[0, 1, 2, 3].map((i) => <Coin key={i} k="D" cx={160 + i * 120} cy={340} start={wf(scene, 5, 'four') + i * 3} />)}
        <EqSplit x={680} y={300} size={80} parts={[[T`= 40`, wf(scene, 5, 'forty')], [W('¢'), wf(scene, 5, 'forty')]]} />
        <Cross x={1020} y={340} start={wf(scene, 5, 'too')} />
        <EqSplit x={100} y={520} size={84} parts={[[T`1`, wf(scene, 5, 'one')], [T`+ 6`, wf(scene, 5, 'six')], [T`+ 10`, wf(scene, 5, 'ten')], [T`+ 4`, wf(scene, 5, 'four', 0, 0, 1)], [T`= 21`, wf(scene, 5, 'twenty-one')]]} />
      </Win>
    </>
  );
};

// ---------- case 2: one quarter ----------
const WithQ: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const s2 = wf(scene, 1, 'can');
  const st2 = [s2, s2 + 25, s2 + 50];
  return (
    <>
      <EqSplit x={100} y={130} size={72} parts={[[W('Case 2:'), wf(scene, 0, 'two')], [W('1 quarter'), wf(scene, 0, 'one')]]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Slots x={100} y={360} n={1} start={wf(scene, 0, 'quarter')} />
        <Coin k="Q" cx={slotCx(100, 0)} cy={428} start={wf(scene, 0, 'quarter')} />
        <Label x={420} y={240} center={false} start={wf(scene, 0, 'ten')} size={64} weight={900} color={VIO}>10¢ left</Label>
        <Slots x={420} y={340} n={2} start={wf(scene, 0, 'two', 0, 0, 1)} />
        <Coin k="N" cx={slotCx(420, 0)} cy={408} start={wf(scene, 0, 'two', 0, 0, 1)} />
        <Coin k="N" cx={slotCx(420, 1)} cy={408} start={wf(scene, 0, 'nickels')} />
        <Label x={420} y={500} center={false} start={wf(scene, 0, 'or')} size={64} weight={900}>or</Label>
        <Slots x={420} y={590} n={1} start={wf(scene, 0, 'one', 0, 0, 1)} />
        <Coin k="D" cx={slotCx(420, 0)} cy={658} start={wf(scene, 0, 'dime')} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <Slide x={100} y={360} n={3} move="Q" base="N" steps={st2} start={wf(scene, 1, 'two')} countAt={wf(scene, 1, 'three', 0, 0, 2)} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <Slide x={100} y={360} n={2} move="Q" base="D" steps={[wf(scene, 2, 'first'), wf(scene, 2, 'second')]} start={wf(scene, 2, 'dime')} countAt={wf(scene, 2, 'two')} />
      </Win>
      {/* L4-L5 */}
      <EqSplit x={960} y={290} center size={100} parts={[[T`3`, wf(scene, 3, 'three')], [T`+ 2`, wf(scene, 3, 'two')], [T`= 5`, wf(scene, 3, 'five')]]} end={INF} />
      <EqSplit x={960} y={450} center size={100} parts={[[T`21`, wf(scene, 3, 'twenty-one')], [T`+ 5`, wf(scene, 3, 'five', 0, 0, 1)], [T`= ?`, wf(scene, 3, 'is')]]} end={L(4)} />
      <EqSplit x={960} y={450} center size={110} parts={[[T`21 + 5 =`, L(4)], [T`\;26`, wf(scene, 4, 'twenty-six')]]} lastColor={OK} />
      <ChoiceRow x={190} y={680} size={60} start={L(3)} greenAt={end} />
      <Confetti x={1600} y={470} start={end} seed={5} />
      <Badge x={1600} y={470} value="26" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the last coin ----------
const RY = (k: number) => 200 + k * 70;
const CX = 140;
const FX = 340;
const WX = 810;
const TGX = 970;
const ArrowRows: React.FC<{ from: number; to: number; start: number; end?: number; off: number; color?: string }> = ({ from, to, start, end = INF, off, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ys = RY(from) + 30;
  const yt = RY(to) + 30;
  const x0 = 1300;
  const xm = 1340 + off;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={p}>
      <g stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${x0} ${ys} L ${xm} ${ys} L ${xm} ${yt} L ${x0 + 16} ${yt}`} />
        <path d={`M ${x0 + 30} ${yt - 14} L ${x0 + 8} ${yt} L ${x0 + 30} ${yt + 14}`} />
      </g>
    </svg>
  );
};
const Band: React.FC<{ row: number; start: number; end?: number }> = ({ row, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 100, top: RY(row) - 4, width: 1180, height: 66, borderRadius: 20, background: 'rgba(245,159,10,0.24)', opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }} />;
};
const RowLabel: React.FC<{ row: number; text: string; start: number }> = ({ row, text, start }) => (
  <Label x={CX} y={RY(row)} center={false} start={start} size={56} weight={900}>{text}</Label>
);
const TableHead: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Label x={CX} y={125} center={false} start={start} size={48} color={C.muted}>cents</Label>
    <Label x={WX} y={125} center={false} start={start} size={48} color={C.muted}>ways</Label>
  </>
);
const Ways: React.FC<{ row: number; tex: string; start: number; color?: string; size?: number; end?: number }> = ({ row, tex, start, color, size = 60, end = INF }) => (
  <EqSplit x={WX} y={RY(row) - 2} size={size} parts={[[tex, start]]} lastColor={color} end={end} />
);

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const end9 = lineEnd(scene, 8);
  const lastAt = wf(scene, 0, 'last');
  // L4..L8 frames
  const w3 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 3, p, sk, off, nth);
  const w4 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 4, p, sk, off, nth);
  const w5 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 5, p, sk, off, nth);
  const w6 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 6, p, sk, off, nth);
  const w7 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 7, p, sk, off, nth);
  const F = (row: number, parts: Part[]) => <EqSplit x={FX} y={RY(row) - 2} size={60} parts={parts} />;
  const brY = [270, 430, 590];
  const brAt = [wf(scene, 1, 'nickel'), wf(scene, 1, 'dime'), wf(scene, 1, 'quarter')];
  const brLab = [['30', wf(scene, 1, 'thirty')], ['25', wf(scene, 1, 'twenty-five')], ['10', wf(scene, 1, 'ten')]] as const;
  const kinds: K[] = ['N', 'D', 'Q'];
  return (
    <>
      {/* L1-L2: the last slot */}
      <Win from={0} to={L(2)}>
        <Slots x={100} y={360} n={4} start={0} glow={3} glowAt={lastAt} />
        <Label x={slotCx(100, 3)} y={380} start={lastAt} size={100} weight={900} color={AMB}>?</Label>
        <Label x={slotCx(100, 3)} y={510} start={lastAt} size={52} color={AMB}>last coin</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {brY.map((y, i) => {
            const p = ease(f, brAt[i], 12);
            return <path key={i} d={`M ${slotCx(100, 3) + 70} 428 L ${slotCx(100, 3) + 70 + (940 - slotCx(100, 3) - 70) * p} ${428 + (y - 428) * p}`} stroke={MET} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p} />;
          })}
        </svg>
        {brY.map((y, i) => (
          <div key={i}>
            <Coin k={kinds[i]} cx={1000} cy={y} start={brAt[i]} />
            <Label x={1090} y={y - 32} center={false} start={brLab[i][1] - 20} size={56} weight={800}>before it: <span style={{ color: VIO, fontWeight: 900 }}>{brLab[i][0]}¢</span></Label>
          </div>
        ))}
      </Win>
      {/* L3: the sum rule */}
      <EqSplit x={960} y={380} center size={76} end={L(3)} parts={[
        [W('ways(35¢) ='), wf(scene, 2, 'thirty-five')],
        [W('ways(30¢)'), wf(scene, 2, 'thirty')],
        [W('+ ways(25¢)'), wf(scene, 2, 'twenty-five')],
        [W('+ ways(10¢)'), wf(scene, 2, 'ten')],
      ]} />
      {/* L4-L9: the table */}
      <Win from={L(3)} to={L(9)}>
        <TableHead start={w3('table')} />
        <RowLabel row={0} text="0¢" start={w3('zero')} />
        <Ways row={0} tex={T`1`} start={w3('one')} />
        <RowLabel row={1} text="5¢" start={w3('five', 0, 0, 1)} />
        <Ways row={1} tex={T`1`} start={w3('one', 0, 0, 1)} />
        {/* 10 */}
        <RowLabel row={2} text="10¢" start={w4('ten')} />
        {F(2, [[T`1`, w4('five')], [T`+ 1`, w4('zero')]])}
        <Ways row={2} tex={T`= 2`} start={w4('two')} />
        <Band row={1} start={w4('five')} end={w4('two', 0, 24)} />
        <Band row={0} start={w4('zero')} end={w4('two', 0, 24)} />
        <Win from={w4('ten')} to={L(5)}>
          <Label x={1300} y={RY(2) - 4} center={false} size={56} color={C.muted} weight={700} start={w4('ten')}>Q doesn't fit yet</Label>
          <Label x={1300} y={RY(3) - 4} center={false} size={56} color={C.muted} weight={700} start={w4('ten')}>Q doesn't fit yet</Label>
        </Win>
        {/* 15 */}
        <RowLabel row={3} text="15¢" start={w4('fifteen')} />
        {F(3, [[T`2`, w4('two', 0, 0, 1)], [T`+ 1`, w4('one')]])}
        <Ways row={3} tex={T`= 3`} start={w4('three')} />
        <Band row={2} start={w4('two', 0, 0, 1)} end={L(5)} />
        <Band row={1} start={w4('one')} end={L(5)} />
        {/* 20 */}
        <RowLabel row={4} text="20¢" start={w5('twenty')} />
        {F(4, [[T`3`, w5('three')], [T`+ 2`, w5('two')]])}
        <Ways row={4} tex={T`= 5`} start={w5('five')} />
        <Band row={3} start={w5('three')} end={w5('five', 0, 20)} />
        <Band row={2} start={w5('two')} end={w5('five', 0, 20)} />
        {/* 25 */}
        <RowLabel row={5} text="25¢" start={w5('twenty-five')} />
        {F(5, [[T`5`, w5('five', 0, 0, 1)], [T`+ 3`, w5('three', 0, 0, 1)], [T`+ 1`, w5('one')]])}
        <Chip x={TGX} y={RY(5) - 6} start={w5('lone')} color={AMB} soft size={48}>lone Q</Chip>
        <Ways row={5} tex={T`= 9`} start={w5('nine')} />
        <Band row={4} start={w5('five', 0, 0, 1)} end={w5('nine', 0, 20)} />
        <Band row={3} start={w5('three', 0, 0, 1)} end={w5('nine', 0, 20)} />
        <Band row={0} start={w5('one')} end={w5('nine', 0, 20)} />
        {/* 30 */}
        <RowLabel row={6} text="30¢" start={w6('thirty')} />
        {F(6, [[T`9`, w6('nine')], [T`+ 5`, w6('five')], [T`+ 1`, w6('one')]])}
        <Chip x={TGX} y={RY(6) - 6} start={w6('after')} color={AMB} soft size={48}>Q after N</Chip>
        <Ways row={6} tex={T`= 15`} start={w6('fifteen')} />
        <Band row={5} start={w6('nine')} end={w6('fifteen', 0, 20)} />
        <Band row={4} start={w6('five')} end={w6('fifteen', 0, 20)} />
        <Band row={1} start={w6('one')} end={w6('fifteen', 0, 20)} />
        {/* 35 */}
        <RowLabel row={7} text="35¢" start={w7('thirty-five')} />
        {F(7, [[T`15`, w7('fifteen')], [T`+ 9`, w7('nine')], [T`+ 2`, w7('two')]])}
        <Ways row={7} tex={T`=\;26`} start={wf(scene, 8, 'twenty-six')} color={OK} />
        <Band row={6} start={w7('fifteen')} end={L(9)} />
        <Band row={5} start={w7('nine')} end={L(9)} />
        <Band row={2} start={w7('two')} end={L(9)} />
        <ArrowRows from={6} to={7} start={w7('fifteen')} off={0} />
        <ArrowRows from={5} to={7} start={w7('nine')} off={30} />
        <ArrowRows from={2} to={7} start={w7('two')} off={60} />
        <Confetti x={1640} y={400} start={end9} seed={7} />
        <Badge x={1640} y={400} value="26" start={end9} />
      </Win>
      <Chime start={end9} />
      {/* L10 */}
      <Chip x={960} y={250} center start={wf(scene, 9, 'when')} color={VIO} size={96}>When?</Chip>
      <Chip x={960} y={440} center start={wf(scene, 9, 'bigger')} color={GRN} soft size={64}>bigger amounts</Chip>
      <Chip x={960} y={580} center start={wf(scene, 9, 'messy')} color={AMB} soft size={64}>messy cases</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={175} start={s} end={e} color={RED} size={64}>{val}</Chip>;
  const colX = [150, 650, 1150];
  const labTime = wf(scene, 4, 'swap');
  const merged = wf(scene, 4, 'very', 0, 0, 1);
  const ringOf = (v: number) => (f >= labTime + 8 ? undefined : v === 1 ? BLU : v === 2 ? AMB : undefined);
  const labelOf = (v: number): [string, number][] | undefined => (v === 0 ? undefined : f >= labTime + 8 ? [['N', 0]] : [[v === 1 ? 'N₁' : 'N₂', 0]]);
  // pairs: col c holds rows c*2 (kept) and c*2+1 (fades at merge)
  const orders: { order: number[]; col: number; second: boolean; start: number }[] = [
    { order: [0, 1, 2], col: 0, second: false, start: 0 },
    { order: [0, 2, 1], col: 0, second: true, start: 1 },
    { order: [1, 0, 2], col: 1, second: false, start: 2 },
    { order: [2, 0, 1], col: 1, second: true, start: 3 },
    { order: [1, 2, 0], col: 2, second: false, start: 4 },
    { order: [2, 1, 0], col: 2, second: true, start: 5 },
  ];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('21', wf(scene, 0, 'twenty-one'), L(1))}
      {hdr('23', wf(scene, 1, 'twenty-three'), L(2))}
      {hdr('29', wf(scene, 2, 'twenty-nine'), L(5))}
      {hdr('34', wf(scene, 5, 'thirty-four'), INF)}
      {/* 21 */}
      <Win from={0} to={L(1)}>
        <Card x={150} y={330} w={760} h={250} start={wf(scene, 0, 'no-quarter')} color={VIO} />
        <Label x={530} y={420} start={wf(scene, 0, 'no-quarter')} size={64} weight={900}>no quarter</Label>
        <Card x={980} y={330} w={760} h={250} start={wf(scene, 0, 'leaves')} color={MET} op={0.55} />
        <Label x={1360} y={420} start={wf(scene, 0, 'leaves')} size={64} weight={900} color={MET}>with a quarter</Label>
        <Strike x={1010} y={455} w={700} start={wf(scene, 0, 'out')} />
        <Label x={960} y={640} start={wf(scene, 0, 'every')} size={56} color={RED}>left out</Label>
      </Win>
      {/* 23 */}
      <Win from={L(1)} to={L(2)}>
        <Slots x={150} y={290} n={2} start={wf(scene, 1, 'quarter')} />
        <Coin k="Q" cx={slotCx(150, 0)} cy={358} start={wf(scene, 1, 'quarter')} />
        <Coin k="D" cx={slotCx(150, 1)} cy={358} start={wf(scene, 1, 'dime')} />
        <Label x={500} y={325} center={false} start={wf(scene, 1, 'dime')} size={56} color={OK} weight={900}>counted</Label>
        <Tick x={780} y={358} start={wf(scene, 1, 'dime')} />
        <Slots x={150} y={450} n={3} start={wf(scene, 1, 'forgets')} />
        <Coin k="Q" cx={slotCx(150, 0)} cy={518} start={wf(scene, 1, 'forgets')} />
        <Coin k="N" cx={slotCx(150, 1)} cy={518} start={wf(scene, 1, 'nickels')} />
        <Coin k="N" cx={slotCx(150, 2)} cy={518} start={wf(scene, 1, 'nickels')} />
        <Label x={650} y={485} center={false} start={wf(scene, 1, 'forgets')} size={56} color={RED} weight={900}>forgotten</Label>
        <Cross x={1010} y={518} start={wf(scene, 1, 'forgets')} />
        <EqSplit x={150} y={650} size={84} parts={[[T`21`, wf(scene, 1, 'twenty-one')], [T`+ 2`, wf(scene, 1, 'two', 0, 0, 1)], [T`= 23`, wf(scene, 1, 'two', 0, 0, 1) + 8]]} />
      </Win>
      {/* 29 */}
      <Win from={L(2)} to={L(3)}>
        <Coin k="N" cx={420} cy={480} big start={wf(scene, 2, 'two')} ring={BLU} labels={[['N₁', 0]]} />
        <Coin k="N" cx={720} cy={480} big start={wf(scene, 2, 'nickels')} ring={AMB} labels={[['N₂', 0]]} />
        <Label x={1000} y={450} center={false} start={wf(scene, 2, 'different')} size={60} color={RED} weight={900}>counted as different</Label>
      </Win>
      {/* 29: the six orders, then the swap */}
      <Win from={L(3)} to={L(5)}>
        {orders.map((o, idx) => {
          const row = o.second ? 1 : 0;
          const y0 = 370 + row * 150;
          const yy = y0 + (o.second ? -150 * ease(f, merged, 14) : 0);
          const op = o.second ? 1 - ease(f, merged + 6, 10) : 1;
          const t0 = wf(scene, 3, 'three') + 6 + o.start * 8;
          return (
            <div key={idx} style={{ opacity: op }}>
              {o.order.map((v, j) => (
                <Coin key={j} k={v === 0 ? 'Q' : 'N'} cx={colX[o.col] + 70 + j * 120} cy={yy} start={t0} ring={ringOf(v)} labels={labelOf(v)} />
              ))}
            </div>
          );
        })}
        <EqSplit x={150} y={640} size={80} end={L(4)} parts={[[T`3 \times 2 \times 1`, wf(scene, 3, 'three')], [T`= 6`, wf(scene, 3, 'six')]]} />
        <EqSplit x={800} y={640} size={80} end={L(4)} parts={[[T`21`, wf(scene, 3, 'twenty-one')], [T`+ 6`, wf(scene, 3, 'six', 0, 0, 1)], [T`+ 2`, wf(scene, 3, 'two', 0, 0, 2)], [T`= 29`, wf(scene, 3, 'two', 0, 0, 2) + 8]]} />
        <Chip x={150} y={640} start={wf(scene, 4, 'only')} color={OK} soft size={64}>only 3 ways</Chip>
      </Win>
      {/* 34 */}
      <Win from={L(5)}>
        <Strike x={140} y={212} w={150} start={wf(scene, 5, 'too')} />
        <Label x={150} y={330} center={false} start={wf(scene, 5, 'every')} size={60} weight={900}>every way has a quarter, or none</Label>
        <Chip x={150} y={440} start={wf(scene, 5, 'and')} color={VIO} soft size={56}>no quarter + with a quarter</Chip>
        <EqSplit x={150} y={580} size={96} parts={[[T`21 + 5`, wf(scene, 5, 'two', 0, 0, 0)], [T`=\;26`, wf(scene, 5, 'twenty-six')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Machine x={90} y={290} scale={1.2} tag="40¢" tagAt={wf(scene, 0, 'forty')} />
      <Coin k="N" cx={820} cy={400} big start={wf(scene, 0, 'coins')} labels={[['5¢', 0]]} />
      <Coin k="D" cx={1060} cy={400} big start={wf(scene, 0, 'coins', 0, 6)} labels={[['10¢', 0]]} />
      <Coin k="Q" cx={1330} cy={400} big start={wf(scene, 0, 'coins', 0, 12)} labels={[['25¢', 0]]} />
      <Slots x={720} y={560} n={3} start={wf(scene, 0, 'order')} />
      <div style={{ position: 'absolute', left: 1180, top: 585, fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, wf(scene, 0, 'matters'), 8), whiteSpace: 'nowrap' }}>→ order matters</div>
      <Chip x={1230} y={170} center start={wf(scene, 1, 'how')} color={GRN} size={64}>How many ways?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Machine x={90} y={290} scale={1.0} tag="40¢" tagAt={0} />
    <Coin k="N" cx={560} cy={440} start={0} />
    <Coin k="D" cx={700} cy={440} start={0} />
    <Coin k="Q" cx={860} cy={440} start={0} />
    <Label x={430} y={540} center={false} start={0} size={56} weight={900}>order matters</Label>
    <Chip x={430} y={650} start={0} color={GRN} soft size={56}>How many ways?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 3);
  const rows = [['0', '1'], ['5', '1'], ['10', '2'], ['15', '3'], ['20', '5'], ['25', '9'], ['30', '15'], ['35', '26']];
  const st = (i: number) => 4 + i * 3;
  return (
    <>
      <TableHead start={0} />
      {rows.map((r, i) => (
        <div key={i}>
          <RowLabel row={i} text={`${r[0]}¢`} start={st(i)} />
          <Ways row={i} tex={T`${r[1]}`} start={st(i)} />
        </div>
      ))}
      <RowLabel row={8} text="40¢" start={wf(scene, 0, 'step')} />
      <Ways row={8} tex={T`?`} start={wf(scene, 0, 'step')} end={L(3)} />
      <Band row={7} start={wf(scene, 1, 'thirty-five')} end={L(2) + 400} />
      <Band row={6} start={wf(scene, 1, 'thirty')} end={L(2) + 400} />
      <Band row={3} start={wf(scene, 1, 'fifteen')} end={L(2) + 400} />
      <ArrowRows from={7} to={8} start={wf(scene, 1, 'thirty-five')} off={0} />
      <ArrowRows from={6} to={8} start={wf(scene, 1, 'thirty')} off={30} />
      <ArrowRows from={3} to={8} start={wf(scene, 1, 'fifteen')} off={60} />
      <EqSplit x={FX} y={RY(8) - 2} size={60} parts={[[T`26`, wf(scene, 2, 'twenty-six')], [T`+ 15`, wf(scene, 2, 'fifteen')], [T`+ 3`, wf(scene, 2, 'three')]]} />
      <Ways row={8} tex={T`=\;44`} start={wf(scene, 3, 'forty-four')} color={OK} />
      <Confetti x={1640} y={420} start={end} seed={11} />
      <Badge x={1640} y={420} value="44" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const s2 = wf(scene, 1, 'small');
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'split')} size={72} weight={900} color={VIO}>Split by the big coin</Label>
      <Card x={1040} y={290} w={680} h={200} start={wf(scene, 0, 'quarter')} color={GRN} />
      <Coin k="Q" cx={1160} cy={390} big start={wf(scene, 0, 'quarter')} />
      <Label x={1290} y={360} center={false} start={wf(scene, 0, 'quarter')} size={60} weight={900}>1 quarter</Label>
      <Card x={200} y={290} w={680} h={200} start={wf(scene, 0, 'no')} color={VIO} />
      <Label x={540} y={360} start={wf(scene, 0, 'no')} size={60} weight={900}>no quarter</Label>
      <Win from={L2} to={L3}>
        <Slide x={310} y={560} n={3} move="N" base="D" steps={[s2, s2 + 25, s2 + 50]} start={wf(scene, 1, 'count')} />
        <Slide x={1150} y={560} n={3} move="Q" base="N" steps={[s2, s2 + 25, s2 + 50]} start={wf(scene, 1, 'count')} />
        <Label x={960} y={580} start={wf(scene, 1, 'add')} size={100} weight={900}>+</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text={(<span style={{ display: 'block', maxWidth: 1400, margin: '0 auto' }}>Grab some pocket change and race a friend to list every order. Enjoy the snack!</span>) as unknown as string} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-noq': NoQ,
  'sol1-q': WithQ,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the machine slot with the three coins queued in front of it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nickel,', 'Dime,', <span key="u" style={{ color: RED }}>Quarter?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Machine x={20} y={60} scale={1.1} tag="35¢" tagAt={-30} />
      <Coin k="Q" cx={540} cy={130} big still start={-20} />
      <Coin k="D" cx={540} cy={310} big still start={-20} />
      <Coin k="N" cx={540} cy={490} big still start={-20} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={600}>
        <path d="M 450 175 L 340 175" stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M 362 157 L 340 175 L 362 193" stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
