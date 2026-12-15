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

export const SLUG = '2026-12-14-sam-says-red';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const SLATE = '#a9b4cc';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[\s,]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` words into it, `off` frames after, `nth` occurrence). */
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

// ---------- marbles ----------
type K = 'r' | 'b' | 'g' | 'x';
const FILL: Record<K, [string, string]> = { r: ['#e5484d', '#9f1f25'], b: ['#3b82f6', '#1d4ed8'], g: ['#b9c0d0', '#8b94aa'], x: ['#e6d3d4', '#c4a9aa'] };
const Disc: React.FC<{ x: number; y: number; r: number; k: K; label?: string; start?: number; end?: number; ring?: string; opacity?: number; lsize?: number }> = ({
  x, y, r, k, label, start = -99, end = INF, ring, opacity = 1, lsize = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.12, pop(f, start));
  const [fill, rim] = FILL[k];
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ffffff55, ${fill} 55%)`, border: `${Math.max(3, r / 9)}px solid ${rim}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: lsize, fontWeight: 900, transform: `scale(${p})`, opacity: opacity * ease(f, start, 6), boxShadow: ring ? `0 0 0 8px ${ring}` : '0 3px 8px rgba(30,40,80,0.2)' }}>
      {label}
    </div>
  );
};

const POS10: [number, number][] = [[70, 110], [140, 106], [212, 112], [282, 108], [104, 172], [176, 178], [246, 170], [104, 238], [176, 232], [246, 240]];
const COL10: K[] = ['b', 'r', 'b', 'b', 'b', 'r', 'b', 'r', 'b', 'r'];
const POS6: [number, number][] = [[105, 130], [175, 124], [245, 132], [105, 200], [175, 206], [245, 198]];
const COL6: K[] = ['b', 'r', 'b', 'b', 'r', 'b'];
/** The sack, top-left (x, y), scaled by s. */
const Bag: React.FC<{ x: number; y: number; s: number; six?: boolean; start?: number }> = ({ x, y, s, six = false, start = -99 }) => {
  const f = useCurrentFrame();
  const pos = six ? POS6 : POS10;
  const col = six ? COL6 : COL10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 340, height: 290, transform: `scale(${s})`, transformOrigin: '0 0', opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 120, top: 8, width: 100, height: 40, borderRadius: 14, background: '#d9c6a0', border: '5px solid #333' }} />
      <div style={{ position: 'absolute', left: 0, top: 40, width: 340, height: 250, boxSizing: 'border-box', borderRadius: '70px 70px 110px 110px', background: '#fbf3e4', border: '6px solid #333' }} />
      {pos.map(([cx, cy], i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 30, top: cy - 24, width: 60, height: 60, boxSizing: 'border-box', borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ffffff55, ${FILL[col[i]][0]} 55%)`, border: `5px solid ${FILL[col[i]][1]}` }} />
      ))}
    </div>
  );
};

const Face: React.FC<{ x: number; y: number; r: number; color: string; name?: string; start?: number }> = ({ x, y, r, color, name, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, opacity: ease(f, start, 10) }}>
      <svg width={2 * r} height={2 * r} viewBox="-100 -100 200 200">
        <circle r={96} fill={color} stroke="#333" strokeWidth={6} />
        <circle cx={-34} cy={-18} r={10} fill="#333" />
        <circle cx={34} cy={-18} r={10} fill="#333" />
        <path d="M-44 20 Q0 70 44 20" stroke="#333" strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      {name && <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, marginTop: 4 }}>{name}</div>}
    </div>
  );
};

