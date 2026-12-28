import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-cube-minus-square-thousand';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VD = '#5b3fe0';
const GATE_COL = [C.primary, C.violet];
const GX = [620, 1300];
const EXPR = 'x^2(x-1)';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; at: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; w?: number; style?: React.CSSProperties }> = ({ x, y, at: a, end = INF, tex, size = 60, color, center, w = 1200, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * (1 - ease(f, end - 8, 8)), ...style }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; end?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, at: a, end = INF, size = 48, color = C.muted, w = 800, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return <Text x={x} y={y} w={w} size={Math.max(48, size)} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * (1 - ease(f, end - 8, 8)), ...style }}>{children}</Text>;
};
const Pill: React.FC<{ x: number; y: number; w: number; h?: number; at: number; end?: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, at: a, end = INF, bg = C.violet, color = '#fff', border, size = 48, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: bg, color, borderRadius: 28, fontSize: Math.max(48, size), fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 8, 8), ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Token: React.FC<{ x: number; y: number; at: number; end?: number; label?: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, end = INF, label = '2', size = 84, color = C.violet, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: Math.max(48, size * 0.64), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, a))})`, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', opacity: 1 - ease(f, end - 8, 8), ...style }}>
      {label}
    </div>
  );
};
const Tick: React.FC<{ x: number; y: number; at: number; end?: number; size?: number }> = ({ x, y, at: a, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, a, 8) * (1 - ease(f, end - 8, 8)), transform: `scale(${Math.min(1.1, pop(f, a))})` }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 6, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/=$/, '={}').replace(/^=/, '{}=')} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const CH = ['4', '6', '9', '12', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; mark?: (i: number) => number }> = ({ x, y, start, hl, hlAt = 0, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 12, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.1)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
            {mark && <div style={{ position: 'absolute', left: 0, bottom: 0, height: 10, width: `${100 * ease(f, mark(i), 12)}%`, background: C.primary }} />}
          </div>
        );
      })}
    </div>
  );
};
/** The question, two rows (pause + asked). */
const QRows: React.FC<{ x?: number; y: number; size?: number; ex?: number }> = ({ x = 120, y, size = 52, ex }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        For how many integers <Tex tex="x" size={56} /> with
        <Mark on={ex ?? INF}><Tex tex={T`0\le x\le999`} size={58} /></Mark>,
      </div>
      <div style={{ position: 'absolute', left: x, top: y + 100, display: 'flex', alignItems: 'center', gap: 18, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 14) }}>
        is <Tex tex="x^3-x^2" size={64} /> divisible by 1000?
      </div>
    </>
  );
};

// ---------- the gate machine ----------
type Slot = { v: string; at: number; color?: string; ghost?: boolean; miss?: number; ok?: number; glow?: boolean };
/** A row of remainder chips; `ghost` draws a dashed empty slot until it fills; `miss` turns a slot into a red dashed one (forgotten). */
const ChipRow: React.FC<{ cx?: number; x0?: number; y: number; slots: Slot[]; size?: number; gap?: number }> = ({ cx, x0, y, slots, size = 100, gap = 12 }) => {
  const f = useCurrentFrame();
  const total = slots.length * size + (slots.length - 1) * gap;
  const left = x0 ?? (cx ?? 960) - total / 2;
  return (
    <>
      {slots.map((s, i) => {
        const x = left + i * (size + gap);
        const filled = f >= s.at;
        const missing = s.miss !== undefined && f >= s.miss && !(s.ok !== undefined && f >= s.ok);
        const okNow = s.ok !== undefined && f >= s.ok;
        const base: React.CSSProperties = { position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.28, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 };
        if (missing) {
          return (
            <div key={i} style={{ ...base, border: `5px dashed ${C.red}`, color: C.red, background: 'rgba(239,67,67,0.08)', transform: `scale(${Math.min(1.06, pop(f, s.miss!))})` }}>
              {s.v}
            </div>
          );
        }
        if (!filled && !okNow) {
          return s.ghost ? <div key={i} style={{ ...base, border: `4px dashed ${C.line}` }} /> : null;
        }
        const a = okNow ? s.ok! : s.at;
        const sc = Math.min(s.glow ? 1.25 : 1.08, pop(f, a));
        const col = okNow ? C.green : s.color ?? C.green;
        return (
          <div key={i} style={{ ...base, background: col, color: '#fff', transform: `scale(${sc})`, boxShadow: s.glow ? `0 0 0 ${10 + 8 * Math.sin((f - a) / 5)}px ${C.violetSoft}, 0 6px 14px rgba(30,40,80,0.2)` : '0 5px 12px rgba(30,40,80,0.16)' }}>
            {s.v}
          </div>
        );
      })}
    </>
  );
};
const GateBox: React.FC<{ cx: number; cy: number; w: number; h: number; label: string; color: string; at: number; size?: number }> = ({ cx, cy, w, h, label, color, at: a, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 34, border: `10px solid ${color}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, a, 8), transform: `scale(${Math.min(1.05, pop(f, a))})`, boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
      {label}
    </div>
  );
};
const Machine: React.FC<{
  cy?: number; gw?: number; gh?: number; labels?: string[]; at: number; ats?: number[]; exprTex?: string; exprAt?: number; exprY?: number; exprSize?: number;
  chips?: Slot[][]; andAt?: number; chipDy?: number; lines?: boolean; opacity?: number;
}> = ({ cy = 440, gw = 260, gh = 180, labels = ['8', '125'], at: a, ats, exprTex, exprAt, exprY = 160, exprSize = 80, chips, andAt, chipDy = 20, lines = true, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity }}>
      {exprTex && <TX x={960} y={exprY} center at={exprAt ?? a} tex={exprTex} size={exprSize} />}
      {exprTex && lines && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {GX.map((x, i) => (
            <line key={i} x1={960} y1={exprY + exprSize * 1.4} x2={x} y2={cy - gh / 2 - 10} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={ease(f, ats ? ats[i] : a, 12)} />
          ))}
        </svg>
      )}
      {GX.map((x, i) => (
        <GateBox key={i} cx={x} cy={cy} w={gw} h={gh} label={labels[i]} color={GATE_COL[i]} at={ats ? ats[i] : a + i * 5} size={Math.min(gh * 0.6, 110)} />
      ))}
      {andAt !== undefined && <LB x={960} y={cy - 32} w={180} align="center" at={andAt} size={52} color={C.ink} weight={900}>AND</LB>}
      {chips && chips.map((row, i) => <ChipRow key={i} cx={GX[i]} y={cy + gh / 2 + chipDy} slots={row} />)}
    </div>
  );
};
/** Gate strip across the top of the zoomed scenes: one gate lit. */
const MiniGates: React.FC<{ active: number; at: number; labels?: string[] }> = ({ active, at: a, labels = ['8', '125'] }) => {
  const f = useCurrentFrame();
  const ws = [150, 230];
  const x0 = 960 - (ws[0] + ws[1] + 30) / 2;
  return (
    <>
      {labels.map((l, i) => {
        const on = i === active;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + (i ? ws[0] + 30 : 0), top: 128, width: ws[i], height: 84, borderRadius: 22, border: `8px solid ${GATE_COL[i]}`, background: on ? GATE_COL[i] : C.card, color: on ? '#fff' : GATE_COL[i], opacity: ease(f, a, 10) * (on ? 1 : 0.45), boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
            {l}
          </div>
        );
      })}
    </>
  );
};
/** The two neighbour boxes x and x-1. */
const Boxes: React.FC<{ at: number; y?: number }> = ({ at: a, y = 225 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[[700, 'x'], [1220, 'x-1']].map(([cx, t]) => (
        <div key={t} style={{ position: 'absolute', left: Number(cx) - 150, top: y, width: 300, height: 100, borderRadius: 28, background: C.card, border: `7px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.1)', ...fadeUp(f, a) }}>
          <Tex tex={String(t)} size={72} />
        </div>
      ))}
    </>
  );
};
/** Three dashed slots (the three factors a gate needs); `fill[k]` = frame the k-th fills. */
const Slots: React.FC<{ y: number; label: string; color: string; at: number; end?: number; fillEnd?: number; fill?: number[] }> = ({ y, label, color, at: a, end = INF, fillEnd = end, fill = [] }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ opacity: ease(f, a, 10) * (1 - ease(f, end - 8, 8)) }}>
      {[-1, 0, 1].map((k, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 960 + k * 130 - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', border: `5px dashed ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color, opacity: 0.4 }}>{label}</div>
          {fill[i] !== undefined && <Token x={960 + k * 130} y={y} at={fill[i]} end={fillEnd} label={label} size={100} color={color} />}
        </div>
      ))}
    </div>
  );
};
/** x with some prime tokens, an arrow, x squared with twice as many (+ optional red empty slot). */
const TokLine: React.FC<{ y: number; n: number; starts: number[]; starts2: number[]; color: string; label: string; red?: number; end?: number }> = ({ y, n, starts, starts2, color, label, red, end = INF }) => {
  const f = useCurrentFrame();
  const ts = 78;
  const x2 = 340 + n * ts;
  return (
    <>
      <TX x={110} y={y - 16} at={starts[0]} end={end} tex="x" size={72} />
      {starts.map((s, i) => <Token key={`a${i}`} x={210 + i * ts + ts / 2} y={y + 34} at={s} end={end} label={label} size={70} color={color} />)}
      <TX x={x2 - 122} y={y - 12} at={starts2[0]} end={end} tex="\to" size={64} color={C.muted} />
      <TX x={x2 - 24} y={y - 16} at={starts2[0]} end={end} tex="x^2" size={72} />
      {starts2.map((s, i) => <Token key={`b${i}`} x={x2 + 90 + i * ts + ts / 2} y={y + 34} at={s} end={end} label={label} size={70} color={color} />)}
      {red !== undefined && f >= red && (
        <div style={{ position: 'absolute', left: x2 + 90 + starts2.length * ts + 4, top: y + 34 - 35, width: 70, height: 70, borderRadius: '50%', border: `5px dashed ${C.red}`, boxSizing: 'border-box', opacity: ease(f, red, 8) * (1 - ease(f, end - 8, 8)) }} />
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  return (
    <>
      <div style={{ position: 'absolute', left: 660, top: 130, width: 600, height: 220, background: C.card, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: C.violet, opacity: ease(f, 0, 6) }}>376</div>
      <EqSplit x={960} y={385} center size={90} parts={[[T`376^3`, w(0, 'cube')], [T`{}-376^2`, w(0, 'subtract')]]} />
      <EqSplit x={960} y={515} center size={110} parts={[[T`=53{,}016{,}`, w(1, "it's")], [T`\textcolor{#0cc281}{000}`, w(1, 'thousand', 0, -10)]]} />
      <LB x={960} y={662} w={1200} align="center" at={w(1, 'one thousand')} size={64} color={C.primary} weight={900}>53,016 × 1000</LB>
      <LB x={960} y={745} w={1400} align="center" at={w(1, 'how')} size={64} color={C.ink} weight={900}>how many others?</LB>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  const cue = (p: string) => wf(s, 2, p);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 330, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '40px 60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28, fontSize: 54, fontWeight: 700, opacity: ease(f, 4, 10) }}>
        <div style={row}>For how many integers <Mark on={L(0, 0.15)}><Tex tex="x" size={56} /></Mark> with <Mark on={wf(s, 0, 'from')}><Tex tex={T`0\le x\le 999`} size={56} /></Mark>,</div>
        <div style={row}>is <Mark on={L(1, 0.05)}><Tex tex={T`x^3-x^2`} size={60} /></Mark> <Mark on={wf(s, 1, 'divisible')}>divisible by 1000?</Mark></div>
      </div>
      <ChoiceRow x={560} y={540} start={(i) => 6 + i * 3} mark={(i) => cue(['four', 'six', 'nine', 'twelve', 'eighteen'][i])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const sh = 1 - 0.55 * ease(f, w(1, 'let\'s'), 16);
  return (
    <>
      <QRows y={120} ex={w(0, 'zero', 0, 0)} />
      <ChoiceRow x={120} y={360} start={() => 20} />
      <EqSplit x={960} y={500} center size={72} parts={[[T`0^3-0^2=0`, w(0, 'it gives')], [T`=0\times1000`, w(0, 'is a multiple', 0, 0)]]} />
      <Tick x={1470} y={500} at={w(0, 'thousand')} size={80} />
      <div style={{ position: 'absolute', left: 120, top: 650, width: 1500, transformOrigin: '0 0', transform: `scale(${sh})`, display: 'flex', gap: 24, alignItems: 'center', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, w(1, 'one'), 10) * (1 - ease(f, w(1, 'way', 0, 20), 12)) }}>
        {['0', '1', '2', '3', '…', '999'].map((t, i) => <span key={i} style={{ background: C.card, borderRadius: 18, padding: '4px 26px', boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>{t}</span>)}
      </div>
      <LB x={120} y={790} at={w(1, 'tests')} end={w(1, 'let\'s')} size={56} color={C.red} weight={900}>1000 tests by hand?</LB>
      <LB x={560} y={680} at={w(1, 'smarter')} size={64} color={C.violet} weight={900}>a smarter way</LB>
    </>
  );
};

const makePause = (rows: React.ReactNode[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 140 + i * 120, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>{p}</div>
      ))}
      {showChoices && <ChoiceRow x={120} y={460} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const SolFactor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const boxAt = w(0, 'one', 0, 0, 1);
  return (
    <>
      <TX x={160} y={140} at={4} size={84} tex={T`\textcolor{#0cc281}{x^3}\,-\,\textcolor{#7b61ff}{x^2}`} style={{ opacity: ease(f, 4, 12) * (1 - 0.45 * ease(f, w(0, 'pull'), 10)) }} />
      <EqSplit x={160} y={290} size={84} parts={[[T`x^2`, w(0, 'x squared', 0, 0, 1)], [T`(x-1)`, w(0, 'x minus one')]]} />
      {f >= boxAt && <div style={{ position: 'absolute', left: 130, top: 272, width: 500, height: 150, border: `8px solid ${C.green}`, borderRadius: 26, boxSizing: 'border-box', opacity: ease(f, boxAt, 10), transform: `scale(${Math.min(1.04, pop(f, boxAt))})`, transformOrigin: '0 50%' }} />}
      <EqSplit x={160} y={515} size={72} parts={[[T`10^3-10^2`, w(1, 'x')], [T`=1000-100`, w(1, 'one thousand')], [T`=900`, w(1, 'nine hundred')]]} />
      <EqSplit x={160} y={632} size={72} parts={[[T`10^2\times9`, w(1, 'one hundred times', 0, 0)], [T`=900`, w(1, 'matches')]]} />
      <Tick x={800} y={637} at={w(1, 'matches')} size={84} />
      <LB x={160} y={440} w={900} at={w(1, 'check')} size={48} color={C.muted}>Check x = 10</LB>
    </>
  );
};

const SolSplit: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const l0 = 1 - ease(f, w(1, 'a'), 10);
  return (
    <>
      <div style={{ opacity: l0 }}>
        <EqSplit x={960} y={125} center size={96} parts={[[T`1000=`, w(0, 'split')], [T`8\times125`, w(0, 'eight')]]} />
        <EqSplit x={620} y={290} center size={64} parts={[[T`8=2\times2\times2`, w(0, 'three twos')]]} />
        <EqSplit x={1300} y={290} center size={64} parts={[[T`125=5\times5\times5`, w(0, 'three fives')]]} />
      </div>
      <Machine cy={440} at={w(1, 'a')} ats={[w(1, 'eight'), w(1, 'one hundred twenty-five')]} exprTex={EXPR} exprAt={w(1, 'a')} exprY={160} andAt={w(1, 'and')} />
      <LB x={960} y={700} w={1500} align="center" at={w(1, 'passing')} size={52} color={VD} weight={900}>no shared prime, so passing both is enough</LB>
    </>
  );
};

const SolEight: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const hopA = w(0, 'exactly'), hopB = w(0, 'even');
  const hp = ease(f, hopA, 16);
  const bx = 700 + 520 * hp;
  const hop = -Math.sin(Math.PI * hp) * 34;
  const l1 = at(s, 1), l2 = at(s, 2), l3 = at(s, 3), l4 = at(s, 4), l5 = at(s, 5);
  const e2 = w(4, 'one factor', 0, -6);
  const slotsEnd = l4;
  const rowsEnd = l5;
  return (
    <>
      <MiniGates active={0} at={2} />
      <Boxes at={4} />
      <Pill x={bx - 100} y={336 + hop} w={200} h={66} at={w(0, 'neighbors')} end={l1} bg={C.violet} size={52}>even</Pill>
      <Pill x={700 - 230} y={336} w={460} h={66} at={w(1, 'odd')} end={l2} bg="#9aa2b5" size={48}>the odd one: no 2s</Pill>
      <Slots y={474} label="2" color={C.primary} at={w(1, 'three')} end={slotsEnd} fillEnd={l3} fill={[w(2, 'multiple'), w(2, 'multiple', 0, 8), w(2, 'multiple', 0, 16)]} />
      {/* x odd */}
      <Pill x={100} y={545} w={300} h={70} at={l2} end={l3} bg={C.green} size={52}>x odd</Pill>
      <TX x={960} y={545} center w={700} at={w(2, 'x', 0, 0, 1) + 8} end={l3} tex={T`x-1\text{ holds all three}`} size={56} color={C.ink} />
      <TX x={1200} y={735} at={w(2, 'remainder')} end={l3} tex={T`x=9:\;9-1=8`} size={64} color={C.ink} />
      {/* x even */}
      <Pill x={100} y={545} w={300} h={70} at={l3} end={l4} bg={C.amber} size={52}>x even</Pill>
      <TX x={470} y={540} at={w(3, 'squared')} end={l4} tex={T`x^2=x\times x`} size={72} />
      <LB x={1150} y={555} at={w(3, 'doubles')} end={l4} size={52} color={C.ink} weight={900}>twice as many 2s</LB>
      {/* tokens */}
      <TokLine y={540} n={2} color={C.violet} label="2" starts={[w(4, 'two'), w(4, 'two', 0, 6)]} starts2={[w(4, 'four'), w(4, 'four', 0, 6), w(4, 'four', 0, 12), w(4, 'four', 0, 18)]} end={rowsEnd} />
      <Pill x={1000} y={528} w={440} h={80} at={w(4, 'plenty')} end={rowsEnd} bg={C.green} size={52}>✓ plenty</Pill>
      <TokLine y={650} n={1} color={C.violet} label="2" starts={[w(4, 'one', 0, 0, 0)]} starts2={[w(4, 'two', 0, 0, 1), w(4, 'two', 0, 8, 1)]} red={w(4, 'two', 0, 16, 1)} end={rowsEnd} />
      <Pill x={1000} y={638} w={440} h={80} at={w(4, 'short')} end={rowsEnd} bg={C.red} size={52}>✗ one short</Pill>
      {/* x multiple of 4 */}
      <Pill x={100} y={545} w={560} h={80} at={w(5, 'multiple')} bg={C.violet} size={52}>x is a multiple of 4</Pill>
      <LB x={330} y={750} w={420} at={w(2, 'remainder')} size={48} color={C.ink}>remainder ÷ 8</LB>
      <ChipRow cx={960} y={730} slots={[
        { v: '0', at: w(5, 'zero') },
        { v: '1', at: w(2, 'remainder', 0, 12) },
        { v: '4', at: w(5, 'four'), glow: true },
      ]} />
    </>
  );
};

const SolBig: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const l1 = at(s, 1), l2 = at(s, 2), l3 = at(s, 3);
  const both = w(0, 'both');
  return (
    <>
      <MiniGates active={1} at={2} />
      <Boxes at={4} />
      <Slots y={474} label="5" color={C.violet} at={w(0, 'three')} end={l3} fillEnd={l2} fill={[w(1, 'all'), w(1, 'all', 0, 8), w(1, 'all', 0, 16)]} />
      <Pill x={600} y={336} w={200} h={66} at={w(0, 'neighbors')} end={l1} bg={C.violet} size={52}>×5</Pill>
      <Pill x={1120} y={336} w={200} h={66} at={both} end={l1} bg="#fff" color={C.red} border={C.red} size={52}>×5 ✗</Pill>
      <LB x={960} y={341} w={300} align="center" at={w(0, 'multiples')} end={l1} size={48} color={C.red} weight={900}>never both</LB>
      {/* x not a multiple of 5 */}
      <Pill x={100} y={545} w={780} h={80} at={l1} end={l2} bg={C.green} size={52}>x is not a multiple of 5</Pill>
      <Pill x={1000} y={545} w={640} h={80} at={w(1, 'remainder')} end={l2} bg={C.violet} size={52}>remainder 1 (÷ 125)</Pill>
      {/* x multiple of 5 */}
      <Pill x={100} y={545} w={680} h={80} at={l2} end={l3} bg={C.amber} size={52}>x is a multiple of 5</Pill>
      <TX x={880} y={540} at={w(2, 'squared')} end={l3} tex={T`x^2=x\times x`} size={72} />
      <LB x={1340} y={555} w={560} at={w(2, 'doubles')} end={l3} size={52} color={C.ink} weight={900}>doubles again</LB>
      {/* the counts */}
      <TokLine y={510} n={1} color={C.violet} label="5" starts={[w(3, 'one')]} starts2={[w(3, 'two'), w(3, 'two', 0, 8)]} red={w(3, 'two', 0, 16)} end={INF} />
      <Pill x={1000} y={498} w={440} h={80} at={w(3, 'short')} bg={C.red} size={52}>✗ one short</Pill>
      <TokLine y={610} n={2} color={C.violet} label="5" starts={[w(3, 'two', 0, 0, 1), w(3, 'two', 0, 6, 1)]} starts2={[w(3, 'four'), w(3, 'four', 0, 6), w(3, 'four', 0, 12), w(3, 'four', 0, 18)]} />
      <Pill x={1000} y={598} w={440} h={80} at={w(3, 'four')} bg={C.green} size={52}>✓ enough</Pill>
      <Pill x={560} y={705} w={800} h={90} at={w(3, 'twenty-five')} bg={C.violet} size={56}>x is a multiple of 25</Pill>
    </>
  );
};

const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const GX0 = 90, CW = 120, HY = 225, RY = (r: number) => 305 + r * 70;
  const A = range(40).map((i) => 25 * i); // row r, column c = 200r + 25c = 25(8r + c)
  const passCol = [0, 1, 4];
  const passAt = [w(2, 'zero', 0, 0, 1), w(2, 'one'), w(2, 'four')];
  const hdrAt = (c: number) => w(1, 'goes up') + c * 3;
  const cellA = (i: number) => w(0, 'multiples') + i * 1.6;
  const bY = (i: number) => 300 + i * 66;
  const B = range(8).map((i) => 1 + 125 * i);
  const remB = [1, 6, 3, 0, 5, 2, 7, 4];
  const remWords = ['one', 'six', 'three', 'zero', 'five', 'two', 'seven', 'four'];
  const winners = [0, 3, 7];
  const winAt = [w(6, 'one'), w(6, 'three hundred'), w(6, 'eight hundred')];
  const pulse = f >= w(7, 'opening') ? 1 + 0.05 * Math.sin((f - w(7, 'opening')) / 3) * (1 - ease(f, w(7, 'opening'), 40)) : 1;
  const col = (c: number) => passCol.indexOf(c);
  return (
    <>
      <LB x={GX0} y={150} at={4} end={hdrAt(0) - 8} w={900} size={56} color={VD} weight={900}>what passes gate 125?</LB>
      <LB x={GX0} y={150} at={hdrAt(0) - 8} w={600} size={48} color={C.muted}>remainder ÷ 8</LB>
      {range(8).map((c) => (
        <div key={`h${c}`} style={{ position: 'absolute', left: GX0 + c * CW, top: HY, width: CW - 6, height: 70, borderRadius: 14, background: col(c) >= 0 && f >= passAt[col(c)] ? C.green : '#e1e5f0', color: col(c) >= 0 && f >= passAt[col(c)] ? '#fff' : C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, hdrAt(c), 8), transform: col(c) >= 0 && f >= passAt[col(c)] ? `scale(${Math.min(1.08, pop(f, passAt[col(c)]))})` : undefined }}>{c}</div>
      ))}
      {A.map((n, i) => {
        const r = Math.floor(i / 8), c = i % 8;
        const on = col(c) >= 0 && f >= passAt[col(c)];
        return (
          <div key={i} style={{ position: 'absolute', left: GX0 + c * CW, top: RY(r), width: CW - 6, height: 64, borderRadius: 14, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.1)', opacity: ease(f, cellA(i), 8), transform: on ? `scale(${Math.min(1.06, pop(f, passAt[col(c)]))})` : undefined }}>{n}</div>
        );
      })}
      <LB x={GX0} y={665} at={w(0, 'forty')} end={L(1)} size={56} color={C.ink} weight={900}>40 numbers</LB>
      <TX x={GX0} y={660} at={w(1, 'adds')} end={L(2)} tex={T`+25=3\times8+1`} size={64} color={VD} />
      <LB x={1500} y={430} w={370} at={w(4, 'eight')} size={48} color={C.ink} weight={900}>8 numbers,<br />none a multiple<br />of 25</LB>
      <EqSplit x={GX0} y={740} size={64} parts={[[T`5\times3=`, w(3, 'five', 0, 0, 1)], [T`15`, w(3, 'fifteen')]]} end={w(7, 'fifteen', 0, 0)} />
      <EqSplit x={GX0} y={740} size={64} parts={[[T`15+3=`, w(7, 'fifteen')], [T`18`, w(7, 'eighteen')]]} lastColor={C.green} />
      {/* right panel */}
      <TX x={1180} y={150} at={w(4, 'more')} tex={T`125k+1`} size={64} color={VD} />
      <LB x={1360} y={230} w={460} at={w(5, 'remainders')} size={48} color={C.muted}>÷ 8</LB>
      {B.map((n, i) => {
        const a = w(4, 'there', 0, 0) + i * 5;
        const win = winners.includes(i);
        const wa = win ? winAt[winners.indexOf(i)] : INF;
        const on = f >= wa;
        const sc = i === 3 ? pulse : 1;
        return (
          <div key={i} style={{ transform: `scale(${sc})`, transformOrigin: '1180px 0', position: 'absolute', inset: 0 }}>
            <div style={{ position: 'absolute', left: 1180, top: bY(i), width: 160, height: 60, borderRadius: 14, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.1)', opacity: ease(f, a, 8) }}>{n}</div>
            <div style={{ position: 'absolute', left: 1360, top: bY(i), width: 100, height: 60, borderRadius: 14, background: on ? C.green : '#e1e5f0', color: on ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, w(5, remWords[i]) - 2 * 0, 8) }}>{remB[i]}</div>
          </div>
        );
      })}
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene: s }) => {
  const a = wf(s, 0, 'eighteen');
  const end = lineEnd(s, 0);
  return (
    <>
      <ChoiceRow x={560} y={260} start={() => 2} hl={4} hlAt={a} />
      <Pill x={620} y={460} w={680} h={190} at={a} bg={C.green} size={120}>18 · E</Pill>
      <Chime at={end} />
      <Confetti x={960} y={520} start={end} seed={7} />
    </>
  );
};

const SolPrints: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const l1 = at(s, 1), l2 = at(s, 2), l3 = at(s, 3);
  const mach = 1 - ease(f, l1 + 24, 10);
  const fp = ease(f, w(1, 'give', 0, 20), 10) * (1 - ease(f, l2, 10));
  const two = ease(f, l2, 10) * (1 - ease(f, l3, 10));
  const fin = ease(f, l3, 10);
  const box = (x: number, y: number, v: string, a: number, size = 150, col = C.violet) => (
    <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: 30, border: `8px solid ${col}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: col, opacity: ease(f, a, 8), transform: `scale(${Math.min(1.06, pop(f, a))})` }}>{v}</div>
  );
  return (
    <>
      <Machine opacity={mach} cy={440} at={2} exprTex={EXPR} exprAt={2} exprY={160} />
      <div style={{ opacity: fp }}>
        <LB x={960} y={140} w={800} align="center" at={w(1, 'fingerprint')} size={56} color={VD} weight={900}>a fingerprint</LB>
        <TX x={130} y={345} at={w(1, 'its')} tex={T`376\to`} size={92} />
        {GX.map((x, i) => (
          <div key={i}>
            <TX x={x} y={255} center w={400} at={w(1, i ? 'one hundred twenty-five' : 'eight', 0, -20)} tex={T`\div ${['8', '125'][i]}`} size={64} color={C.muted} />
            {box(x, 340, ['0', '1'][i], w(1, i ? 'one hundred twenty-five' : 'eight', 0, 4))}
            <TX x={x} y={535} center w={560} at={w(1, i ? 'one hundred twenty-five' : 'eight', 0, 10)} tex={['376=47\\times8+0', '376=3\\times125+1'][i]} size={56} />
          </div>
        ))}
      </div>
      <div style={{ opacity: two }}>
        {['a', 'b'].map((l, r) => (
          <div key={l}>
            <TX x={330} y={172 + r * 140} center w={120} at={l2 + 4 + r * 4} tex={l} size={80} />
            {GX.map((x, i) => box(x, 170 + r * 140, ['0', '1'][i], l2 + 6 + r * 6 + i * 3, 110))}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 150, top: 470, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, w(2, 'their')) }}>
          <Tex tex="b-a" size={56} /> is a multiple of 8 and 125, so of 1000
        </div>
        <TX x={260} y={590} at={w(2, 'one thousand', 0, 0)} tex={T`0<b-a<1000`} size={68} />
        <Pill x={780} y={590} w={940} h={84} at={w(2, 'too')} bg={C.red} size={48}>✗ a multiple of 1000 is too big</Pill>
      </div>
      <div style={{ opacity: fin }}>
        <EqSplit x={960} y={160} center size={104} parts={[[T`8\times125=`, l3 + 4], [T`1000`, w(3, 'thousand')]]} />
        <LB x={960} y={340} w={1600} align="center" at={w(3, 'fingerprints')} size={60} color={C.ink}>1000 fingerprints for 1000 numbers</LB>
        <Pill x={480} y={470} w={960} h={100} at={w(3, 'each')} bg={C.green} size={56}>each shows up exactly once</Pill>
      </div>
    </>
  );
};

const SolMultiply: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const CY = 330, CS = 100, CG = 12;
  const g8 = [['0', w(0, 'zero')], ['1', w(0, 'one')], ['4', w(0, 'four')]] as [string, number][];
  const g125 = [['0', w(1, 'zero')], ['25', w(1, 'twenty-five')], ['50', w(1, 'fifty')], ['75', w(1, 'seventy-five')], ['100', w(1, 'one hundred')], ['1', w(1, 'also one', 1)]] as [string, number][];
  const ring = (x: number, a: number) => (
    f >= a ? <div style={{ position: 'absolute', left: x - 10, top: CY - 10, width: CS + 20, height: CS + 20, borderRadius: 34, border: `7px solid ${VD}`, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, pop(f, a))})`, opacity: 1 - 0.6 * ease(f, L(3, 0), 10) }} /> : null
  );
  const x8 = GX[0] - (3 * CS + 2 * CG) / 2;
  const x125 = GX[1] - (6 * CS + 5 * CG) / 2;
  return (
    <>
      <Machine cy={230} gw={220} gh={140} at={2} chipDy={30} chips={[
        g8.map(([v, a]) => ({ v, at: a })),
        g125.map(([v, a], i) => ({ v, at: a, color: i === 5 ? C.amber : undefined })),
      ]} />
      <TX x={GX[0]} y={425} center w={240} at={w(0, 'three')} tex="3" size={96} color={GATE_COL[0]} />
      <TX x={GX[1]} y={425} center w={240} at={w(1, 'six')} tex="6" size={96} color={GATE_COL[1]} />
      {ring(x8, w(2, 'one'))}
      {ring(x125 + 5 * (CS + CG), w(2, 'one', 0, 6))}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 615, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, fontSize: 52, fontWeight: 900, color: VD, whiteSpace: 'nowrap', opacity: ease(f, w(2, 'matches', 0, -30), 12) * (1 - ease(f, L(3, 0), 10)) }}>
        <Tex tex={T`(0,\,1)\;\to\;376`} size={72} color={VD} />
      </div>
      <LB x={960} y={550} w={1200} align="center" at={w(2, 'winner')} end={L(3)} size={52} color={VD} weight={900}>one pick from each gate</LB>
      <EqSplit x={960} y={530} center size={104} parts={[[T`3\times6=`, L(3, 0.0)], [T`18`, w(3, 'eighteen')]]} />
      <Pill x={740} y={678} w={440} h={72} at={w(3, 'same')} bg={C.green} size={48}>✓ same answer</Pill>
      <div style={{ position: 'absolute', left: 280, top: 760, width: 1360, height: 72, borderRadius: 28, background: C.violetSoft, border: `5px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: VD, ...fadeUp(f, w(4, 'when', 0, 0, 1)) }}>
        pick it when each gate is quick to count
      </div>
    </>
  );
};

const TrapCard: React.FC<{ y: number; h: number; at: number; tex: string; children: React.ReactNode }> = ({ y, h, at: a, tex, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: y, width: 1760, height: h, borderRadius: 30, border: `6px solid ${C.red}`, background: C.card, boxSizing: 'border-box', boxShadow: '0 8px 22px rgba(30,40,80,0.1)', opacity: ease(f, a, 10) }} />
      <div style={{ position: 'absolute', left: 110, top: y + 16, opacity: ease(f, a, 10) }}><Tex tex={tex} size={64} /></div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const X = 80;
  const Y = [126, 338, 550, 690];
  const lab = (x: number, y: number, t: string, a: number) => <LB x={x} y={y} at={a} size={48} color={C.ink} weight={900} w={150}>{t}</LB>;
  const cy = 12;
  const r2 = 116;
  const cross = f >= L(3, 0.0);
  return (
    <>
      <TrapCard y={Y[0]} h={200} at={L(0, 0.0)} tex={T`\textcolor{#ef4343}{12}=2\times6`}>
        {lab(X + 470, Y[0] + cy + 20, '÷ 8:', w(0, 'six'))}
        <ChipRow x0={X + 620} y={Y[0] + cy} size={90} slots={[
          { v: '0', at: w(0, 'six') }, { v: '1', at: w(0, 'six', 0, 6) }, { v: '4', at: INF, miss: w(0, 'four') },
        ]} />
        <TX x={X + 30} y={Y[0] + r2 - 4} at={w(1, 'x')} tex={T`100=12\times8+4`} size={56} />
        <TX x={X + 610} y={Y[0] + r2 - 4} at={w(1, 'the')} tex={T`100^2\times99=990{,}000=990\times1000`} size={56} />
        <Tick x={X + 1640} y={Y[0] + r2 - 4} at={w(1, 'works')} size={70} />
      </TrapCard>
      <TrapCard y={Y[1]} h={200} at={L(2, 0.0)} tex={T`\textcolor{#ef4343}{6}=3\times2`}>
        {lab(X + 470, Y[1] + cy + 20, '÷ 125:', w(2, 'two'))}
        <ChipRow x0={X + 680} y={Y[1] + cy} size={90} slots={[{ v: '0', at: w(2, 'two') }, { v: '1', at: w(2, 'two', 0, 6) }]} />
        <LB x={X + 30} y={Y[1] + r2} w={500} at={w(2, 'x itself')} color={cross ? C.red : C.ink} style={{ textDecoration: cross ? 'line-through' : undefined, textDecorationThickness: 5 }}>x a multiple of 125</LB>
        <LB x={X + 540} y={Y[1] + r2} w={500} at={w(3, 'squared')} color={C.ink}>x² a multiple of 125</LB>
        <Tick x={X + 1015} y={Y[1] + r2 - 4} at={w(3, 'squared', 0, 12)} size={70} />
        <TX x={X + 1125} y={Y[1] + r2 - 4} at={w(3, 'twenty-five squared')} tex={T`25^2=625=5\times125`} size={56} />
      </TrapCard>
      <TrapCard y={Y[2]} h={128} at={L(4, 0.0)} tex={T`\textcolor{#ef4343}{9}=3\times3`}>
        {lab(X + 470, Y[2] + cy + 20, '÷ 125:', w(4, 'twenty-five'))}
        <ChipRow x0={X + 680} y={Y[2] + 14} size={100} slots={[
          { v: '0', at: w(4, 'twenty-five') }, { v: '1', at: w(4, 'twenty-five', 0, 5) }, { v: '25', at: w(4, 'twenty-five', 0, 10) },
          { v: '50', at: INF, miss: w(4, 'fifty') }, { v: '75', at: INF, miss: w(4, 'fifty', 0, 12) }, { v: '100', at: INF, miss: w(4, 'rest') },
        ]} />
      </TrapCard>
      <TrapCard y={Y[3]} h={128} at={L(5, 0.0)} tex={T`\textcolor{#ef4343}{4}=2\times2`}>
        {lab(X + 470, Y[3] + cy + 20, '÷ 8:', w(5, 'zero'))}
        <ChipRow x0={X + 620} y={Y[3] + 18} size={90} slots={[{ v: '0', at: w(5, 'zero') }, { v: '1', at: w(5, 'one') }]} />
        {lab(X + 900, Y[3] + cy + 20, '÷ 125:', w(5, 'each'))}
        <ChipRow x0={X + 1110} y={Y[3] + 18} size={90} slots={[{ v: '0', at: w(5, 'each', 0, 4) }, { v: '1', at: w(5, 'each', 0, 10) }]} />
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const flash = f >= w(0, 'plus');
  const pulse = flash ? 1 + 0.06 * Math.max(0, Math.sin((f - w(0, 'plus')) / 3)) * (1 - ease(f, w(0, 'plus'), 40)) : 1;
  return (
    <>
      <LB x={960} y={130} w={900} align="center" at={4} size={48} color={C.muted}>was <span style={{ whiteSpace: 'nowrap' }}>x³ − x²</span></LB>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`, ...fadeUp(f, 6) }}>
        <Tex tex={flash ? T`x^3\mathbin{\textcolor{#ef4343}{+}}x^2` : T`x^3-x^2`} size={120} />
      </div>
      <TX x={960} y={470} center w={1400} at={w(1, 'zero')} tex={T`0\le x\le399`} size={80} />
      <LB x={960} y={620} w={1600} align="center" at={w(1, 'divisible')} size={64} color={C.ink}>divisible by 400?</LB>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const end = lineEnd(s, 5);
  const row = (x: number, y: number, a: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x - 380, width: 760, top: y, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: C.ink, ...fadeUp(f, a) }}>{children}</div>
  );
  return (
    <>
      <TX x={GX[0]} y={122} center w={700} at={4} tex={T`x^2(x+1)`} size={80} />
      <TX x={GX[1]} y={132} center w={700} at={w(0, 'four hundred')} tex={T`400=16\times25`} size={64} />
      <Machine cy={293} gw={260} gh={90} labels={['16', '25']} at={w(1, 'gate')} ats={[w(1, 'sixteen'), w(3, 'twenty-five')]} lines={false} chipDy={242} chips={[
        [['0', 'zero'], ['4', 'four'], ['8', 'eight'], ['12', 'twelve'], ['15', 'fifteen']].map(([v, p]) => ({ v, at: w(2, p) })),
        [['0', 'zero'], ['5', 'five'], ['10', 'ten'], ['15', 'fifteen'], ['20', 'twenty'], ['24', 'twenty-four']].map(([v, p]) => ({ v, at: w(4, p) })),
      ]} />
      {row(GX[0], 345, w(1, 'gate'), <Tex tex={T`16=2\times2\times2\times2`} size={56} />)}
      {row(GX[0], 420, w(1, 'multiple', 0, 0), <><Tex tex="x" size={56} /> is a multiple of 4</>)}
      {row(GX[0], 490, w(1, 'plus'), <>or <Tex tex="x+1" size={56} /> is a multiple of 16</>)}
      {row(GX[1], 345, w(3, 'gate'), <Tex tex={T`25=5\times5`} size={56} />)}
      {row(GX[1], 420, w(3, 'multiple'), <><Tex tex="x" size={56} /> is a multiple of 5</>)}
      {row(GX[1], 490, w(3, 'plus'), <>or <Tex tex="x+1" size={56} /> is a multiple of 25</>)}
      <TX x={GX[0]} y={678} center w={240} at={w(2, 'five')} end={at(s, 5)} tex="5" size={96} color={GATE_COL[0]} />
      <TX x={GX[1]} y={678} center w={240} at={w(4, 'six')} end={at(s, 5)} tex="6" size={96} color={GATE_COL[1]} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 682, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, opacity: ease(f, L(5, 0), 10) }}>
        <Tex tex={T`\textcolor{#0cc281}{5}\times\textcolor{#7b61ff}{6}={}`} size={84} />
        <span style={{ display: 'inline-block', opacity: ease(f, w(5, 'thirty'), 6), transform: `scale(${Math.min(1.12, pop(f, w(5, 'thirty')))})` }}><Tex tex="30" size={100} color={C.green} /></span>
      </div>
      <Chime at={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const steps = ['Factor', 'Split into gates', 'Squaring doubles each prime’s count'];
  const cols = [C.primary, C.violet, C.amber];
  return (
    <>
      {steps.map((t, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 80 + i * 620, top: 300, width: 520, height: 340, borderRadius: 36, background: C.card, border: `8px solid ${cols[i]}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, textAlign: 'center', padding: 24, ...fadeUp(f, L(0, 0.1 + i * 0.25)) }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: cols[i], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.15 }}>{t}</div>
          </div>
          {i < 2 && <LB x={650 + i * 620} y={420} w={90} align="center" at={L(0, 0.2 + i * 0.25)} size={72} color={C.muted}>→</LB>}
        </div>
      ))}
      <SignOff start={at(s, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([
    <span key="a" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>For how many integers <Tex tex="x" size={56} /> with <Tex tex={T`0\le x\le999`} size={56} />,</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="x^3-x^2" size={64} /> divisible by 1000?</span>,
  ], true),
  'sol1-factor': SolFactor,
  'sol1-split': SolSplit,
  'sol1-eight': SolEight,
  'sol1-big': SolBig,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  'sol2-prints': SolPrints,
  'sol2-multiply': SolMultiply,
  traps: Traps,
  variant: Variant,
  try2: makePause([
    <span key="a" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>For how many <Tex tex="x" size={56} /> from 0 to 399</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Tex tex="x^3+x^2" size={72} /></span>,
    <span key="c">is it divisible by 400?</span>,
  ], false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 376 cubed minus 376 squared and its result, last three zeros in green. No factored form, no gates, no 18.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Else', 'Does', <span key="r" style={{ color: C.red }}>This?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '16px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`376^3-376^2`} size={78} />
      </div>
      <div style={{ background: C.card, borderRadius: 30, padding: '16px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`=53{,}016{,}\textcolor{#0cc281}{000}`} size={78} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
