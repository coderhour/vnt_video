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

export const SLUG = '2026-12-28-cube-minus-itself-thousand';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VD = '#5b3fe0';
const GATE_COL = [C.primary, C.violet];
const GX = [620, 1300];
const EXPR = String.raw`(n-1)\,n\,(n+1)`;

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

const CH = ['6', '12', '15', '24', '30'];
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
        For how many integers <Tex tex="n" size={56} /> with
        <Mark on={ex ?? INF}><Tex tex={T`1\le n\le1000`} size={58} /></Mark><span style={{ marginLeft: -14 }}>,</span>
      </div>
      <div style={{ position: 'absolute', left: x, top: y + 100, display: 'flex', alignItems: 'center', gap: 18, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 14) }}>
        is <Tex tex="n^3-n" size={64} /> divisible by 1000?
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
/** The three neighbour boxes n-1, n, n+1; the outer two can turn grey, `hl` = [frame, box] pairs, the latest one is lit. */
const Boxes: React.FC<{ at: number; y?: number; grey?: number; hl?: [number, number][] }> = ({ at: a, y = 225, grey = INF, hl = [] }) => {
  const f = useCurrentFrame();
  const lit = hl.filter(([from]) => f >= from).pop()?.[1];
  return (
    <>
      {[[660, 'n-1'], [960, 'n'], [1260, 'n+1']].map(([cx, t], i) => {
        const g = i !== 1 && f >= grey;
        const h = i === lit;
        return (
          <div key={t} style={{ position: 'absolute', left: Number(cx) - 130, top: y, width: 260, height: 100, borderRadius: 28, background: C.card, border: `7px solid ${g ? '#b8bfd0' : h ? C.green : C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.1)', ...fadeUp(f, a) }}>
            <Tex tex={String(t)} size={72} color={g ? '#9aa2b5' : undefined} />
          </div>
        );
      })}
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

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  return (
    <>
      <div style={{ position: 'absolute', left: 660, top: 130, width: 600, height: 220, background: C.card, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: C.violet, opacity: ease(f, 0, 6) }}>499</div>
      <EqSplit x={960} y={385} center size={90} parts={[[T`499^3`, w(0, 'cube')], [T`{}-499`, w(0, 'subtract')]]} />
      <EqSplit x={960} y={515} center size={110} parts={[[T`=124{,}251{,}`, w(1, "it's")], [T`\textcolor{#0cc281}{000}`, w(1, 'thousand', 0, -10)]]} />
      <LB x={960} y={662} w={1200} align="center" at={w(1, 'one thousand')} size={64} color={C.primary} weight={900}>124,251 × 1000</LB>
      <LB x={960} y={745} w={1400} align="center" at={w(1, 'thousand', 0, -10)} size={64} color={C.ink} weight={900}>how many others?</LB>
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
        <div style={row}>For how many integers <Mark on={L(0, 0.15)}><Tex tex="n" size={56} /></Mark> with <Mark on={wf(s, 0, 'from')}><Tex tex={T`1\le n\le 1000`} size={56} /></Mark><span style={{ marginLeft: -14 }}>,</span></div>
        <div style={row}>is <Mark on={L(1, 0.05)}><Tex tex={T`n^3-n`} size={60} /></Mark> <Mark on={wf(s, 1, 'divisible')}>divisible by 1000?</Mark></div>
      </div>
      <ChoiceRow x={521} y={540} start={(i) => 2 + i * 2} mark={(i) => cue(['six', 'twelve', 'fifteen', 'twenty-four', 'thirty'][i])} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const sh = 1 - 0.55 * ease(f, w(1, "let's"), 16);
  return (
    <>
      <QRows y={120} ex={w(0, 'one')} />
      <ChoiceRow x={120} y={360} start={() => 20} />
      <EqSplit x={960} y={500} center size={72} parts={[[T`1^3-1=`, w(0, 'it gives')], [T`0`, w(0, 'zero')], [T`=0\times1000`, w(0, 'is a multiple')]]} />
      <Tick x={1470} y={500} at={w(0, 'thousand')} size={80} />
      <div style={{ position: 'absolute', left: 120, top: 650, width: 1500, transformOrigin: '0 0', transform: `scale(${sh})`, display: 'flex', gap: 24, alignItems: 'center', fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, w(1, 'one'), 10) * (1 - ease(f, w(1, "let's"), 16)) }}>
        {['1', '2', '3', '4', '…', '1000'].map((t, i) => <span key={i} style={{ background: C.card, borderRadius: 18, padding: '4px 26px', boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>{t}</span>)}
      </div>
      <LB x={120} y={790} at={w(1, 'tests')} end={w(1, "let's")} size={56} color={C.red} weight={900}>1000 tests by hand?</LB>
      <LB x={560} y={760} at={w(1, 'smarter')} size={64} color={C.violet} weight={900}>a smarter way</LB>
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
  const boxAt = w(2, 'multiplied');
  return (
    <>
      <TX x={100} y={130} at={4} size={84} tex={T`n^3-n`} style={{ opacity: ease(f, 4, 12) * (1 - 0.45 * ease(f, w(0, 'pull'), 10)) }} />
      <EqSplit x={100} y={245} size={84} parts={[[T`=n`, w(0, 'n', 0, 0, 1)], [T`(n^2-1)`, w(0, 'times')]]} />
      <EqSplit x={100} y={360} size={84} parts={[[T`=n`, w(1, 'is')], [T`(n-1)`, w(1, 'n minus one')], [T`(n+1)`, w(1, 'plus')]]} />
      <EqSplit x={100} y={508} size={84} parts={[[T`=(n-1)`, w(2, 'n minus one')], [T`\,n\,`, w(2, 'n', 0, 0, 1)], [T`(n+1)`, w(2, 'plus')]]} />
      {f >= boxAt && <div style={{ position: 'absolute', left: 70, top: 492, width: 940, height: 152, border: `8px solid ${C.green}`, borderRadius: 26, boxSizing: 'border-box', opacity: ease(f, boxAt, 10), transform: `scale(${Math.min(1.04, pop(f, boxAt))})`, transformOrigin: '0 50%' }} />}
      <LB x={100} y={668} w={800} at={w(2, 'three')} size={56} color={VD} weight={900}>three in a row</LB>
      <LB x={1050} y={140} w={800} at={w(3, 'check')} size={56} color={C.muted}>Check n = 4</LB>
      <EqSplit x={1050} y={250} size={72} parts={[[T`4^3-4=`, w(3, 'equals', 0, 10)], [T`64-4=`, w(3, 'sixty four')], [T`60`, w(3, 'sixty', 0, 0, 1)]]} />
      <EqSplit x={1050} y={380} size={72} parts={[[T`3\times4\times5=`, w(3, 'three')], [T`60`, w(3, 'five')]]} />
      <Tick x={1700} y={385} at={w(3, 'matches')} size={84} />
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

const SolBig: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const l2 = at(s, 2), l3 = at(s, 3);
  const NX = (u: number) => 360 + u * 120, NY = 690;
  const slide = ease(f, w(1, 'three'), w(1, 'them') - w(1, 'three'));
  const wu = 1 + Math.round(slide * 8);
  const nlEnd = l2;
  const spot = (x: number, a: number, label: string) => (
    <>
      {f >= a && <div style={{ position: 'absolute', left: x - 34, top: NY - 34, width: 68, height: 68, borderRadius: '50%', background: C.green, transform: `scale(${Math.min(1.1, pop(f, a))})`, boxShadow: '0 5px 12px rgba(30,40,80,0.2)' }} />}
      <LB x={x} y={NY + 48} w={400} align="center" at={a} size={48} color={C.ink}>{label}</LB>
    </>
  );
  return (
    <>
      <MiniGates active={1} at={2} />
      <Boxes at={4} hl={[[w(2, 'single'), 1], [w(3, 'one below'), 2], [w(3, 'one above'), 0]]} />
      <Slots y={474} label="5" color={C.violet} at={w(0, 'three')} end={l3} fillEnd={l3} fill={[w(2, 'all'), w(2, 'all', 0, 8), w(2, 'all', 0, 16)]} />
      {/* L1: number line, marks 5 apart, a 3-wide window */}
      <div style={{ opacity: ease(f, w(1, 'five'), 10) * (1 - ease(f, nlEnd - 8, 8)) }}>
        <div style={{ position: 'absolute', left: NX(0), top: NY - 3, width: 1200, height: 6, background: C.line }} />
        {range(11).map((u) => <div key={u} style={{ position: 'absolute', left: NX(u) - 9, top: NY - 9, width: 18, height: 18, borderRadius: '50%', background: '#b8bfd0' }} />)}
        {[0, 5, 10].map((u) => (
          <div key={u}>
            <div style={{ position: 'absolute', left: NX(u) - 26, top: NY - 26, width: 52, height: 52, borderRadius: '50%', background: C.violet }} />
            <Text x={NX(u)} y={NY + 40} w={120} size={48} weight={900} color={C.ink} align="center">{String(u)}</Text>
          </div>
        ))}
        <div style={{ position: 'absolute', left: NX(0), top: 610, width: 600, height: 24, borderLeft: `6px solid ${C.violet}`, borderRight: `6px solid ${C.violet}`, borderBottom: `6px solid ${C.violet}`, boxSizing: 'border-box', opacity: ease(f, w(1, 'steps'), 10) }} />
        <LB x={NX(0) + 300} y={540} w={400} align="center" at={w(1, 'steps')} size={48} color={VD} weight={900}>5 apart</LB>
        {f >= w(1, 'three') && <div style={{ position: 'absolute', left: NX(wu) - 170, top: NY - 46, width: 340, height: 92, borderRadius: 30, border: `7px solid ${C.green}`, background: 'rgba(33,196,93,0.12)', boxSizing: 'border-box' }} />}
      </div>
      <Pill x={560} y={545} w={800} h={80} at={w(2, 'multiple')} end={l3} bg={C.violet} size={52}>multiple of 125</Pill>
      {/* L3: the multiple of 125 and its two neighbours */}
      <div style={{ position: 'absolute', left: NX(0), top: NY - 3, width: 1200, height: 6, background: C.line, opacity: ease(f, l3, 10) }} />
      {spot(560, w(3, 'one below'), 'one below')}
      {spot(960, w(3, 'multiple'), 'multiple of 125')}
      {spot(1360, w(3, 'one above'), 'one above')}
    </>
  );
};

const SolEight: SceneComponent = ({ scene: s }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const l1 = at(s, 1), l2 = at(s, 2), l3 = at(s, 3), l4 = at(s, 4);
  return (
    <>
      <MiniGates active={0} at={2} />
      <Boxes at={4} grey={w(3, 'odd')} />
      <Pill x={560} y={336} w={200} h={66} at={w(0, 'even')} end={l1} bg={C.violet} size={52}>even</Pill>
      <Pill x={1160} y={336} w={200} h={66} at={w(0, 'even')} end={l1} bg={C.violet} size={52}>even</Pill>
      <Pill x={560} y={336} w={200} h={66} at={w(3, 'odd')} bg="#9aa2b5" size={52}>odd</Pill>
      <Pill x={1160} y={336} w={200} h={66} at={w(3, 'odd')} bg="#9aa2b5" size={52}>odd</Pill>
      <Slots y={474} label="2" color={C.primary} at={w(0, 'eight')} end={l3} fillEnd={l3} fill={[w(2, 'two'), w(2, 'two', 0, 8), w(2, 'one more')]} />
      <Slots y={474} label="2" color={C.primary} at={l3} fill={[w(4, 'all'), w(4, 'all', 0, 8), w(4, 'all', 0, 16)]} />
      <Pill x={100} y={545} w={300} h={70} at={w(0, 'odd')} end={l3} bg={C.green} size={52}>n odd</Pill>
      <Pill x={100} y={545} w={300} h={70} at={l3} bg={C.amber} size={52}>n even</Pill>
      <Pill x={440} y={545} w={760} h={70} at={w(4, 'multiple')} bg={C.violet} size={52}>n is a multiple of 8</Pill>
      {/* L1: 4, 5, 6 */}
      <TX x={960} y={660} center w={500} at={w(1, 'like')} end={l3} tex={T`4,\;5,\;6`} size={72} />
      <LB x={1150} y={675} w={400} at={w(1, 'like')} end={l3} size={48} color={C.muted}>n = 5</LB>
      <Pill x={650} y={772} w={420} h={66} at={w(1, 'multiple')} end={l3} bg={C.violet} size={48}>multiple of 4</Pill>
      {/* L2 */}
      <TX x={100} y={660} at={w(2, 'two')} end={l3} tex={T`4=2\times2`} size={72} />
      <TX x={1350} y={660} at={w(2, 'other')} end={l3} tex={T`6=2\times3`} size={72} />
      <LB x={1100} y={758} w={700} at={w(2, 'every')} end={l3} size={52} color={C.green} weight={900}>every odd n passes</LB>
      <Tick x={1730} y={745} at={w(2, 'passes')} end={l3} size={80} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const CX = (c: number) => 400 + 190 * c, RY = [190, 330, 470], CWD = 150, CHT = 80;
  const GREY = '#e1e5f0';
  type Cell = { v: number; r: number; c: number; a: number };
  const cells: Cell[] = [];
  range(8).forEach((c) => {
    cells.push({ v: 125 * (c + 1), r: 1, c, a: w(0, 'up') + c * 6 });
    cells.push({ v: 125 * (c + 1) - 1, r: 0, c, a: w(1, 'before') + c * 4 });
    cells.push({ v: 125 * (c + 1) + 1, r: 2, c, a: w(1, 'after') + c * 4 });
  });
  const odd = [1, ...cells.map((q) => q.v).filter((v) => v % 2 && v !== 1001)].sort((a, b) => a - b);
  const even = cells.map((q) => q.v).filter((v) => v % 2 === 0).sort((a, b) => a - b);
  const oddAt = (v: number) => w(3, 'odd') + odd.indexOf(v) * 3;
  const remAt = (v: number) => w(4, 'even') + even.indexOf(v) * 3;
  const zeroAt: Record<number, number> = { 376: w(4, 'seventy-six'), 624: w(4, 'six hundred'), 1000: w(4, 'one thousand') };
  const greyAt = w(4, 'only');
  const cellStyle = (x: number, y: number, bg: string, color: string, o: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', left: x - CWD / 2, top: y, width: CWD, height: CHT, borderRadius: 16, background: bg, color, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.1)', opacity: o, ...extra });
  const strike = w(1, 'one thousand one'), strikeEnd = w(1, 'range');
  const fly = w(2, 'after'), tileAt = w(2, 'number one');
  const p = ease(f, fly, 24);
  const tx = 960 + (CX(7) - 960) * p, ty = 640 + (RY[2] - 640) * p;
  const oneOn = f >= oddAt(1);
  const tag = (a: number, end: number, t: React.ReactNode) => <LB x={400} y={700} w={1200} at={a} end={end} size={64} color={C.ink} weight={900}>{t}</LB>;
  return (
    <>
      <LB x={60} y={RY[1] + 14} w={300} at={4} size={48} color={C.ink} weight={900}>multiple</LB>
      <LB x={60} y={RY[0] + 14} w={300} at={w(1, 'before')} size={48} color={C.ink} weight={900}>one below</LB>
      <LB x={60} y={RY[2] + 14} w={300} at={w(1, 'after')} size={48} color={C.ink} weight={900}>one above</LB>
      {cells.map((q) => {
        const x = CX(q.c), y = RY[q.r];
        const isOdd = q.v % 2 === 1;
        const gone = q.v === 1001;
        let bg: string = C.card, color: string = C.ink;
        if (isOdd && f >= oddAt(q.v)) { bg = C.green; color = '#fff'; }
        if (!isOdd && f >= greyAt) { if (q.v % 8 === 0) { if (f >= zeroAt[q.v]) { bg = C.green; color = '#fff'; } } else { bg = GREY; color = C.muted; } }
        if (gone) { bg = C.card; color = C.red; }
        const o = ease(f, q.a, 8) * (gone ? 1 - ease(f, strikeEnd, 14) : 1);
        return (
          <div key={q.v}>
            <div style={cellStyle(x, y, bg, color, o, { textDecoration: gone && f >= strike ? 'line-through' : undefined, textDecorationThickness: 6 })}>{q.v}</div>
            {!isOdd && !gone && f >= remAt(q.v) && <Text x={x} y={y + CHT + 4} w={80} size={48} weight={900} color={q.v % 8 === 0 && f >= zeroAt[q.v] ? C.green : C.muted} align="center" style={{ opacity: ease(f, remAt(q.v), 8), lineHeight: 1 }}>{String(q.v % 8)}</Text>}
          </div>
        );
      })}
      {f >= tileAt && <div style={cellStyle(tx, ty, oneOn ? C.green : C.card, oneOn ? '#fff' : C.ink, ease(f, tileAt, 8), { transform: `scale(${Math.min(1.08, pop(f, tileAt))})` })}>1</div>}
      <LB x={1040} y={625} w={500} at={w(2, 'right')} end={fly} size={48} color={VD} weight={900}>right after 0</LB>
      {tag(w(0, 'eight'), at(s, 1), '8 multiples')}
      {f >= w(2, 'twenty-four') && f < at(s, 3) && <TX x={400} y={690} at={w(2, 'twenty-four')} end={at(s, 3)} tex={T`8\times3=24`} size={72} />}
      {tag(w(3, 'twelve'), at(s, 4), '12 odd')}
      {f >= w(4, 'even') && <LB x={400} y={700} w={1200} at={w(4, 'even')} end={at(s, 5)} size={52} color={C.muted} weight={900}>remainder ÷ 8</LB>}
      <EqSplit x={960} y={700} center size={96} parts={[[T`12+3=`, w(5, 'twelve')], [T`?`, w(5, 'add')]]} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene: s }) => {
  const a = wf(s, 0, 'fifteen');
  const end = lineEnd(s, 0);
  return (
    <>
      <ChoiceRow x={521} y={200} start={() => 2} hl={2} hlAt={a} />
      <EqSplit x={960} y={380} center size={104} parts={[[T`12+3=`, 4], [T`15`, a]]} lastColor={C.green} />
      <Pill x={620} y={560} w={680} h={190} at={a} bg={C.green} size={120}>15 · C</Pill>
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
        {GX.map((x, i) => <TX key={x} x={x} y={120} center w={400} at={l2} tex={T`\div ${['8', '125'][i]}`} size={56} color={C.muted} />)}
        {['a', 'b'].map((l, r) => (
          <div key={l}>
            <TX x={330} y={207 + r * 125} center w={120} at={l2 + 4 + r * 4} tex={l} size={80} />
            {GX.map((x, i) => box(x, 205 + r * 125, ['0', '1'][i], l2 + 6 + r * 6 + i * 3, 110))}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 150, top: 485, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, w(2, 'their')) }}>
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
  const g8: [string, number][] = [['0', w(0, 'zero')], ['1', w(0, 'one')], ['3', w(0, 'three')], ['5', w(0, 'five', 0, 0, 1)], ['7', w(0, 'seven')]];
  const g125: [string, number][] = [['0', w(1, 'zero')], ['1', w(1, 'one')], ['124', w(1, 'one hundred')]];
  const ring = (x: number, a: number) => (
    f >= a ? <div style={{ position: 'absolute', left: x - 10, top: CY - 10, width: CS + 20, height: CS + 20, borderRadius: 34, border: `7px solid ${VD}`, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, pop(f, a))})`, opacity: 1 - 0.6 * ease(f, L(3, 0), 10) }} /> : null
  );
  const x8 = GX[0] - (5 * CS + 4 * CG) / 2;
  const x125 = GX[1] - (3 * CS + 2 * CG) / 2;
  return (
    <>
      <Machine cy={230} gw={220} gh={140} at={2} chipDy={30} chips={[g8.map(([v, a]) => ({ v, at: a })), g125.map(([v, a]) => ({ v, at: a }))]} />
      <TX x={GX[0]} y={425} center w={240} at={w(0, 'five')} tex="5" size={96} color={GATE_COL[0]} />
      <TX x={GX[1]} y={425} center w={240} at={w(1, 'three')} tex="3" size={96} color={GATE_COL[1]} />
      <LB x={1485} y={CY + 18} w={300} at={w(1, 'one hundred')} end={L(2)} size={48} color={VD} weight={900}>one below</LB>
      {ring(x8, w(2, 'one'))}
      {ring(x125 + CS + CG, w(2, 'one', 0, 6))}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 615, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, fontSize: 52, fontWeight: 900, color: VD, whiteSpace: 'nowrap', opacity: ease(f, w(2, 'matches', 0, -30), 12) * (1 - ease(f, L(3, 0), 10)) }}>
        <Tex tex={T`(0,\,1)\;\to\;376`} size={72} color={VD} />
      </div>
      <LB x={960} y={550} w={1200} align="center" at={w(2, 'winner')} end={L(3)} size={52} color={VD} weight={900}>one pick from each gate</LB>
      <EqSplit x={960} y={530} center size={104} parts={[[T`5\times3=`, L(3, 0.0)], [T`15`, w(3, 'fifteen')]]} />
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
      <div style={{ position: 'absolute', left: 110, top: y + 40, opacity: ease(f, a, 10) }}><Tex tex={tex} size={64} /></div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const X = 80;
  const lab = (x: number, y: number, t: string, a: number) => <LB x={x} y={y} at={a} size={48} color={C.ink} weight={900} w={150}>{t}</LB>;
  const cy = 36, r2 = 206;
  const first = 1 - ease(f, L(4) - 8, 8);
  const Y = [126, 482];
  const barW = 800;
  const bar = (y: number, a: number, label: string, struck: number) => (
    <>
      <LB x={X + 30} y={y + 8} w={330} at={a} size={48} color={C.ink} weight={900}>{label}</LB>
      <div style={{ position: 'absolute', left: 440, top: y, width: barW, height: 70, borderRadius: 20, background: f >= struck ? '#e1e5f0' : C.violetSoft, border: `5px solid ${f >= struck ? C.red : C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: f >= struck ? C.muted : VD, opacity: ease(f, a, 10), textDecoration: f >= struck ? 'line-through' : undefined, textDecorationThickness: 6 }}>15</div>
    </>
  );
  return (
    <>
      <div style={{ opacity: first }}>
        <TrapCard y={Y[0]} h={336} at={L(0)} tex={T`\textcolor{#ef4343}{12}=4\times3`}>
          {lab(X + 470, Y[0] + cy + 20, '÷ 8:', w(0, 'odd'))}
          <ChipRow x0={X + 620} y={Y[0] + cy} size={90} slots={[
            { v: '0', at: INF, ghost: true, miss: w(0, 'odd', 0, 24), ok: w(1, 'eight') }, { v: '1', at: w(0, 'odd') }, { v: '3', at: w(0, 'odd', 0, 6) }, { v: '5', at: w(0, 'odd', 0, 12) }, { v: '7', at: w(0, 'odd', 0, 18) },
          ]} />
          <EqSplit x={X + 30} y={Y[0] + r2 - 4} size={64} parts={[[T`376=`, w(1, 'three hundred')], [T`47\times8`, w(1, 'forty-seven')]]} />
          <Tick x={X + 620} y={Y[0] + r2 - 4} at={w(1, 'eight')} size={70} />
        </TrapCard>
        <TrapCard y={Y[1]} h={336} at={L(2)} tex={T`\textcolor{#ef4343}{6}=2\times3`}>
          {lab(X + 470, Y[1] + cy + 20, '÷ 8:', w(2, 'remainders'))}
          <ChipRow x0={X + 620} y={Y[1] + cy} size={90} slots={[
            { v: '0', at: INF, ghost: true, miss: w(2, 'seven', 0, 10) }, { v: '1', at: w(2, 'one') }, { v: '3', at: INF, ghost: true, miss: w(2, 'seven', 0, 10) }, { v: '5', at: INF, ghost: true, miss: w(2, 'seven', 0, 10), ok: w(3, 'five') }, { v: '7', at: w(2, 'seven') },
          ]} />
          <TX x={X + 30} y={Y[1] + r2 - 4} at={w(3, 'remainder')} tex={T`125=15\times8+\textcolor{#0cc281}{5}`} size={56} />
          <TX x={X + 600} y={Y[1] + r2 - 4} at={w(3, 'even')} tex={T`124=\textcolor{#0cc281}{4}\times31`} size={56} />
          <TX x={X + 1050} y={Y[1] + r2 - 4} at={w(3, 'three')} tex={T`126=\textcolor{#0cc281}{2}\times63`} size={56} />
          <Tick x={X + 1520} y={Y[1] + r2 - 4} at={w(3, 'twos')} size={70} />
        </TrapCard>
      </div>
      <TrapCard y={Y[0]} h={336} at={L(4)} tex={T`\textcolor{#ef4343}{24}=8\times3`}>
        {lab(X + 470, Y[0] + cy + 20, '÷ 8:', w(4, 'every'))}
        <ChipRow x0={X + 620} y={Y[0] + cy} size={90} slots={range(8).map((i) => ({ v: String(i), at: w(4, 'every', 0, i * 5), color: [2, 4, 6].includes(i) ? C.red : undefined }))} />
        <TX x={X + 30} y={Y[0] + r2 - 4} at={w(5, 'two')} tex={T`250=2\times125`} size={56} />
        <TX x={X + 560} y={Y[0] + r2 - 4} at={w(5, 'neighbors')} tex={T`249,\ 251`} size={56} />
        <LB x={X + 880} y={Y[0] + r2 + 2} w={300} at={w(5, 'odd')} size={48} color={C.muted} weight={900}>odd</LB>
        <LB x={X + 1060} y={Y[0] + r2 - 6} w={200} at={w(5, 'odd')} size={72} color={C.red} weight={900}>✗</LB>
      </TrapCard>
      <TrapCard y={Y[1]} h={336} at={L(6)} tex={T`\textcolor{#ef4343}{30}=15+15`}>
        {bar(Y[1] + 136, w(6, 'by'), '1–1000', INF)}
        {bar(Y[1] + 232, w(6, 'two thousand'), '1001–2000', w(6, 'stops'))}
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const flash = f >= w(0, 'four');
  const pulse = flash ? 1 + 0.06 * Math.max(0, Math.sin((f - w(0, 'four')) / 3)) * (1 - ease(f, w(0, 'four'), 40)) : 1;
  return (
    <>
      <LB x={960} y={130} w={900} align="center" at={4} size={48} color={C.muted}>was <span style={{ whiteSpace: 'nowrap' }}>n³ − n</span></LB>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 230, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`, ...fadeUp(f, 6) }}>
        <Tex tex={flash ? T`n^3-\textcolor{#ef4343}{4}n` : T`n^3-n`} size={120} />
      </div>
      <TX x={960} y={470} center w={1400} at={w(1, 'from')} tex={T`1\le n\le200`} size={80} />
      <LB x={960} y={620} w={1600} align="center" at={w(1, 'divisible')} size={64} color={C.ink}>divisible by 200?</LB>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const end = lineEnd(s, 5);
  const RX = 1430, CS = 90;
  const box = (cx: number, t: string, a: number, lit: number) => (
    <div key={t} style={{ position: 'absolute', left: cx - 110, top: 402, width: 220, height: 80, borderRadius: 24, background: C.card, border: `6px solid ${f >= lit ? C.green : C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, a) }}>
      <Tex tex={t} size={60} />
    </div>
  );
  return (
    <>
      <EqSplit x={960} y={124} center size={64} parts={[[T`n^3-4n=`, 4], [T`n(n^2-4)=`, w(0, 'factor')], [T`(n-2)\,n\,(n+2)`, w(0, 'n minus two')]]} />
      <EqSplit x={960} y={208} center size={64} parts={[[T`200=`, w(0, 'two hundred')], [T`8\times25`, w(0, 'eight')]]} />
      <GateBox cx={620} cy={342} w={220} h={80} label="8" color={GATE_COL[0]} at={w(0, 'eight')} size={56} />
      <GateBox cx={RX} cy={342} w={220} h={80} label="25" color={GATE_COL[1]} at={w(0, 'twenty-five')} size={56} />
      {/* gate 8 */}
      <LB x={240} y={402} w={800} at={w(1, 'odd')} size={52} color={C.red} weight={900}>n odd: odd × odd × odd ✗</LB>
      <LB x={240} y={474} w={800} at={w(1, 'even')} size={52} color={C.green} weight={900}>n even: 2 · 2 · 2 ✓</LB>
      <ChipRow cx={620} y={620} size={CS} slots={[['0', w(2, 'zero')], ['2', w(2, 'two')], ['4', w(2, 'four', 0, 0, 1)], ['6', w(2, 'six')]].map(([v, a]) => ({ v: v as string, at: a as number }))} />
      <TX x={620} y={715} center w={240} at={w(2, 'four')} end={L(5)} tex="4" size={96} color={GATE_COL[0]} />
      {/* gate 25 */}
      {box(RX - 300, 'n-2', w(3, 'three'), w(4, 'two'))}
      {box(RX, 'n', w(3, 'three', 0, 4), w(4, 'zero'))}
      {box(RX + 300, 'n+2', w(3, 'three', 0, 8), w(4, 'twenty-three'))}
      <LB x={RX - 150} y={409} w={200} align="center" at={w(3, 'two')} size={48} color={VD} weight={900}>2</LB>
      <LB x={RX + 150} y={409} w={200} align="center" at={w(3, 'two')} size={48} color={VD} weight={900}>2</LB>
      {f >= w(3, 'four') && <div style={{ position: 'absolute', left: RX - 300, top: 494, width: 600, height: 24, borderLeft: `6px solid ${VD}`, borderRight: `6px solid ${VD}`, borderBottom: `6px solid ${VD}`, boxSizing: 'border-box', opacity: ease(f, w(3, 'four'), 10) }} />}
      <LB x={RX} y={486} w={70} align="center" at={w(3, 'four')} size={48} color={VD} weight={900} style={{ background: C.bg, lineHeight: 1.2 }}>4</LB>
      <LB x={RX} y={546} w={700} align="center" at={w(3, "can't")} size={52} color={C.red} weight={900}>can't share a 5</LB>
      <ChipRow cx={RX} y={620} size={CS} slots={[{ v: '0', at: w(4, 'zero') }, { v: '2', at: w(4, 'two') }, { v: '23', at: w(4, 'twenty-three') }]} />
      <TX x={RX} y={715} center w={240} at={w(4, 'three')} end={L(5)} tex="3" size={96} color={GATE_COL[1]} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 712, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, opacity: ease(f, L(5, 0), 10) }}>
        <Tex tex={T`\textcolor{#0cc281}{4}\times\textcolor{#7b61ff}{3}={}`} size={84} />
        <span style={{ display: 'inline-block', opacity: ease(f, w(5, 'twelve'), 6), transform: `scale(${Math.min(1.12, pop(f, w(5, 'twelve')))})` }}><Tex tex="12" size={100} color={C.green} /></span>
      </div>
      <Chime at={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(s, i, p, k, o, n);
  const steps = ['Factor', 'Split into gates', '3 in a row: only one can hold a 5'];
  const starts = [w(0, 'factor'), w(0, 'split'), w(0, 'remember')];
  const cols = [C.primary, C.violet, C.amber];
  return (
    <>
      {steps.map((t, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 80 + i * 620, top: 250, width: 520, height: 420, borderRadius: 36, background: C.card, border: `8px solid ${cols[i]}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, textAlign: 'center', padding: 24, ...fadeUp(f, starts[i]) }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: cols[i], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.15 }}>{t}</div>
          </div>
          {i < 2 && <LB x={650 + i * 620} y={413} w={90} align="center" at={starts[i + 1]} size={72} color={C.muted}>→</LB>}
        </div>
      ))}
      <SignOff start={at(s, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([
    <span key="a" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>For how many integers <Tex tex="n" size={56} /> with <Tex tex={T`1\le n\le1000`} size={56} /><span style={{ marginLeft: -14 }}>,</span></span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="n^3-n" size={64} /> divisible by 1000?</span>,
  ], true),
  'sol1-factor': SolFactor,
  'sol1-split': SolSplit,
  'sol1-big': SolBig,
  'sol1-eight': SolEight,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  'sol2-prints': SolPrints,
  'sol2-multiply': SolMultiply,
  traps: Traps,
  variant: Variant,
  try2: makePause([
    <span key="a" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>For how many <Tex tex="n" size={56} /> from 1 to 200</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Tex tex="n^3-4n" size={72} /></span>,
    <span key="c">is it divisible by 200?</span>,
  ], false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 499 cubed and its last three digits, both 499s in green. No factored form, no gates, no 15.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <span key="r" style={{ color: C.red }}>Echo!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '16px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`\textcolor{#0cc281}{499}^3`} size={78} />
      </div>
      <div style={{ background: C.card, borderRadius: 30, padding: '16px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`=124{,}251{,}\textcolor{#0cc281}{499}`} size={78} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
