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

export const SLUG = '2026-12-24-mo-pays-the-machine';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const norm = (p: string) => p.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(' ').filter(Boolean);
const normTok = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

/** Scene-relative frame of a spoken phrase in line i (hyphenated words are one token, written with the hyphen: thirty-five). */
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
          {typeof t === 'string' ? <Tex tex={(/^(\+|\\times)/.test(t) || (i > 0 && t.startsWith('='))) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
  D: { d: 88, b: 122, fill: '#f4f1ff', ring: VIO },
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
        <Coin key={`g${i}`} k={move} cx={slotCx(x, i)} cy={cy + SL / 2 + 46} sc={0.5} op={0.6} labels={[['', 0]]} start={start} end={end} still />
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
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: Math.max(48, sz), fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A vending machine takes nickels, dimes and quarters, {mk(m1, 'one coin at a time')}. In how many {mk(m2, 'different orders')} can Mo put in {mk(m3, 'exactly 40 cents')}?
    </div>
  );
};
const CHOICES = ['7', '34', '41', '44', '55'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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
  const qAt = wf(scene, 0, 'how many');
  return (
    <>
      <Machine x={160} y={150} scale={1.4} tag="40¢" tagAt={4} drops={[wf(scene, 0, 'feed')]} />
      <Coin k="N" cx={1060} cy={380} big start={wf(scene, 0, 'nickels')} />
      <Coin k="D" cx={1330} cy={380} big start={wf(scene, 0, 'dimes')} />
      <Coin k="Q" cx={1620} cy={380} big start={wf(scene, 0, 'quarters')} />
      <div style={{ position: 'absolute', left: 1330, top: 600, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, qAt, 12)})`, opacity: ease(f, qAt, 10), background: C.card, border: `5px solid ${VIO}`, borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many ways?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['seven', 'thirty-four', 'forty-one', 'forty-four', 'fifty-five'].map((w) => wf(scene, 3, w));
  const nAt = wf(scene, 1, 'nickels');
  const dAt = wf(scene, 1, 'dimes');
  const qAt = wf(scene, 1, 'quarters');
  return (
    <>
      <Machine x={60} y={135} scale={0.5} />
      <QCard x={260} y={130} w={1600} sz={56} m1={wf(scene, 1, 'one coin')} m2={wf(scene, 2, 'different orders')} m3={wf(scene, 2, 'exactly')} />
      <ChoiceRow x={260} y={460} size={64} pulses={pulses} />
      <Coin k="N" cx={420} cy={690} start={nAt} />
      <Coin k="D" cx={680} cy={690} start={dAt} />
      <Coin k="Q" cx={940} cy={690} start={qAt} />
      <Label x={420} y={770} start={nAt} size={48} color={C.muted}>nickels</Label>
      <Label x={680} y={770} start={dAt} size={48} color={C.muted}>dimes</Label>
      <Label x={940} y={770} start={qAt} size={48} color={C.muted}>quarters</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nAt = wf(scene, 0, 'nickel');
  const dAt = wf(scene, 0, 'dime');
  const qAt = wf(scene, 0, 'quarter');
  const l2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={365} size={48} />
      <Label x={240} y={500} start={nAt} size={48} color={C.muted}>nickel</Label>
      <Label x={540} y={500} start={dAt} size={48} color={C.muted}>dime</Label>
      <Label x={840} y={500} start={qAt} size={48} color={C.muted}>quarter</Label>
      <Coin k="N" cx={240} cy={660} big start={nAt} labels={[['5¢', wf(scene, 0, 'five')]]} />
      <Coin k="D" cx={540} cy={660} big start={dAt} labels={[['10¢', wf(scene, 0, 'ten')]]} />
      <Coin k="Q" cx={840} cy={660} big start={qAt} labels={[['25¢', wf(scene, 0, 'twenty-five')]]} />
      <Win from={l2 - 2}>
        <Slots x={1010} y={560} n={2} start={l2} />
        <Coin k="D" cx={slotCx(1010, 0)} cy={628} start={wf(scene, 1, 'dime')} />
        <Coin k="N" cx={slotCx(1010, 1)} cy={628} start={wf(scene, 1, 'nickel')} />
        <div style={{ position: 'absolute', left: 1350, top: 570, fontSize: 96, fontWeight: 900, lineHeight: 1.2, opacity: ease(f, wf(scene, 1, 'different'), 8) }}>≠</div>
        <Slots x={1480} y={560} n={2} start={l2} />
        <Coin k="N" cx={slotCx(1480, 0)} cy={628} start={wf(scene, 1, 'nickel', 0, 0, 1)} />
        <Coin k="D" cx={slotCx(1480, 1)} cy={628} start={wf(scene, 1, 'dime', 0, 0, 1)} />
        <Label x={1382} y={730} start={wf(scene, 1, 'different')} size={56} color={VIO}>different ways</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={150} />
    <ChoiceRow x={60} y={510} size={52} />
    <Coin k="N" cx={130} cy={730} start={0} labels={[['5¢', 0]]} still />
    <Coin k="D" cx={330} cy={730} big start={0} labels={[['10¢', 0]]} still />
    <Coin k="Q" cx={550} cy={730} big start={0} labels={[['25¢', 0]]} still />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: quarter or no quarter ----------
const Split: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const cx = [480, 960, 1440];
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={140} start={wf(scene, 0, 'count in nickels')} size={72} weight={900} color={VIO}>count in nickels</Label>
        <Coin k="N" cx={cx[0]} cy={400} big start={0} labels={[['5¢', 0], ['1', wf(scene, 0, 'one')]]} />
        <Coin k="D" cx={cx[1]} cy={400} big start={0} labels={[['10¢', 0], ['2', wf(scene, 0, 'two')]]} />
        <Coin k="Q" cx={cx[2]} cy={400} big start={0} labels={[['25¢', 0], ['5', wf(scene, 0, 'five')]]} />
        <Label x={cx[0]} y={510} start={0} size={48} color={C.muted}>nickel</Label>
        <Label x={cx[1]} y={510} start={0} size={48} color={C.muted}>dime</Label>
        <Label x={cx[2]} y={510} start={0} size={48} color={C.muted}>quarter</Label>
      </Win>
      <Chip x={960} y={135} center start={wf(scene, 1, 'eight')} color={VIO} size={72}>need 8</Chip>
      <Coin k="Q" cx={470} cy={350} start={wf(scene, 1, 'two quarters')} labels={[['5', 0]]} />
      <Label x={590} y={305} start={wf(scene, 1, 'quarters')} size={72} weight={900}>+</Label>
      <Coin k="Q" cx={710} cy={350} start={wf(scene, 1, 'quarters')} labels={[['5', 0]]} />
      <EqSplit x={820} y={300} size={84} parts={[[T`= 10`, wf(scene, 1, 'ten')]]} />
      <Label x={1060} y={315} center={false} start={wf(scene, 1, 'too much')} size={60} color={RED} weight={900}>too much</Label>
      <Cross x={1400} y={350} start={wf(scene, 1, 'much')} />
      <Card x={140} y={550} w={760} h={260} start={wf(scene, 1, 'none')} color={VIO} />
      <Label x={520} y={642} start={wf(scene, 1, 'none')} size={64} weight={900}>no quarter</Label>
      <Card x={1020} y={550} w={760} h={260} start={wf(scene, 1, 'one')} color={GRN} />
      <Coin k="Q" cx={1190} cy={680} big start={wf(scene, 1, 'quarter')} />
      <Label x={1330} y={642} start={wf(scene, 1, 'quarter')} center={false} size={64} weight={900}>1 quarter</Label>
      <Chip x={520} y={440} center start={wf(scene, 1, 'two cases')} color={VIO} soft size={48}>Case 1</Chip>
      <Chip x={1400} y={440} center start={wf(scene, 1, 'two cases')} color={GRN} soft size={48}>Case 2</Chip>
    </>
  );
};

/** Two `mover` coins fly from the waiting row into two of the n slots, the `base` coins fill the rest; at `swap` the two movers trade places. */
const PickTwo: React.FC<{ n: number; mover: K; base: K; moverAt: number; baseAt: number; slotsAt: number; pick: number; fill: number; swap: number }> = ({ n, mover, base, moverAt, baseAt, slotsAt, pick, fill, swap }) => {
  const f = useCurrentFrame();
  const x = 100, y = 600, cy = y + SL / 2;
  const spots = [1, 3];
  const rest = Array.from({ length: n }, (_, i) => i).filter((i) => !spots.includes(i));
  const s = ease(f, swap, 22);
  const arc = Math.sin(Math.PI * s) * 105;
  const fly = (from: number, to: number, t: number) => ({ cx: from + (slotCx(x, to) - from) * ease(f, t, 14), cy: 310 + (cy - 310) * ease(f, t, 14) });
  const span = slotCx(x, spots[1]) - slotCx(x, spots[0]);
  return (
    <>
      <Slots x={x} y={y} n={n} start={slotsAt} />
      {rest.map((to, i) => <Coin key={i} k={base} {...fly(500 + i * 115, to, fill + i * 2)} start={baseAt + i * 2} />)}
      {spots.map((to, i) => {
        const p = fly(160 + i * 120, to, pick + i * 4);
        const dir = i === 0 ? 1 : -1;
        return <Coin key={`m${i}`} k={mover} cx={p.cx + dir * span * s} cy={p.cy - dir * arc} start={moverAt + i * 4} ring={AMB} />;
      })}
    </>
  );
};

// ---------- case 1, with the running tally ----------
const TX = 1400;
const NoQ: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const s2 = wf(scene, 1, 'can');
  const e2 = wf(scene, 1, 'seven', 0, -10, 2);
  const st2 = Array.from({ length: 7 }, (_, i) => s2 + Math.round(((e2 - s2) / 6) * i));
  const tally = (row: number, name: string, nameAt: number, val: string, valAt: number) => (
    <EqSplit x={TX} y={220 + row * 100} size={68} parts={[[W(name), nameAt], [val, valAt]]} />
  );
  const pair = (i: number, a: string, b: string, prod: string, res: string, pw: string, rw: string) => (
    <Win from={L(i)} to={L(i + 1)}>
      <EqSplit x={100} y={240} size={84} parts={[[a, wf(scene, i, a === '6' ? 'six' : 'five')], [T`\times ${b}`, wf(scene, i, b === '5' ? 'five' : 'four')], [T`= ${prod}`, wf(scene, i, pw)]]} />
      <EqSplit x={100} y={360} size={84} parts={[[T`${prod} \div 2`, wf(scene, i, 'over')], [T`= ${res}`, wf(scene, i, rw)]]} />
      <Label x={470} y={775} start={wf(scene, i, 'alike', 0, 24)} size={56} color={VIO}>swap them: same order</Label>
    </Win>
  );
  return (
    <>
      <EqSplit x={100} y={130} size={72} parts={[[W('Case 1: no quarter'), wf(scene, 0, 'case')]]} />
      <Label x={TX} y={130} start={wf(scene, 0, 'dimes')} center={false} size={56} color={VIO} weight={900}>by dimes</Label>
      {tally(0, '0 dimes:', wf(scene, 0, 'zero'), '1', wf(scene, 0, 'one', 0, 0, 1))}
      {tally(1, '1 dime:', wf(scene, 1, 'one'), '7', wf(scene, 1, 'seven', 0, 0, 2))}
      {tally(2, '2 dimes:', wf(scene, 2, 'two'), '15', wf(scene, 3, 'fifteen'))}
      {tally(3, '3 dimes:', wf(scene, 4, 'three'), '10', wf(scene, 5, 'ten'))}
      {tally(4, '4 dimes:', wf(scene, 6, 'four'), '1', wf(scene, 6, 'one'))}
      {/* L1: eight nickels */}
      <Win from={0} to={L(1)}>
        <Slots x={100} y={360} n={8} start={wf(scene, 0, 'zero')} />
        {Array.from({ length: 8 }, (_, i) => <Coin key={i} k="N" cx={slotCx(100, i)} cy={428} start={wf(scene, 0, 'eight', 0, i * 3)} />)}
      </Win>
      {/* L2: one dime among six nickels */}
      <Win from={L(1)} to={L(2)}>
        <Slide x={100} y={360} n={7} move="D" base="N" steps={st2} start={wf(scene, 1, 'dime')} countAt={wf(scene, 1, 'seven', 0, 0, 2)} />
      </Win>
      {/* L3-L4: two dimes, four nickels */}
      <Win from={L(2)} to={L(4)}>
        <PickTwo n={6} mover="D" base="N" moverAt={wf(scene, 2, 'two')} baseAt={wf(scene, 2, 'four')} slotsAt={wf(scene, 2, 'six')} pick={wf(scene, 2, 'spots')} fill={wf(scene, 2, 'dimes', 0, -4, 1)} swap={wf(scene, 3, 'alike')} />
        <Label x={540} y={755} start={wf(scene, 2, 'choose')} end={L(3)} size={60} color={VIO}>pick 2 of the 6 spots</Label>
      </Win>
      {pair(3, '6', '5', '30', '15', 'thirty', 'fifteen')}
      {/* L5-L6: two nickels, three dimes */}
      <Win from={L(4)} to={L(6)}>
        <PickTwo n={5} mover="N" base="D" moverAt={wf(scene, 4, 'two')} baseAt={wf(scene, 4, 'three')} slotsAt={wf(scene, 4, 'five')} pick={wf(scene, 4, 'spots')} fill={wf(scene, 4, 'nickels', 0, -4, 1)} swap={wf(scene, 5, 'alike')} />
        <Label x={470} y={755} start={wf(scene, 4, 'choose')} end={L(5)} size={60} color={VIO}>pick 2 of the 5 spots</Label>
      </Win>
      {pair(5, '5', '4', '20', '10', 'twenty', 'ten')}
      {/* L7: four dimes; the sum */}
      <Win from={L(6)}>
        <Slots x={100} y={290} n={4} start={wf(scene, 6, 'four')} />
        {[0, 1, 2, 3].map((i) => <Coin key={i} k="D" cx={slotCx(100, i)} cy={358} start={wf(scene, 6, 'four', 0, i * 3)} />)}
        <Label x={730} y={315} center={false} start={wf(scene, 6, 'forty')} size={72} weight={900}>= 40¢</Label>
        <EqSplit x={100} y={580} size={84} parts={[[T`1`, wf(scene, 6, 'one', 0, 0, 1)], [T`+ 7`, wf(scene, 6, 'seven')], [T`+ 15`, wf(scene, 6, 'fifteen')], [T`+ 10`, wf(scene, 6, 'ten')], [T`+ 1`, wf(scene, 6, 'one', 0, 0, 2)], [T`= 34`, wf(scene, 6, 'thirty-four')]]} />
      </Win>
    </>
  );
};

// ---------- case 2: one quarter ----------
/** The six orders of a quarter, a dime and a nickel, in three pairs. */
const QDN: K[][][] = [[['Q', 'D', 'N'], ['Q', 'N', 'D']], [['D', 'Q', 'N'], ['D', 'N', 'Q']], [['N', 'Q', 'D'], ['N', 'D', 'Q']]];
const colX = [160, 680, 1200];

const WithQ: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const both = wf(scene, 3, 'thirty-four');
  const s2 = wf(scene, 1, 'can');
  const nth = [wf(scene, 2, 'three'), wf(scene, 2, 'two'), wf(scene, 2, 'one')];
  return (
    <>
      <EqSplit x={100} y={130} size={72} parts={[[W('Case 2:'), wf(scene, 0, 'two')], [W('1 quarter'), wf(scene, 0, 'one')]]} end={both} />
      <EqSplit x={100} y={130} size={72} parts={[[W('Both cases'), both]]} />
      {/* the counts so far, as in case 1 */}
      <EqSplit x={TX} y={130} size={68} parts={[[W('Case 1:'), 0], ['34', 0]]} />
      <EqSplit x={TX} y={215} size={68} parts={[[W('Q N N N:'), wf(scene, 1, 'three')], ['4', wf(scene, 1, 'four', 0, 0, 2)]]} />
      <EqSplit x={TX} y={300} size={68} parts={[[W('Q D N:'), wf(scene, 2, 'nickel')], ['6', wf(scene, 2, 'six')]]} />
      {/* L1 */}
      <Win from={0} to={L(1)}>
        <Slots x={100} y={340} n={1} start={wf(scene, 0, 'quarter')} />
        <Coin k="Q" cx={slotCx(100, 0)} cy={408} start={wf(scene, 0, 'quarter')} />
        <Label x={420} y={240} center={false} start={wf(scene, 0, 'fifteen')} size={64} weight={900} color={VIO}>15¢ left</Label>
        <Slots x={420} y={340} n={3} start={wf(scene, 0, 'three')} />
        {[0, 1, 2].map((i) => <Coin key={i} k="N" cx={slotCx(420, i)} cy={408} start={wf(scene, 0, 'three', 0, i * 3)} />)}
        <Label x={420} y={495} center={false} start={wf(scene, 0, 'or')} size={64} weight={900}>or</Label>
        <Slots x={420} y={590} n={2} start={wf(scene, 0, 'dime')} />
        <Coin k="D" cx={slotCx(420, 0)} cy={658} start={wf(scene, 0, 'dime')} />
        <Coin k="N" cx={slotCx(420, 1)} cy={658} start={wf(scene, 0, 'nickel')} />
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <Slide x={100} y={360} n={4} move="Q" base="N" steps={[0, 22, 44, 66].map((d) => s2 + d)} start={wf(scene, 1, 'quarter')} countAt={wf(scene, 1, 'four', 0, 0, 2)} />
      </Win>
      {/* L3: first coin (3 columns), second coin (2 rows), last coin */}
      <Win from={L(2)} to={L(3)}>
        <Coin k="Q" cx={160} cy={300} start={wf(scene, 2, 'quarter')} end={nth[0]} />
        <Coin k="D" cx={300} cy={300} start={wf(scene, 2, 'dime')} end={nth[0]} />
        <Coin k="N" cx={430} cy={300} start={wf(scene, 2, 'nickel')} end={nth[0]} />
        {QDN.map((col, c) => col.map((o, r) => o.map((k, j) => (
          <Coin key={`${c}${r}${j}`} k={k} cx={colX[c] + j * 130} cy={464 + r * 140} start={nth[j] + c * 4 + r * 2} />
        ))))}
        <EqSplit x={100} y={700} size={92} parts={[[T`3`, nth[0]], [T`\times 2`, nth[1]], [T`\times 1`, nth[2]], [T`= 6`, wf(scene, 2, 'six')]]} />
      </Win>
      {/* L4-L5 */}
      <EqSplit x={860} y={270} center size={100} parts={[[T`4`, wf(scene, 3, 'four')], [T`+ 6`, wf(scene, 3, 'six')], [T`= 10`, wf(scene, 3, 'ten')]]} />
      <EqSplit x={860} y={440} center size={110} end={L(4)} parts={[[T`34`, wf(scene, 3, 'thirty-four')], [T`+ 10`, wf(scene, 3, 'ten', 0, 0, 1)], [T`= \;?`, wf(scene, 3, 'is')]]} />
      <EqSplit x={860} y={440} center size={110} parts={[[T`34 + 10 =`, L(4)], [T`44`, wf(scene, 4, 'forty-four')]]} lastColor={OK} />
      <ChoiceRow x={190} y={680} size={60} start={L(3)} greenAt={end} />
      <Confetti x={1600} y={560} start={end} seed={5} />
      <Badge x={1600} y={560} value="44" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the last coin ----------
const RY = (k: number) => 188 + k * 65;
const CX = 140;
const FX = 340;
const WX = 810;
const TGX = 1000;
const DAMB = '#a86200';
const ArrowRows: React.FC<{ from: number; to: number; start: number; off: number }> = ({ from, to, start, off }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const ys = RY(from) + 34;
  const yt = RY(to) + 34;
  const x0 = 1325;
  const xm = 1360 + off;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, start, 14)}>
      <g stroke={AMB} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${x0} ${ys} L ${xm} ${ys} L ${xm} ${yt} L ${x0 + 8} ${yt}`} />
        <path d={`M ${x0 + 26} ${yt - 14} L ${x0 + 4} ${yt} L ${x0 + 26} ${yt + 14}`} />
      </g>
    </svg>
  );
};
const Band: React.FC<{ row: number; start: number; end?: number }> = ({ row, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 100, top: RY(row) + 3, width: 1210, height: 61, borderRadius: 20, background: 'rgba(245,159,10,0.24)', opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }} />;
};
const RowLabel: React.FC<{ row: number; text: string; start: number }> = ({ row, text, start }) => (
  <Label x={CX} y={RY(row)} center={false} start={start} size={56} weight={900}>{text}</Label>
);
const RowNote: React.FC<{ row: number; start: number; children: React.ReactNode }> = ({ row, start, children }) => (
  <Label x={TGX} y={RY(row) + 5} center={false} start={start} size={48} color={DAMB}>{children}</Label>
);
const TableHead: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Label x={CX} y={125} center={false} start={start} size={48} color={C.muted}>cents</Label>
    <Label x={WX} y={125} center={false} start={start} size={48} color={C.muted}>ways</Label>
  </>
);
const Ways: React.FC<{ row: number; tex: string; start: number; color?: string; end?: number }> = ({ row, tex, start, color, end = INF }) => (
  <EqSplit x={WX} y={RY(row) - 9} size={60} parts={[[tex, start]]} lastColor={color} end={end} />
);
const Sum: React.FC<{ row: number; parts: Part[] }> = ({ row, parts }) => <EqSplit x={FX} y={RY(row) - 9} size={60} parts={parts} />;

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const end10 = lineEnd(scene, 9);
  const lastAt = wf(scene, 0, 'last');
  const w = (i: number) => (p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const [w3, w4, w5, w6, w7, w8] = [3, 4, 5, 6, 7, 8].map(w);
  const brY = [250, 410, 570];
  const kinds: K[] = ['N', 'D', 'Q'];
  const brAt = [wf(scene, 1, 'nickel'), wf(scene, 1, 'dime'), wf(scene, 1, 'quarter')];
  const brVal: [string, number][] = [['35¢', wf(scene, 1, 'thirty-five')], ['30¢', wf(scene, 1, 'thirty')], ['15¢', wf(scene, 1, 'fifteen')]];
  return (
    <>
      {/* L1-L3: the last slot, its three branches, the sum rule */}
      <Win from={0} to={L(3)}>
        <Slots x={100} y={342} n={4} start={0} glow={3} glowAt={lastAt} />
        <Label x={slotCx(100, 3)} y={350} start={lastAt} size={100} weight={900} color={AMB}>?</Label>
        <Label x={slotCx(100, 3)} y={495} start={lastAt} size={52} color={DAMB}>last coin</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {brY.map((y, i) => {
            const p = ease(f, brAt[i], 12);
            const x0 = slotCx(100, 3) + 76;
            return <path key={i} d={`M ${x0} 410 L ${x0 + (930 - x0) * p} ${410 + (y - 410) * p}`} stroke={MET} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p} />;
          })}
        </svg>
        {brY.map((y, i) => (
          <div key={i}>
            <Coin k={kinds[i]} cx={1000} cy={y} start={brAt[i]} />
            <Label x={1090} y={y - 34} center={false} start={brAt[i] + 14} size={56}>before it:</Label>
            <Label x={1360} y={y - 34} center={false} start={brVal[i][1]} size={56} color={VIO} weight={900}>{brVal[i][0]}</Label>
          </div>
        ))}
        <EqSplit x={960} y={710} center size={76} parts={[
          [W('ways(40¢) ='), wf(scene, 2, 'forty')],
          [W('ways(35¢)'), wf(scene, 2, 'thirty-five')],
          [W('+ ways(30¢)'), wf(scene, 2, 'thirty')],
          [W('+ ways(15¢)'), wf(scene, 2, 'fifteen')],
        ]} />
      </Win>
      {/* L4-L11: the table */}
      <Win from={L(3)}>
        <TableHead start={w3('table')} />
        <RowLabel row={0} text="0¢" start={w3('zero')} />
        <Ways row={0} tex="1" start={w3('one')} />
        <RowLabel row={1} text="5¢" start={w3('five', 1)} />
        <Ways row={1} tex="1" start={w3('one', 1)} />
        {/* 10 */}
        <Band row={1} start={w4('five')} end={w4('two', 0, 24)} />
        <Band row={0} start={w4('zero')} end={w4('two', 0, 24)} />
        <RowLabel row={2} text="10¢" start={w4('ten')} />
        <Sum row={2} parts={[['1', w4('five')], ['+ 1', w4('zero')]]} />
        <Ways row={2} tex="= 2" start={w4('two')} />
        {/* 15 */}
        <Band row={2} start={w4('two', 1)} end={L(5)} />
        <Band row={1} start={w4('one')} end={L(5)} />
        <RowLabel row={3} text="15¢" start={w4('fifteen')} />
        <Sum row={3} parts={[['2', w4('two', 1)], ['+ 1', w4('one')]]} />
        <Ways row={3} tex="= 3" start={w4('three')} />
        <Label x={1360} y={RY(2) + 32} center={false} size={52} color={C.muted} weight={700} start={w4('ten')} end={L(5)}>Q doesn't fit yet</Label>
        {/* 20 */}
        <Band row={3} start={w5('three')} end={w5('five', 0, 20)} />
        <Band row={2} start={w5('two')} end={w5('five', 0, 20)} />
        <RowLabel row={4} text="20¢" start={w5('twenty')} />
        <Sum row={4} parts={[['3', w5('three')], ['+ 2', w5('two')]]} />
        <Ways row={4} tex="= 5" start={w5('five')} />
        {/* 25 */}
        <Band row={4} start={w5('five', 1)} end={L(6)} />
        <Band row={3} start={w5('three', 1)} end={L(6)} />
        <Band row={0} start={w5('one')} end={L(6)} />
        <RowLabel row={5} text="25¢" start={w5('twenty-five')} />
        <Sum row={5} parts={[['5', w5('five', 1)], ['+ 3', w5('three', 1)], ['+ 1', w5('one')]]} />
        <RowNote row={5} start={w5('lone')}>lone Q</RowNote>
        <Ways row={5} tex="= 9" start={w5('nine')} />
        {/* 30 */}
        <Band row={5} start={w6('nine')} end={L(7)} />
        <Band row={4} start={w6('five')} end={L(7)} />
        <Band row={1} start={w6('one')} end={L(7)} />
        <RowLabel row={6} text="30¢" start={w6('thirty')} />
        <Sum row={6} parts={[['9', w6('nine')], ['+ 5', w6('five')], ['+ 1', w6('one')]]} />
        <RowNote row={6} start={w6('after')}>Q after N</RowNote>
        <Ways row={6} tex="= 15" start={w6('fifteen')} />
        {/* 35 */}
        <Band row={6} start={w7('fifteen')} end={L(8)} />
        <Band row={5} start={w7('nine')} end={L(8)} />
        <Band row={2} start={w7('two')} end={L(8)} />
        <RowLabel row={7} text="35¢" start={w7('thirty-five')} />
        <Sum row={7} parts={[['15', w7('fifteen')], ['+ 9', w7('nine')], ['+ 2', w7('two')]]} />
        <RowNote row={7} start={w7('after')}>Q after 10¢</RowNote>
        <Ways row={7} tex="= 26" start={w7('twenty-six')} />
        {/* 40 */}
        <Band row={7} start={w8('twenty-six')} />
        <Band row={6} start={w8('fifteen')} />
        <Band row={3} start={w8('three')} />
        <ArrowRows from={7} to={8} start={w8('twenty-six')} off={0} />
        <ArrowRows from={6} to={8} start={w8('fifteen')} off={24} />
        <ArrowRows from={3} to={8} start={w8('three')} off={48} />
        <RowLabel row={8} text="40¢" start={w8('forty')} />
        <Sum row={8} parts={[['26', w8('twenty-six')], ['+ 15', w8('fifteen')], ['+ 3', w8('three')]]} />
        <Ways row={8} tex="= 44" start={wf(scene, 9, 'forty-four')} color={OK} />
        <Confetti x={1660} y={330} start={end10} seed={7} />
        <Badge x={1660} y={330} value="44" start={end10} />
        <Chip x={1660} y={500} center start={wf(scene, 10, 'when')} color={VIO} size={52}>Use it when:</Chip>
        <Label x={1660} y={620} start={wf(scene, 10, 'bigger')} size={52} color={C.ink}>bigger amount</Label>
        <Label x={1660} y={700} start={wf(scene, 10, 'messy')} size={52} color={C.ink}>messy cases</Label>
      </Win>
      <Chime start={end10} />
    </>
  );
};