const Bubble: React.FC<{ x: number; y: number; w: number; start?: number; end?: number; text: string; tail?: 'down' | 'up'; tailOp?: number; pulse?: number; wobble?: number }> = ({
  x, y, w, start = -99, end = INF, text, tail = 'down', tailOp = 1, pulse = INF, wobble = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28))) : 0;
  const wb = wobble < INF && f >= wobble && f < wobble + 40 ? Math.sin((f - wobble) * 0.9) * 2.4 * (1 - (f - wobble) / 40) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${pl > 0.05 ? VIO : '#333'}`, borderRadius: 34, padding: '14px 28px', fontSize: 48, fontWeight: 800, lineHeight: 1.2, transform: `scale(${(0.4 + 0.6 * pop(f, start)) * (1 + 0.05 * pl)}) rotate(${wb}deg)`, transformOrigin: '10% 100%', boxShadow: pl > 0.05 ? `0 0 ${24 * pl}px ${VIO}` : '0 6px 18px rgba(30,40,80,0.12)' }}>
      {text}
      <div style={{ position: 'absolute', left: 60, [tail === 'down' ? 'bottom' : 'top']: -20, width: 30, height: 30, background: '#fff', borderRight: tail === 'down' ? '5px solid #333' : 'none', borderBottom: tail === 'down' ? '5px solid #333' : 'none', borderLeft: tail === 'up' ? '5px solid #333' : 'none', borderTop: tail === 'up' ? '5px solid #333' : 'none', transform: 'rotate(45deg)', opacity: tailOp }} />
    </div>
  );
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const SAM_Q = 'At least one of my marbles is red.';
/** Bag + Sam + three "?" marbles + bubble. k = 0: the intro layout, k = 1: shrunk into the left column. */
const LeftFig: React.FC<{ k: number; bubbleAt?: number; pulse?: number; wobble?: number; showBubble?: boolean }> = ({ k, bubbleAt = -99, pulse, wobble, showBubble = true }) => (
  <>
    <Bag x={lerp(120, 60, k)} y={lerp(300, 170, k)} s={lerp(1.2, 0.7, k)} />
    <Face x={lerp(1130, 560, k)} y={lerp(630, 270, k)} r={lerp(110, 70, k)} color="#ffd36b" name="Sam" />
    {[0, 1, 2].map((i) => (
      <Disc key={i} x={lerp(1340 + 120 * i, 470 + 90 * i, k)} y={lerp(650, 470, k)} r={lerp(52, 38, k)} k="g" label="?" lsize={lerp(60, 48, k)} />
    ))}
    {showBubble && (
      <>
        <Bubble x={lerp(1000, 40, k)} y={lerp(190, 560, k)} w={740} start={bubbleAt} text={SAM_Q} pulse={pulse} wobble={wobble} tail="down" tailOp={1 - k} />
      </>
    )}
  </>
);

// ---------- text / math helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Parts of a row on one baseline, each appearing at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** `lead` + n/d, where the numerator shows at nAt and the denominator at dAt. */
const FracAt: React.FC<{ x: number; y: number; lead?: string; n: number | string; d: number | string; nAt: number; dAt: number; size?: number; end?: number; color?: string }> = ({ x, y, lead = '', n, d, nAt, dAt, size = 72, end = INF, color }) => (
  <>
    <Eq x={x} y={y} start={nAt} end={Math.min(dAt, end)} tex={`${lead}\\dfrac{${n}}{\\phantom{${d}}}`} size={size} color={color} />
    <Eq x={x} y={y} start={dAt} end={end} tex={`${lead}\\dfrac{${n}}{${d}}`} size={size} color={color} />
  </>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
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
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Tick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) }} width={60} height={60} viewBox="0 0 54 54">
      <path d="M8 28 L21 41 L46 12" stroke="#333" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      A bag has {mk(m1, '4 red and 6 blue')} marbles. Sam draws {mk(m2, '3 marbles at random without replacement')} and says, {mk(m3, '“At least one of my marbles is red.”')} What is the probability that {mk(m4, 'exactly one of his marbles is red')}?
    </div>
  );
};
const CHOICES = [T`\dfrac{1}{3}`, T`\dfrac{1}{2}`, T`\dfrac{3}{5}`, T`\dfrac{2}{3}`, T`\dfrac{5}{6}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; bad?: Record<number, number>; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, bad = {}, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const isBad = bad[i] !== undefined && f >= bad[i];
        const gp = green ? Math.min(1.08, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : isBad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 20, padding: '4px 16px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})`, opacity: isBad ? 0.8 : 1 }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : isBad ? RED : MET }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 52 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- pile bars ----------
const PILE_XS = [1020, 1270, 1520, 1770];
type Col = {
  label: string; count: number; labelAt?: number; icon?: K[]; iconAt?: number; growAt?: number; numAt?: number; num?: React.ReactNode;
  strikeAt?: number; ghostAt?: number; ghostEnd?: number; glowAt?: number; ring?: [number, number, string]; dashed?: boolean; h?: (f: number) => number;
};
const Bars: React.FC<{ cols: Col[]; xs?: number[]; base: number; unit: number; bw?: number; showIcons?: boolean }> = ({ cols, xs = PILE_XS, base, unit, bw = 150, showIcons = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cols.map((c, i) => {
        const x = xs[i];
        const labelAt = c.labelAt ?? -99;
        const growAt = c.growAt ?? INF;
        const h = c.h ? c.h(f) : c.count * unit * ease(f, growAt, 22);
        const numAt = c.numAt ?? growAt;
        const ghost = c.ghostAt !== undefined && f >= c.ghostAt && f < (c.ghostEnd ?? INF) ? 1 - 0.75 * ease(f, c.ghostAt, 12) : 1;
        const glow = c.glowAt !== undefined && f >= c.glowAt;
        const ringOn = c.ring && f >= c.ring[0] && f < c.ring[1];
        const dashed = c.dashed;
        const top = base - h;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x - 100, top: base + 8, width: 200, textAlign: 'center', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, labelAt, 10) * (c.ghostAt !== undefined && f >= c.ghostAt && f < (c.ghostEnd ?? INF) ? 0.5 : 1) }}>{c.label}</div>
            {showIcons && c.icon && f >= (c.iconAt ?? 0) && c.icon.map((k, j) => <Disc key={j} x={x + (j - 1) * 56} y={base + 108} r={24} k={k} start={c.iconAt ?? -99} />)}
            <div style={{ position: 'absolute', left: x - bw / 2, top, width: bw, height: Math.max(0, h), boxSizing: 'border-box', borderRadius: '14px 14px 0 0', background: dashed ? 'rgba(141,154,179,0.18)' : glow ? VIO : SLATE, border: dashed ? `6px dashed ${MET}` : 'none', opacity: ghost, boxShadow: glow ? `0 0 ${16 + 8 * Math.sin(f / 5)}px ${VIO}` : 'none' }} />
            {ringOn && c.ring && <div style={{ position: 'absolute', left: x - bw / 2 - 12, top: top - 12, width: bw + 24, height: h + 24, boxSizing: 'border-box', borderRadius: 20, border: `7px ${dashed ? 'dashed' : 'solid'} ${c.ring[2]}` }} />}
            {c.num !== undefined && f >= numAt && (
              <div style={{ position: 'absolute', left: x - 100, top: top - (typeof c.num === 'string' ? 82 : 150), width: 200, textAlign: 'center', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, numAt, 8) * ghost }}>{c.num}</div>
            )}
            {c.strikeAt !== undefined && f >= c.strikeAt && f < (c.ghostEnd ?? INF) && <Strike x={x - bw / 2 - 20} y={base - Math.max(h, 70) / 2 - 4} w={bw + 40} start={c.strikeAt} />}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: xs[0] - bw / 2 - 40, top: base, width: xs[xs.length - 1] - xs[0] + bw + 80, height: 6, borderRadius: 3, background: MET }} />
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <LeftFig k={0} bubbleAt={10} wobble={wf(scene, 0, 'true sentence')} />
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'one over three'), wf(scene, 4, 'one over two'), wf(scene, 4, 'three over five'), wf(scene, 4, 'two over three'), wf(scene, 4, 'five over six')];
  return (
    <>
      <LeftFig k={k} pulse={wf(scene, 2, 'at least')} bubbleAt={-99} />
      <QCard x={830} y={150} w={1040} sz={48} start={8} m1={wf(scene, 1, 'four')} m2={wf(scene, 1, 'sam draws')} m3={wf(scene, 2, 'at least')} m4={wf(scene, 3, 'exactly')} />
      <ChoiceRow x={830} y={620} size={60} start={14} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = [wf(scene, 0, 'one red'), wf(scene, 0, 'two reds'), wf(scene, 0, 'all three')];
  const goal = wf(scene, 1, 'exactly one red');
  const gx = [998, 1288, 1578];
  const kinds: K[][] = [['r', 'b', 'b'], ['r', 'r', 'b'], ['r', 'r', 'r']];
  const names = ['1 red', '2 reds', 'all 3'];
  return (
    <>
      <LeftFig k={1} bubbleAt={-99} />
      <Label x={830} y={160} start={wf(scene, 0, 'sentence is true')} size={56} weight={900}>Sam’s sentence is true</Label>
      <Tick x={1440} y={158} start={wf(scene, 0, 'is true', 1, 4)} />
      {gx.map((cx, i) => {
        const dim = f >= goal && i !== 0 ? 0.4 : 1;
        return (
          <div key={i} style={{ opacity: dim }}>
            {kinds[i].map((k, j) => <Disc key={j} x={cx + (j - 1) * 82} y={350} r={36} k={k} start={g[i]} />)}
            <Label x={cx} y={400} center start={g[i]} size={52}>{names[i]}</Label>
          </div>
        );
      })}
      {f >= goal && <div style={{ position: 'absolute', left: gx[0] - 150, top: 290, width: 300, height: 170, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${VIO}`, opacity: ease(f, goal, 10) }} />}
      <Label x={830} y={540} start={wf(scene, 1, 'our goal')} size={60} weight={900} color={VIO}>Goal: exactly 1 red</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1800} sz={48} />
    <ChoiceRow x={60} y={430} size={60} />
    <Bag x={100} y={640} s={0.6} />
    <Face x={560} y={720} r={52} color="#ffd36b" />
    {[0, 1, 2].map((i) => <Disc key={i} x={700 + 82 * i} y={730} r={34} k="g" label="?" lsize={48} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={605} tick={TICK} />
  </>
);

// ---- solution 1: the total ----
const MX = (i: number) => 420 + i * 120;
const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const kinds: K[] = ['r', 'r', 'r', 'r', 'b', 'b', 'b', 'b', 'b', 'b'];
  const slotX = [600, 960, 1320];
  const slotT = ['1st', '2nd', '3rd'];
  const fill = [wf(scene, 1, 'ten'), wf(scene, 1, 'nine'), wf(scene, 1, 'eight')];
  const orders = ['257', '275', '527', '572', '725', '752'];
  const t0 = wf(scene, 2, 'three'), t1 = wf(scene, 2, 'six');
  return (
    <>
      {kinds.map((k, i) => (
        <Disc key={i} x={MX(i)} y={235} r={46} k={k} start={4 + i * 3} label={String(i + 1)} lsize={48} />
      ))}
      <Win from={L2} to={L3}>
        {slotX.map((x, i) => (
          <div key={i}>
            <Label x={x} y={330} center start={fill[i] - 6} size={50} color={C.muted}>{slotT[i]}</Label>
            <div style={{ position: 'absolute', left: x - 110, top: 395, width: 220, height: 130, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 24, background: '#fff' }} />
          </div>
        ))}
        {[10, 9, 8].map((n, i) => <Label key={n} x={slotX[i]} y={402} center start={fill[i]} size={88} weight={900}>{n}</Label>)}
        <EqSplit x={420} y={590} parts={[[T`10 \times 9 \times 8 =`, fill[2]], [T`720`, wf(scene, 1, 'seven hundred twenty')]]} size={64} />
        <Chip x={1230} y={596} start={wf(scene, 1, 'in order')} color={GRN} soft size={50}>in order</Chip>
      </Win>
      <Win from={L3}>
        {[1, 4, 6].map((i) => <Disc key={i} x={MX(i)} y={235} r={46} k={kinds[i]} start={-99} label={String(i + 1)} ring={VIO} />)}
        <Label x={960} y={330} center start={wf(scene, 2, 'each group')} size={52} color={C.muted}>one group, in every order</Label>
        {orders.map((o, i) => (
          <Chip key={o} x={560 + (i % 3) * 270} y={400 + Math.floor(i / 3) * 90} start={Math.round(t0 + ((t1 - t0) * i) / 6)} color={VIO} soft size={52}>{o}</Chip>
        ))}
        <EqSplit x={480} y={590} parts={[[T`3 \times 2 \times 1 =`, wf(scene, 2, 'three')], [T`6`, wf(scene, 2, 'six')]]} size={64} />
        <EqSplit x={480} y={690} parts={[[T`720 \div 6 =`, wf(scene, 2, 'so')], [T`120`, wf(scene, 2, 'one hundred twenty')], [<span key="g">groups</span>, wf(scene, 2, 'groups')]]} size={64} lastColor={C.ink} />
      </Win>
    </>
  );
};

// ---- solution 1: piles ----
const PILE_UNIT = 7;
const Piles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const cols: Col[] = [
    { label: '0 red', count: 20, labelAt: 4, icon: ['b', 'b', 'b'], iconAt: wf(scene, 1, 'pick three'), growAt: wf(scene, 1, 'is twenty', 0, -4) - 0, numAt: wf(scene, 1, 'twenty'), num: '20' },
    { label: '1 red', count: 60, labelAt: 4, icon: ['r', 'b', 'b'], iconAt: wf(scene, 2, 'exactly one red'), growAt: wf(scene, 3, 'sixty', 0, -10), numAt: wf(scene, 3, 'sixty'), num: '60' },
    { label: '2 red', count: 36, labelAt: 4, icon: ['r', 'r', 'b'], iconAt: wf(scene, 4, 'two reds'), growAt: wf(scene, 4, 'thirty-six', 0, -12), numAt: wf(scene, 4, 'thirty-six'), num: '36' },
    { label: '3 red', count: 4, labelAt: 4, icon: ['r', 'r', 'r'], iconAt: wf(scene, 5, 'three reds'), growAt: wf(scene, 5, 'four', 0, -2), numAt: wf(scene, 5, 'four'), num: '4' },
  ];
  const L7 = L(6);
  const reds = [0, 1, 2, 3];
  const stepAt = [wf(scene, 5, 'one for each'), wf(scene, 5, 'each red'), wf(scene, 5, 'you leave'), wf(scene, 5, 'out')];
  return (
    <>
      <Chip x={60} y={122} start={wf(scene, 0, 'one hundred twenty')} color={VIO} soft size={52}>120 groups</Chip>
      <Bars cols={cols} base={690} unit={PILE_UNIT} />
      {/* L2: no reds */}
      <Win from={L(1)} to={L7}>
        <EqSplit x={60} y={222} parts={[[T`(6 \times 5 \times 4) \div 6 =`, wf(scene, 1, 'six', 0, 0, 1)], [T`20`, wf(scene, 1, 'twenty')]]} size={60} />
      </Win>
      {/* L3: one red, four choices of the red */}
      <Win from={L(2)} to={L7}>
        {reds.map((i) => <Disc key={i} x={86 + i * 66} y={332} r={26} k="r" start={wf(scene, 2, 'four ways') + i * 7} />)}
        <Label x={360} y={306} start={wf(scene, 2, 'four ways')} size={50} color={C.muted}>4 ways</Label>
        <EqSplit x={60} y={365} parts={[[T`(6 \times 5) \div 2 =`, wf(scene, 2, 'six times five')], [T`15`, wf(scene, 2, 'fifteen')], [<span key="b">blue pairs</span>, wf(scene, 2, 'blue pairs')]]} size={60} lastColor={C.ink} />
      </Win>
      <Win from={L(3)} to={L7}>
        <EqSplit x={60} y={450} parts={[[T`4 \times 15 =`, wf(scene, 3, 'four times')], [T`60`, wf(scene, 3, 'sixty')], [<span key="g">groups</span>, wf(scene, 3, 'groups')]]} size={60} />
      </Win>
      <Win from={L(4)} to={L7}>
        <EqSplit x={60} y={535} parts={[[T`(4 \times 3) \div 2 =`, wf(scene, 4, 'four times three')], [T`6`, wf(scene, 4, 'is six')], [<span key="r">red pairs</span>, wf(scene, 4, 'red pairs')]]} size={60} lastColor={C.ink} />
        <EqSplit x={60} y={615} parts={[[T`6 \times 6 =`, wf(scene, 4, 'six blues')], [T`36`, wf(scene, 4, 'thirty-six')], [<span key="b">groups</span>, wf(scene, 4, 'thirty-six', 0, 6)]]} size={60} lastColor={C.ink} />
      </Win>
      <Win from={L(5)} to={L7}>
        {reds.map((i) => (
          <Disc key={i} x={86 + i * 66} y={745} r={26} k={f >= stepAt[i] && f < stepAt[i] + 14 ? 'x' : 'r'} start={wf(scene, 5, 'four ways')} />
        ))}
      </Win>
      {/* L7: check */}
      <Win from={L7}>
        <EqSplit x={60} y={300} parts={[[T`20 + 60 + 36 + 4 =`, wf(scene, 6, 'twenty')], [T`120`, wf(scene, 6, 'one hundred twenty')]]} size={60} />
        <Tick x={60} y={410} start={wf(scene, 6, 'every group')} />
        <Label x={140} y={410} start={wf(scene, 6, 'every group')} size={52} weight={800}>every group has a pile</Label>
      </Win>
    </>
  );
};

const Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cross = wf(scene, 0, 'cross it out');
  const sixty0 = wf(scene, 1, 'sixty');
  const sixty1 = wf(scene, 1, 'sixty', 0, 0, 1);
  const L3 = at(scene, 2);
  const three = wf(scene, 2, 'three over five');
  const end = lineEnd(scene, 2);
  const cols: Col[] = [
    { label: '0 red', count: 20, labelAt: -99, icon: ['b', 'b', 'b'], growAt: -99, num: '20', strikeAt: cross, ghostAt: cross + 8 },
    { label: '1 red', count: 60, labelAt: -99, icon: ['r', 'b', 'b'], growAt: -99, num: '60', glowAt: sixty0 },
    { label: '2 red', count: 36, labelAt: -99, icon: ['r', 'r', 'b'], growAt: -99, num: '36' },
    { label: '3 red', count: 4, labelAt: -99, icon: ['r', 'r', 'r'], growAt: -99, num: '4' },
  ];
  return (
    <>
      <Bubble x={60} y={140} w={740} text={SAM_Q} start={0} tail="down" />
      <Bars cols={cols} base={690} unit={PILE_UNIT} />
      <EqSplit x={60} y={350} parts={[[T`120 - 20 =`, wf(scene, 0, 'one hundred groups', 0, -30)], [T`100`, wf(scene, 0, 'one hundred groups')], [<span key="g">groups left</span>, wf(scene, 0, 'groups are')]]} size={60} lastColor={C.ink} />
      <FracAt x={60} y={452} n={60} d={100} nAt={sixty1 - 6} dAt={wf(scene, 1, 'one hundred') - 2} size={68} end={INF} />
      <Eq x={270} y={464} start={three} tex={T`= \dfrac{3}{5}`} size={68} color={OK} />
      <Label x={380} y={462} start={sixty1 + 10} end={L3} size={48} color={VIO}>← 1 red</Label>
      <Label x={380} y={542} start={wf(scene, 1, 'one hundred')} end={L3} size={48} color={C.muted}>← left</Label>
      <ChoiceRow x={50} y={668} size={56} greenAt={three + 24} />
      <Confetti x={400} y={770} start={three + 24} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---- solution 2: chances in order ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const SX = [140, 330, 520];
  const slotY = 215;
  const cell = (i: number, color?: K, start = INF, label?: string) => (
    <div key={i}>
      <div style={{ position: 'absolute', left: SX[i] - 80, top: slotY - 8, width: 160, height: 140, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 24, background: '#fff' }} />
      {label && <Label x={SX[i]} y={slotY - 72} center start={-99} size={50} color={C.muted}>{label}</Label>}
      {color && f >= start && <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - ease(f, start, 10)) * -90}px)`, opacity: ease(f, start, 6) }}><Disc x={SX[i]} y={slotY + 62} r={46} k={color} start={start} /></div>}
    </div>
  );
  // L2 / L3 (all blue)
  const b2 = [wf(scene, 1, 'six over ten', 0, 0), wf(scene, 1, 'five over nine'), wf(scene, 1, 'four over eight')];
  const f2 = [T`\dfrac{6}{10}`, T`\dfrac{5}{9}`, T`\dfrac{4}{8}`];
  const pat = f >= wf(scene, 4, 'third') ? 2 : f >= wf(scene, 4, 'second') ? 1 : 0;
  const P: K[][] = [['r', 'b', 'b'], ['b', 'r', 'b'], ['b', 'b', 'r']];
  const F4 = [[T`\dfrac{4}{10}`, T`\dfrac{6}{9}`, T`\dfrac{5}{8}`], [T`\dfrac{6}{10}`, T`\dfrac{4}{9}`, T`\dfrac{5}{8}`], [T`\dfrac{6}{10}`, T`\dfrac{5}{9}`, T`\dfrac{4}{8}`]];
  const d4 = [wf(scene, 3, 'four over ten', 0, -3), wf(scene, 3, 'six over nine', 0, -3), wf(scene, 3, 'five over eight', 0, -3)];
  const RX = 920;
  const bar = { x0: 260, w: 1400, y: 220, h: 90 };
  return (
    <>
      {/* L1-L3: blue, blue, blue */}
      <Win from={0} to={L(3)}>
        {SX.map((_, i) => cell(i, f >= b2[i] ? 'b' : undefined, b2[i] - 4, ['1st', '2nd', '3rd'][i]))}
        {f2.map((t, i) => <Eq key={i} x={SX[i] - 50} y={375} start={b2[i] + 6} tex={t} size={60} />)}
        <Chip x={60} y={540} start={wf(scene, 0, 'all three are blue')} color={GRN} soft size={50}>all three blue</Chip>
        <Win from={L(1)} to={L(3)}>
          <EqSplit x={RX} y={230} parts={[[T`\dfrac{6}{10} \times \dfrac{5}{9} \times \dfrac{4}{8} =`, wf(scene, 1, 'four over eight')], [T`\dfrac{1}{6}`, wf(scene, 1, 'one over six')]]} size={60} />
        </Win>
        <Win from={L(2)} to={L(3)}>
          <EqSplit x={RX} y={440} parts={[[T`1 - \dfrac{1}{6} =`, wf(scene, 2, 'one minus')], [T`\dfrac{5}{6}`, wf(scene, 2, 'five over six')]]} size={60} />
          <Label x={RX} y={600} start={wf(scene, 2, 'at least one red')} size={50} color={GRN}>at least 1 red</Label>
        </Win>
      </Win>
      {/* L4-L5: red, blue, blue and the red hops */}
      <Win from={L(3)} to={L(5)}>
        {SX.map((_, i) => cell(i, P[pat][i], i === 0 ? (pat === 0 ? wf(scene, 3, 'red comes') : -99) : -99, ['1st', '2nd', '3rd'][i]))}
        {pat === 0 && <>
          {[0, 1, 2].map((i) => i > 0 && <Disc key={i} x={SX[i]} y={slotY + 62} r={46} k="b" start={d4[i] - 6} />)}
        </>}
        {pat > 0 && <>
          {[0, 1, 2].map((i) => P[pat][i] === 'b' && <Disc key={`b${i}`} x={SX[i]} y={slotY + 62} r={46} k="b" start={-99} />)}
        </>}
        {F4[pat].map((t, i) => <Eq key={`${pat}${i}`} x={SX[i] - 50} y={375} start={pat === 0 ? d4[i] : [wf(scene, 4, 'second'), wf(scene, 4, 'third')][pat - 1] - 2} tex={t} size={60} />)}
        <Label x={RX} y={230} start={wf(scene, 3, 'exactly one red')} end={L(4)} size={54} weight={900}>exactly 1 red</Label>
        <Label x={RX} y={310} start={wf(scene, 3, 'say red')} end={L(4)} size={50} color={C.muted}>say the red comes first</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Eq x={640} y={400} start={wf(scene, 4, 'one over six')} tex={T`= \dfrac{1}{6}`} size={60} />
        {[0, 1, 2].map((p) => {
          const st = [wf(scene, 4, 'first'), wf(scene, 4, 'second'), wf(scene, 4, 'third')][p];
          return (
            <div key={p}>
              {P[p].map((k, i) => <Disc key={i} x={RX + 40 + p * 320 + i * 70} y={235} r={30} k={k} start={st + 6} />)}
              <Eq x={RX + 40 + p * 320 + 40} y={285} start={st + 10} tex={T`\dfrac{1}{6}`} size={56} />
            </div>
          );
        })}
        <Label x={RX + 40} y={140} start={wf(scene, 4, 'third') + 20} size={48} color={C.muted}>same numbers, new order</Label>
        <EqSplit x={RX} y={480} parts={[[T`3 \times`, wf(scene, 4, 'three times')], [T`\dfrac{1}{6} =`, wf(scene, 4, 'one over six', 0, 0, 1)], [T`\dfrac{1}{2}`, wf(scene, 4, 'one over two')]]} size={68} />
        <Label x={RX + 520} y={520} start={wf(scene, 4, 'one over two', 0, -30)} size={50} color={GRN}>exactly 1 red</Label>
      </Win>
      {/* L6-L7: the whole bar */}
      <Win from={L(5)} to={L(7)}>
        <div style={{ position: 'absolute', left: bar.x0, top: bar.y, width: bar.w, height: bar.h, boxSizing: 'border-box', border: '6px solid #333', borderRadius: 16, background: '#fff', opacity: ease(f, wf(scene, 5, 'sentence'), 10) }} />
        <div style={{ position: 'absolute', left: bar.x0 + bar.w / 6, top: bar.y + 6, width: (bar.w * 5) / 6 - 6, height: bar.h - 12, background: 'rgba(33,196,93,0.14)', opacity: ease(f, wf(scene, 5, 'five over six'), 10) }} />
        <div style={{ position: 'absolute', left: bar.x0 + 6, top: bar.y + 6, width: (bar.w / 6) - 6, height: bar.h - 12, background: '#d9dde8', borderRadius: '10px 0 0 10px', opacity: ease(f, wf(scene, 5, 'keeps'), 10) }} />
        <Strike x={bar.x0 + 10} y={bar.y + bar.h / 2 - 4} w={bar.w / 6 - 20} start={wf(scene, 5, 'keeps')} />
        <div style={{ position: 'absolute', left: bar.x0 + bar.w / 6, top: bar.y + 6, width: bar.w / 2, height: bar.h - 12, background: 'rgba(123,97,255,0.55)', opacity: ease(f, wf(scene, 5, 'divide one'), 12) }} />
        <Label x={bar.x0 + bar.w / 6 + bar.w / 4} y={bar.y + 14} center start={wf(scene, 5, 'divide one', 1)} size={56} weight={900} color="#fff">1/2</Label>
        <Label x={bar.x0 + bar.w / 6 + (bar.w * 5) / 12} y={bar.y + bar.h + 14} center start={wf(scene, 5, 'five over six')} size={56} weight={900} color={OK}>5/6 kept</Label>
        <Label x={bar.x0 + bar.w / 12} y={bar.y + bar.h + 14} center start={wf(scene, 5, 'keeps')} size={48} color={C.muted}>no red</Label>
        <EqSplit x={bar.x0 + 120} y={420} parts={[[T`\dfrac{1}{2}`, wf(scene, 5, 'divide one', 1)], [T`\div \dfrac{5}{6}`, wf(scene, 5, 'by five over six')]]} size={68} end={L(6)} />
      </Win>
      <Win from={L(6)} to={L(7)}>
        <div style={{ position: 'absolute', left: bar.x0, top: bar.y, width: bar.w, height: bar.h, boxSizing: 'border-box', border: '6px solid #333', borderRadius: 16, background: 'rgba(33,196,93,0.14)' }} />
        <div style={{ position: 'absolute', left: bar.x0 + 6, top: bar.y + 6, width: (bar.w / 6) - 6, height: bar.h - 12, background: '#d9dde8', borderRadius: '10px 0 0 10px' }} />
        <div style={{ position: 'absolute', left: bar.x0 + bar.w / 6, top: bar.y + 6, width: bar.w / 2, height: bar.h - 12, background: 'rgba(123,97,255,0.55)' }} />
        <Strike x={bar.x0 + 10} y={bar.y + bar.h / 2 - 4} w={bar.w / 6 - 20} start={-99} />
        <EqSplit x={bar.x0 + 120} y={400} parts={[[T`\dfrac{1}{2} \times \dfrac{6}{5} =`, wf(scene, 6, 'times six over five')], [T`\dfrac{6}{10}`, wf(scene, 6, 'six over ten')]]} size={68} />
        <EqSplit x={bar.x0 + 120} y={590} parts={[[T`\dfrac{6}{10} =`, wf(scene, 6, 'three over five', 0, -8)], [T`\dfrac{3}{5}`, wf(scene, 6, 'three over five')]]} size={68} lastColor={OK} />
        <Chip x={bar.x0 + 700} y={640} start={wf(scene, 6, 'again')} color={OK} size={54}>Choice C ✓</Chip>
      </Win>
      {/* L8: two cards */}
      <Win from={L(7)}>
        <Card x={60} y={170} w={880} h={560} start={L(7)} color={VIO} />
        <Card x={980} y={170} w={880} h={560} start={wf(scene, 7, 'chances in order')} color={GRN} />
        <Label x={500} y={200} center start={wf(scene, 7, 'counting')} size={54} weight={900} w={780}><div style={{ textAlign: 'center' }}>Counting: whole numbers</div></Label>
        <Label x={1420} y={200} center start={wf(scene, 7, 'chances in order')} size={54} weight={900} w={780}><div style={{ textAlign: 'center' }}>Chances in order: no big count</div></Label>
        {[140, 300, 200, 70].map((h, i) => <div key={i} style={{ position: 'absolute', left: 190 + i * 170, top: 690 - h, width: 110, height: h, background: SLATE, borderRadius: '10px 10px 0 0', opacity: ease(f, wf(scene, 7, 'whole numbers') + i * 4, 10) }} />)}
        {[0, 1, 2].map((i) => <Disc key={i} x={1220 + i * 200} y={540} r={56} k={(['r', 'b', 'b'] as K[])[i]} start={wf(scene, 7, 'chances in order', 0, 6 + i * 6)} />)}
      </Win>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const CX = 60, CW = 800, CY = 300, CH = 470;
  const hdr = (text: string, s: number, e?: number) => <Label x={CX + 40} y={CY + 22} start={s} end={e} size={56} weight={900} color={RED}>{text}</Label>;
  const eqY = CY + 105;
  const real = [0, 60, 36, 4];
  const cols: Col[] = [
    { label: '0 red', count: 20, labelAt: L(0), growAt: L(0), numAt: L(0), num: '20', ring: [wf(scene, 0, 'all'), L(1), MET], strikeAt: wf(scene, 1, 'no-red'), ghostAt: wf(scene, 1, 'no-red'), ghostEnd: L(5) },
    { label: '1 red', count: 60, labelAt: L(0), growAt: L(0), numAt: L(0), num: '60', ring: [wf(scene, 0, 'all'), L(1), MET] },
    { label: '2 red', count: 36, labelAt: L(0), growAt: L(0), numAt: L(0), num: '36', ring: [wf(scene, 0, 'all'), L(1), MET] },
    { label: '3 red', count: 4, labelAt: L(0), growAt: L(0), numAt: L(0), num: '4', ring: [wf(scene, 0, 'all'), L(1), MET] },
  ];
  // E: outline the 1, 2, 3 red bars; A: equal what-if bars; D: 0 and 1 red outlined (0 comes back)
  cols[1].ring = [wf(scene, 0, 'all'), L(1), MET];
  const colsDyn: Col[] = cols.map((c) => ({ ...c }));
  const eStart = wf(scene, 2, 'at least');
  const aStart = wf(scene, 3, 'one over three'), aEnd = L(5);
  const dStart = wf(scene, 5, 'at most');
  for (let i = 1; i <= 3; i++) {
    const c = colsDyn[i];
    c.ring = f < L(1) ? [wf(scene, 0, 'all'), L(1), MET] : f >= eStart && f < L(3) ? [eStart, L(3), RED] : f >= aStart && f < aEnd ? [aStart, aEnd, MET] : f >= dStart && i === 1 ? [dStart, INF, C.amber] : undefined;
    if (f >= aStart && f < L(5)) {
      c.dashed = true;
      c.h = (ff) => 190 * ease(ff, aStart, 14);
      c.num = <Tex tex={T`\dfrac{1}{3}`} size={56} />;
      c.numAt = aStart + 4;
    }
    if (f >= L(4)) {
      c.dashed = false;
      c.h = (ff) => 190 + (real[i] * 6 - 190) * ease(ff, L(4) + 6, 24);
      c.num = String(real[i]);
      c.numAt = [0, wf(scene, 4, 'sixty'), wf(scene, 4, 'thirty-six'), wf(scene, 4, 'four')][i];
    }
  }
  // after L5 (A card), D: 0 red bar returns un-struck with an amber outline
  if (f >= L(5)) {
    colsDyn[0].strikeAt = undefined;
    colsDyn[0].ghostAt = undefined;
    colsDyn[0].ring = [dStart, INF, C.amber];
  }
  return (
    <>
      <ChoiceRow x={60} y={135} size={56} bad={{ 1: wf(scene, 0, 'choice b'), 4: wf(scene, 2, 'choice e'), 0: wf(scene, 3, 'choice a'), 3: wf(scene, 5, 'choice d') }} />
      <Bars cols={colsDyn} base={740} unit={6} showIcons={false} />
      {/* B */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L(0)} end={L(2)} />
      {hdr('Choice B', wf(scene, 0, 'choice b'), L(2))}
      <Eq x={CX + 40} y={eqY} start={wf(scene, 0, 'one over two')} end={L(2)} tex={T`\dfrac{1}{2}`} size={64} />
      <FracAt x={CX + 110} y={eqY} lead="=" n={60} d={120} nAt={wf(scene, 0, 'sixty')} dAt={wf(scene, 0, 'one hundred twenty')} end={L(2)} size={64} />
      <Label x={CX + 40} y={CY + 305} start={wf(scene, 1, 'no-red')} end={L(2)} size={48} w={720} color={RED}>No-red groups leave the bottom too</Label>
      {/* E */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L(2)} end={L(3)} />
      {hdr('Choice E', wf(scene, 2, 'choice e'), L(3))}
      <Eq x={CX + 40} y={eqY} start={wf(scene, 2, 'five over six')} end={L(3)} tex={T`\dfrac{5}{6}`} size={64} />
      <FracAt x={CX + 110} y={eqY} size={64} lead="=" n={100} d={120} nAt={wf(scene, 2, 'one hundred over')} dAt={wf(scene, 2, 'one hundred twenty')} end={L(3)} />
      <Label x={CX + 40} y={CY + 305} start={wf(scene, 2, 'at least')} end={L(3)} size={52} w={720} color={RED}>AT LEAST 1 red</Label>
      {/* A */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L(3)} end={L(5)} />
      {hdr('Choice A', wf(scene, 3, 'choice a'), L(5))}
      <Eq x={CX + 40} y={eqY} start={wf(scene, 3, 'one over three')} end={L(5)} tex={T`\dfrac{1}{3}`} size={64} />
      <Label x={CX + 40} y={CY + 305} start={wf(scene, 3, 'equally')} end={L(5)} size={48} w={720} color={RED}>1, 2, 3 reds equally likely?</Label>
      <Strike x={CX + 30} y={CY + 333} w={560} start={wf(scene, 4, 'not equal')} end={L(5)} />
      {/* D */}
      <Card x={CX} y={CY} w={CW} h={CH} start={L(5)} />
      {hdr('Choice D', wf(scene, 5, 'choice d'))}
      <Label x={CX + 40} y={CY + 92} start={dStart} size={52} w={720} color={RED}>AT MOST 1 red</Label>
      <Eq x={CX + 40} y={CY + 160} start={wf(scene, 5, 'two over three')} end={L(6)} tex={T`\dfrac{2}{3}`} size={72} />
      <EqSplit x={CX + 40} y={CY + 160} parts={[[T`20 + 60 =`, wf(scene, 6, 'twenty')], [T`80`, wf(scene, 6, 'eighty')]]} size={64} />
      <FracAt x={CX + 40} y={CY + 270} n={80} d={120} nAt={wf(scene, 6, 'eighty', 0, 0, 1)} dAt={wf(scene, 6, 'one hundred twenty')} size={72} />
      <Eq x={CX + 300} y={CY + 270} start={wf(scene, 6, 'two over three')} tex={T`= \dfrac{2}{3}`} size={72} />
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Bag x={140} y={250} s={1.1} six />
      <Face x={1130} y={530} r={100} color="#b9a6ff" name="Pavel" />
      {[0, 1, 2].map((i) => <Disc key={i} x={1340 + 120 * i} y={550} r={52} k="g" label="?" lsize={60} start={wf(scene, 0, 'he draws') + i * 6} />)}
      <Label x={150} y={600} start={wf(scene, 0, 'two red')} size={52} color={RED}>2 red</Label>
      <Label x={360} y={600} start={wf(scene, 0, 'four blue')} size={52} color={MET}>4 blue</Label>
      <Chip x={1010} y={730} start={wf(scene, 0, 'draws three')} color={GRN} soft size={50}>draws 3, no putting back</Chip>
      <Bubble x={1000} y={180} w={760} text="At least one is red." start={wf(scene, 1, 'he says')} tail="down" />
      <Chip x={150} y={720} start={wf(scene, 1, 'exactly one')} color={VIO} size={52}>exactly 1 red?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.35 }}>
      Pavel’s bag has 2 red and 4 blue marbles. He draws 3 without putting any back. He says, “At least one is red.” What is the chance that exactly one is red?
    </div>
    <Bag x={120} y={540} s={0.7} six />
    <Face x={640} y={650} r={56} color="#b9a6ff" />
    {[0, 1, 2].map((i) => <Disc key={i} x={780 + 84 * i} y={660} r={36} k="g" label="?" lsize={48} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={665} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const VX = [1130, 1430, 1730];
  const U = 24;
  const cols: Col[] = [
    { label: '0 red', count: 4, labelAt: 4, growAt: wf(scene, 1, 'four groups', 0, -6), numAt: wf(scene, 1, 'four groups'), num: '4', strikeAt: wf(scene, 1, 'cross'), ghostAt: wf(scene, 1, 'cross', 0, 4), icon: ['b', 'b', 'b'], iconAt: wf(scene, 1, 'three of') },
    { label: '1 red', count: 12, labelAt: 4, growAt: wf(scene, 3, 'twelve', 0, -4), numAt: wf(scene, 3, 'twelve'), num: '12', icon: ['r', 'b', 'b'], iconAt: wf(scene, 2, 'exactly one') },
    { label: '2 red', count: 4, labelAt: 4, growAt: wf(scene, 3, 'sixteen'), numAt: wf(scene, 3, 'sixteen') + 8, num: '4', icon: ['r', 'r', 'b'], iconAt: wf(scene, 3, 'sixteen') },
  ];
  return (
    <>
      <Bars cols={cols} xs={VX} base={640} unit={U} bw={150} />
      <EqSplit x={60} y={170} parts={[[T`(6 \times 5 \times 4) \div 6 =`, wf(scene, 0, 'six times five')], [T`20`, wf(scene, 0, 'twenty')], [<span key="g">groups</span>, wf(scene, 0, 'groups')]]} size={58} lastColor={C.ink} />
      <EqSplit x={60} y={265} parts={[[T`20 - 4 =`, wf(scene, 1, 'sixteen', 0, -30)], [T`16`, wf(scene, 1, 'sixteen')], [<span key="l">left</span>, wf(scene, 1, 'left')]]} size={58} lastColor={C.ink} />
      <Win from={L(2)}>
        {[0, 1].map((i) => <Disc key={i} x={90 + i * 80} y={400} r={32} k="r" start={wf(scene, 2, 'two ways') + i * 8} />)}
        <Label x={260} y={372} start={wf(scene, 2, 'two ways')} size={48} color={C.muted}>2 ways</Label>
        <EqSplit x={60} y={440} parts={[[T`(4 \times 3) \div 2 =`, wf(scene, 2, 'four times')], [T`6`, wf(scene, 2, 'is six')], [<span key="b">blue pairs</span>, wf(scene, 2, 'blue pairs')]]} size={58} lastColor={C.ink} />
      </Win>
      <Win from={L(3)}>
        <EqSplit x={60} y={530} parts={[[T`2 \times 6 =`, wf(scene, 3, 'two times')], [T`12`, wf(scene, 3, 'twelve')]]} size={58} />
      </Win>
      <FracAt x={60} y={625} n={12} d={16} nAt={wf(scene, 3, 'twelve', 0, 0, 1)} dAt={wf(scene, 3, 'sixteen')} size={80} />
      <Eq x={200} y={632} start={wf(scene, 4, 'three over four')} tex={T`= \dfrac{3}{4}`} size={80} color={OK} />
      <Confetti x={600} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Label x={190} y={200} start={wf(scene, 0, 'cross out')} end={L3 + 400} size={62} weight={900} w={1500}>A true sentence? Cross out every group that doesn’t fit.</Label>
      <div style={{ position: 'absolute', left: 190, top: 410 }}>
        {[0, 1, 2].map((i) => <Disc key={i} x={40 + i * 90} y={40} r={36} k="b" start={wf(scene, 0, 'cross out')} />)}
      </div>
      <Strike x={170} y={440} w={280} start={wf(scene, 0, 'cross out', 1)} end={L3 + 400} />
      <Label x={190} y={560} start={wf(scene, 1, 'divide')} end={L3 + 400} size={62} weight={900} color={GRN} w={1500}>Divide by what’s LEFT, not by everything.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Grab a bag of marbles and test it yourself!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-total': Total,
  'sol1-piles': Piles,
  'sol1-cross': Cross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bag, Sam's hint and three "?" marbles. No fractions, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Clue', 'Changes', <span key="h" style={{ color: VIO }}>It?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 10, top: 10, background: '#fff', border: '6px solid #333', borderRadius: 40, padding: '10px 34px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>At least 1 red!</div>
      <Bag x={10} y={190} s={1.3} />
      {[0, 1, 2].map((i) => <Disc key={i} x={540} y={300 + i * 110} r={50} k="g" label="?" lsize={64} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