// ---------- traps ----------
const Pile: React.FC<{ x: number; y: number; items: [number, K][]; start: number }> = ({ x, y, items, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transformOrigin: '0 50%', transform: `scale(${Math.min(1.05, pop(f, start))})`, opacity: ease(f, start, 6) }}>
      {items.map(([n, k], i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, marginRight: 14 }}>
          {n}
          <span style={{ width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', background: CS[k].fill, border: `5px solid ${CS[k].ring}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{k}</span>
        </span>
      ))}
    </div>
  );
};
const PILES: { at: [number, number]; items: [number, K][] }[] = [
  { at: [150, 310], items: [[8, 'N']] },
  { at: [150, 415], items: [[1, 'D'], [6, 'N']] },
  { at: [150, 520], items: [[2, 'D'], [4, 'N']] },
  { at: [560, 310], items: [[3, 'D'], [2, 'N']] },
  { at: [560, 415], items: [[4, 'D']] },
  { at: [1130, 310], items: [[1, 'Q'], [3, 'N']] },
  { at: [1130, 415], items: [[1, 'Q'], [1, 'D'], [1, 'N']] },
];

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={190} start={s} end={e} color={RED} size={64}>{val}</Chip>;
  const three = wf(scene, 4, 'three');
  const swap = wf(scene, 4, 'swap');
  const dn = [wf(scene, 4, 'dime'), wf(scene, 4, 'nickel')];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('7', wf(scene, 0, 'seven'), L(2))}
      {hdr('34', wf(scene, 2, 'thirty-four'), L(3))}
      {hdr('41', wf(scene, 3, 'forty-one'), L(5))}
      {hdr('55', wf(scene, 5, 'fifty-five'), INF)}
      {/* 7: piles, not orders */}
      <Win from={0} to={L(1)}>
        <Label x={320} y={205} center={false} start={wf(scene, 0, 'piles')} size={60} color={RED} weight={900}>piles, not orders</Label>
        {PILES.map((p, i) => <Pile key={i} x={p.at[0]} y={p.at[1]} items={p.items} start={wf(scene, 0, 'piles', 0, i * 5)} />)}
        <Chip x={150} y={680} start={wf(scene, 0, 'five')} color={VIO} soft size={52}>5 without a quarter</Chip>
        <Chip x={1130} y={680} start={wf(scene, 0, 'two')} color={GRN} soft size={52}>2 with one</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={320} y={205} center={false} start={wf(scene, 1, 'orders')} size={60} weight={900}>the question asks for orders</Label>
        <Label x={150} y={365} center={false} start={wf(scene, 1, 'piles')} size={56} color={C.muted}>one pile:</Label>
        {(['Q', 'D', 'N'] as K[]).map((k, i) => <Coin key={k} k={k} cx={500 + i * 130} cy={400} start={wf(scene, 1, 'piles', 0, i * 2)} />)}
        {QDN.map((col, c) => col.map((o, r) => o.map((k, j) => (
          <Coin key={`${c}${r}${j}`} k={k} cx={colX[c] + 50 + j * 130} cy={570 + r * 140} start={wf(scene, 1, 'can', 0, (c * 2 + r) * 5)} />
        ))))}
      </Win>
      {/* 34: the quarter left out */}
      <Win from={L(2)} to={L(3)}>
        <Card x={150} y={330} w={760} h={250} start={wf(scene, 2, 'no-quarter')} color={VIO} />
        <Label x={530} y={417} start={wf(scene, 2, 'no-quarter')} size={64} weight={900}>no quarter</Label>
        <Card x={980} y={330} w={760} h={250} start={wf(scene, 2, 'leaves')} color={MET} op={0.55} />
        <Label x={1360} y={417} start={wf(scene, 2, 'leaves')} size={64} weight={900} color={MET}>with a quarter</Label>
        <Label x={1360} y={620} start={wf(scene, 2, 'out')} size={60} color={RED} weight={900}>left out</Label>
      </Win>
      {/* 41: three orders instead of six */}
      <Win from={L(3)} to={L(4)}>
        <Coin k="Q" cx={240} cy={440} big start={wf(scene, 3, 'quarter')} />
        <Coin k="D" cx={440} cy={440} big start={wf(scene, 3, 'dime')} />
        <Coin k="N" cx={630} cy={440} big start={wf(scene, 3, 'nickel')} />
        <Label x={780} y={400} center={false} start={wf(scene, 3, 'only')} size={64} color={RED} weight={900}>only 3 orders?</Label>
        <EqSplit x={150} y={610} size={92} parts={[[T`34 + 4`, wf(scene, 3, 'counted')], [T`+ \textcolor{#ef4343}{3}`, wf(scene, 3, 'three')], [T`= 41`, wf(scene, 3, 'orders')]]} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        {[0, 1, 2].map((q) => [0, 1].map((r) => {
          const small: K[] = r ? ['N', 'D'] : ['D', 'N'];
          const spots = [0, 1, 2].filter((j) => j !== q);
          const cy = 400 + r * 150;
          return (
            <div key={`${q}${r}`}>
              <Coin k="Q" cx={colX[q] + 50 + q * 130} cy={cy} start={r ? swap : three + q * 9} />
              {small.map((k, j) => <Coin key={k} k={k} cx={colX[q] + 50 + spots[j] * 130} cy={cy} start={r ? swap + 4 : dn[j]} />)}
            </div>
          );
        }))}
        <EqSplit x={150} y={665} size={84} parts={[[T`3 \times 2`, swap], [T`= 6`, wf(scene, 4, 'six')]]} />
        <Label x={620} y={675} center={false} start={wf(scene, 4, 'three', 0, 0, 1)} size={64} color={RED} weight={900}>not 3</Label>
      </Win>
      {/* 55 */}
      <Win from={L(5)}>
        <Label x={360} y={205} center={false} start={wf(scene, 5, 'too many')} size={60} color={RED} weight={900}>too many</Label>
        <Label x={150} y={350} center={false} start={wf(scene, 5, 'every')} size={60} weight={900}>every way has:</Label>
        <Chip x={660} y={340} start={wf(scene, 5, 'one')} color={GRN} soft size={56}>1 quarter</Chip>
        <Label x={1040} y={350} center={false} start={wf(scene, 5, 'or')} size={60} weight={900}>or</Label>
        <Chip x={1150} y={340} start={wf(scene, 5, 'none')} color={VIO} soft size={56}>no quarter</Chip>
        <EqSplit x={150} y={560} size={110} parts={[[T`34 + 10`, wf(scene, 5, 'two cases')], [T`= 44`, wf(scene, 5, 'forty-four')]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Machine x={90} y={290} scale={1.2} tag="45¢" tagAt={wf(scene, 0, 'forty-five')} />
      <Coin k="N" cx={820} cy={400} big start={wf(scene, 0, 'coins')} labels={[['5¢', 0]]} />
      <Coin k="D" cx={1060} cy={400} big start={wf(scene, 0, 'coins', 0, 6)} labels={[['10¢', 0]]} />
      <Coin k="Q" cx={1330} cy={400} big start={wf(scene, 0, 'coins', 0, 12)} labels={[['25¢', 0]]} />
      <Win from={wf(scene, 0, 'order')}>
        <Slots x={720} y={560} n={2} />
        <Slots x={1110} y={560} n={2} />
        {(['DN', 'ND'] as const).map((o, g) => [0, 1].map((i) => <Coin key={o + i} k={o[i] as K} cx={slotCx(720 + g * 390, i)} cy={628} still />))}
        <Label x={1057} y={570} start={0} size={96} weight={900}>≠</Label>
      </Win>
      <Label x={1057} y={720} start={wf(scene, 0, 'matters')} size={56} weight={900} color={VIO}>order matters</Label>
      <Chip x={1230} y={165} center start={wf(scene, 1, 'how')} color={GRN} size={64}>How many orders?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Machine x={90} y={290} scale={1.0} tag="45¢" tagAt={0} />
    <Coin k="N" cx={530} cy={400} big start={0} labels={[['5¢', 0]]} />
    <Coin k="D" cx={740} cy={400} big start={0} labels={[['10¢', 0]]} />
    <Coin k="Q" cx={970} cy={400} big start={0} labels={[['25¢', 0]]} />
    <Label x={460} y={520} center={false} start={0} size={56} weight={900}>order matters</Label>
    <Chip x={460} y={630} start={0} color={GRN} soft size={56}>How many orders?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 3);
  const known = [1, 1, 2, 3, 5, 9, 15, 26, 44];
  const from: [number, string][] = [[8, 'forty'], [7, 'thirty-five'], [4, 'twenty']];
  return (
    <>
      <TableHead start={0} />
      {from.map(([row, word], i) => (
        <div key={row}>
          <Band row={row} start={wf(scene, 1, word)} />
          <ArrowRows from={row} to={9} start={wf(scene, 1, word)} off={i * 24} />
        </div>
      ))}
      {known.map((v, i) => (
        <div key={i}>
          <RowLabel row={i} text={`${i * 5}¢`} start={4 + i * 3} />
          <Ways row={i} tex={`${v}`} start={4 + i * 3} />
        </div>
      ))}
      <RowLabel row={9} text="45¢" start={wf(scene, 0, 'step')} />
      <Ways row={9} tex="?" start={wf(scene, 0, 'step')} end={L(3)} />
      <Coin k="N" cx={1500} cy={250} start={wf(scene, 1, 'nickel')} />
      <Coin k="D" cx={1640} cy={250} start={wf(scene, 1, 'dime')} />
      <Coin k="Q" cx={1780} cy={250} start={wf(scene, 1, 'quarter')} />
      <Label x={1640} y={330} start={wf(scene, 1, 'last coin')} size={52} color={DAMB}>last coin</Label>
      <Sum row={9} parts={[['44', wf(scene, 2, 'forty-four')], ['+ 26', wf(scene, 2, 'twenty-six')], ['+ 5', wf(scene, 2, 'five')]]} />
      <Ways row={9} tex="= 75" start={wf(scene, 3, 'seventy-five')} color={OK} />
      <Confetti x={1640} y={580} start={end} seed={11} />
      <Badge x={1640} y={580} value="75" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const PAIRS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
/** The ten orders of three dimes and two nickels, one after the other. */
const PairCycle: React.FC<{ x: number; y: number; start: number; step: number }> = ({ x, y, start, step }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const now = PAIRS[Math.min(PAIRS.length - 1, Math.floor((f - start) / step))];
  return (
    <>
      <Slots x={x} y={y} n={5} start={start} />
      {[0, 1, 2, 3, 4].map((i) => <Coin key={i} k={now.includes(i) ? 'N' : 'D'} cx={slotCx(x, i)} cy={y + SL / 2} start={start} ring={now.includes(i) ? AMB : undefined} still />)}
    </>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const s2 = wf(scene, 1, 'small');
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'split')} size={72} weight={900} color={VIO}>Split by the big coin</Label>
      <Card x={1040} y={290} w={680} h={200} start={wf(scene, 0, 'quarter')} color={GRN} />
      <Coin k="Q" cx={1160} cy={390} big start={wf(scene, 0, 'quarter')} />
      <Label x={1290} y={354} center={false} start={wf(scene, 0, 'quarter')} size={60} weight={900}>1 quarter</Label>
      <Card x={146} y={290} w={680} h={200} start={wf(scene, 0, 'no')} color={VIO} />
      <Label x={486} y={354} start={wf(scene, 0, 'no')} size={60} weight={900}>no quarter</Label>
      <Win from={L2} to={L3 + 14}>
        <PairCycle x={122} y={560} start={wf(scene, 1, 'count')} step={12} />
        <Slide x={1090} y={560} n={4} move="Q" base="N" steps={[0, 20, 40, 60].map((d) => s2 + d)} start={wf(scene, 1, 'count')} />
        <Label x={957} y={565} start={wf(scene, 1, 'add')} size={100} weight={900}>+</Label>
      </Win>
      <SignOff start={L3} text="See you soon!" />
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
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Coin', <span key="u" style={{ color: RED }}>First?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Machine x={20} y={60} scale={1.1} tag="40¢" tagAt={-30} />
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
