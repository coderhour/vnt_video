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

export const SLUG = '2026-12-24-digits-multiply-to-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.26)';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.24)';
const NEU = '#dfe3ee';
const RED = C.red;

/** Scene-relative frame of a spoken phrase in line i (from the WAV's speech timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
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
/** Frame (scene-relative) just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  return s.lines[i].from + ws[ws.length - 1][1] + 12;
};

const Fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const grey = (s: string | number) => T`\textcolor{#b3b9c6}{${s}}`;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string | React.ReactNode; size?: number; color?: string; center?: boolean; dim?: number }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, dim,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (dim ?? 1) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; textColor?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, textColor, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: textColor ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Red line through a row (strike). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Cross: React.FC<{ cx: number; cy: number; r?: number; start: number; end?: number }> = ({ cx, cy, r = 70, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0 || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: cx - r, top: cy - r }} width={2 * r} height={2 * r} viewBox="0 0 100 100">
      <path d={`M10 10 L${10 + 80 * p} ${10 + 80 * p}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <path d={`M90 10 L${90 - 80 * p} ${10 + 80 * p}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={50} height={50} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const BLU = C.blue;
const AMB = C.amber;
const MET = '#8d9ab3';

// ---------- extra building blocks ----------
/** Several Tex parts on one baseline, each fading in at its own frame (so a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = true, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** A number card. 2-digit tiles green, 3-digit tiles purple. `numAt` delays the number (the slot shows empty until then). */
const Tile: React.FC<{ x: number; y: number; n: string; start: number; end?: number; size?: number; color?: string; dashed?: boolean; numAt?: number; hot?: boolean; strikeAt?: number }> = ({
  x, y, n, start, end = INF, size = 52, color, dashed = false, numAt, hot = false, strikeAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = color ?? (n.length >= 3 ? VIO : GRN);
  const w = Math.round(n.length * size * 0.6 + 52);
  const h = Math.round(size * 1.65);
  const p = pop(f, start);
  const showNum = numAt === undefined || f >= numAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: hot ? (n.length >= 3 ? VT : GT) : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? MET : col}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {showNum ? n : ''}
      {strikeAt !== undefined && f >= strikeAt && (
        <div style={{ position: 'absolute', left: -8, top: h / 2 - 8, width: (w + 16) * ease(f, strikeAt, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />
      )}
    </div>
  );
};

/** A digit set drawn as digit chips in a rounded group (never as curly braces). */
const SetGroup: React.FC<{ x: number; y: number; digits: number[]; start: number; end?: number; dashed?: boolean; hot?: number[]; color?: string; dim?: number; hotAt?: number }> = ({
  x, y, digits, start, end = INF, dashed = false, hot = [], color = VIO, dim = 1, hotAt = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const w = digits.length * 80 + 28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', borderRadius: 30, border: `5px ${dashed ? 'dashed' : 'solid'} ${dashed ? MET : color}`, background: dashed ? 'rgba(255,255,255,0.6)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
      transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {digits.map((d, i) => {
        const hl = hot.includes(i) && f >= hotAt;
        return (
          <div key={i} style={{ width: 66, height: 66, borderRadius: '50%', background: hl ? AMB : dashed ? '#eef0f6' : VT, color: hl ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>{d}</div>
        );
      })}
    </div>
  );
};

/** One round digit chip (a piece of 24, or a digit option). */
const Dig: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; r?: number; ghost?: boolean; red?: boolean; size?: number }> = ({ x, y, v, start, end = INF, color = VIO, r = 36, ghost = false, red = false, size = 44 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: (ghost ? 0.3 : 1) * ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: ghost ? 'none' : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {v}
    </div>
  );
};

/** Plain card with a coloured border (trap cards, side cards). */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- solution 2: share the factors ----------
type BS = { t: number; boxes: string[][]; vals: string[]; pool: string[]; bad?: boolean; ok?: boolean; hide?: boolean };
const BXS = [615, 875, 1135], BYS = 430, BWS = 170;
const OFF: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-40, 0], [40, 0]], 3: [[-40, -40], [40, -40], [0, 40]], 4: [[-40, -40], [40, -40], [-40, 40], [40, 40]],
};
const pc = (v: string) => (v === '3' ? AMB : v === '6' ? VIO : BLU);
const Boxes: React.FC<{ states: BS[]; start: number; end?: number; hover?: [number, number][]; hoverEnd?: number }> = ({ states, start, end = INF, hover = [], hoverEnd = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let st = states[0];
  for (const s of states) if (f >= s.t) st = s;
  if (st.hide) return null;
  const sc = 0.82 + 0.18 * ease(f, st.t, 7);
  const hv = hover.filter(([t]) => f >= t);
  return (
    <>
      {st.pool.map((v, i) => <Dig key={`p${i}`} x={960 + (i - (st.pool.length - 1) / 2) * 100} y={320} v={v} start={0} color={pc(v)} />)}
      {BXS.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: BYS, width: BWS, height: BWS, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${st.bad && i === 0 ? RED : st.ok && i === 0 ? C.green : MET}`, opacity: ease(f, start, 10) }}>
          {st.boxes[i].map((v, k) => {
            const [dx, dy] = OFF[st.boxes[i].length][k];
            return <div key={k} style={{ position: 'absolute', left: BWS / 2 - 6 + dx - 36, top: BWS / 2 - 6 + dy - 36, width: 72, height: 72, borderRadius: '50%', background: pc(v), color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})` }}>{v}</div>;
          })}
          {st.bad && i === 0 && <div style={{ position: 'absolute', left: 100, top: -64, width: 72, height: 72, borderRadius: '50%', border: `5px solid ${RED}`, background: '#fff', color: RED, fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>}
        </div>
      ))}
      {BXS.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: BYS + BWS + 12, width: BWS, textAlign: 'center', fontSize: 62, fontWeight: 900, color: st.bad && i === 0 ? RED : st.ok && i === 0 ? C.green : C.ink, opacity: ease(f, start + 6, 8) }}>
          {st.vals[i]}{st.bad && i === 0 ? ' ✗' : st.ok && i === 0 ? ' ✓' : ''}
        </div>
      ))}
      {hv.length > 0 && f < hoverEnd && hv.map(([, b], k) => (
        <Dig key={`h${k}`} x={BXS[b] + BWS / 2} y={BYS - 26} v="3" start={0} color={AMB} ghost={k < hv.length - 1} />
      ))}
    </>
  );
};

// ---------- question card, choices, raffle ticket ----------
// highlight at constant weight (shared Mark switches 600 -> 800 and re-wraps the card)
const HL: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; hl1?: number; hl2?: number; n?: string }> = ({ x = 60, y = 150, w, sz, hl1 = INF, hl2 = INF, n = '12' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      How many positive integers <HL on={hl1}>less than 1000</HL> have digits whose{hl2 < INF && w >= 1800 ? <br /> : ' '}<HL on={hl2}>product is {n}</HL>?
    </div>
  );
};
const CHOICES = ['4', '15', '16', '19', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulse?: number }> = ({ x, y, size, pulse }) => {
  const f = useCurrentFrame();
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transformOrigin: '0 50%', ...fadeUp(f, 0, 8), transform: `${fadeUp(f, 0, 8).transform ?? ''} scale(${1 + 0.07 * pl})` }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** A raffle ticket: notched edges, three digit slots with x signs, "= 12" on the stub. Scale s of a 1240x300 ticket. */
const Ticket: React.FC<{ x: number; y: number; s?: number; start?: number; eqAt?: number; n?: string; digits?: string[] }> = ({ x, y, s = 1, start = -20, eqAt = -20, n = '12', digits = ['?', '?', '?'] }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1240, height: 300, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 36, background: '#fff6df', border: `6px solid ${AMB}`, boxShadow: '0 8px 26px rgba(30,40,80,0.12)' }} />
      {[0, 1].map((k) => <div key={k} style={{ position: 'absolute', top: 120, left: k ? 1240 - 30 : -30, width: 60, height: 60, borderRadius: '50%', background: C.bg, border: `6px solid ${AMB}` }} />)}
      <div style={{ position: 'absolute', left: 900, top: 36, bottom: 36, borderLeft: `5px dashed ${AMB}` }} />
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 70 + i * 270, top: 70, width: 160, height: 160, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: digits[i] === '?' ? MET : C.ink }}>{digits[i]}</div>
          {i < 2 && <div style={{ position: 'absolute', left: 70 + i * 270 + 172, top: 100, width: 98, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: '100px' }}>×</div>}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 930, top: 90, width: 280, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.ink, opacity: ease(f, eqAt, 8) }}>= {n}</div>
    </div>
  );
};

// ---------- intro / question / asked / pause ----------
const Intro: SceneComponent = ({ scene }) => (
  <Ticket x={340} y={300} s={1.0} eqAt={wf(scene, 0, 'twelve')} />
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={52} hl1={wf(scene, 1, 'less than one thousand')} hl2={wf(scene, 1, 'product is twelve')} />
    <ChoiceRow x={60} y={365} size={48} pulse={at(scene, 2)} />
    <Ticket x={340} y={560} s={0.75} eqAt={-20} />
    <Label x={1320} y={650} start={20} center={false} size={46} color={C.muted}>1, 2 or 3 digits</Label>
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={40} />
    <ChoiceRow x={60} y={262} size={38} />
    <Tile x={240} y={420} n="123" start={wf(scene, 0, 'one hundred twenty three')} size={64} />
    <Eq x={530} y={438} start={wf(scene, 0, 'one times two')} tex={T`\rightarrow`} size={80} color={C.muted} />
    <EqSplit x={640} y={430} center={false} size={72} parts={[[T`1 \times 2 \times 3 =`, wf(scene, 0, 'one times two')], [T`6`, wf(scene, 0, 'product is six', 2)]]} />
    <Label x={640} y={545} start={wf(scene, 0, 'product is six', 2) + 6} center={false} size={44} color={C.muted}>not 12</Label>
    <Tile x={240} y={650} n="105" start={wf(scene, 1, 'zero digit')} size={64} />
    <Eq x={530} y={668} start={wf(scene, 1, 'makes the whole')} tex={T`\rightarrow`} size={80} color={C.muted} />
    <EqSplit x={640} y={660} center={false} size={72} parts={[[T`1 \times 0 \times 5 =`, wf(scene, 1, 'makes the whole')], [T`0`, wf(scene, 1, 'product zero')]]} lastColor={RED} />
    <Label x={640} y={780} start={wf(scene, 1, 'no zeros')} center={false} size={48} color={RED}>no zeros allowed</Label>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} />
    <ChoiceRow x={60} y={430} size={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: by number of digits ----------
const CX = [250, 960, 1620];
const Sol1Two: SceneComponent = ({ scene }) => {
  const row = (n: number) => 300 + n * 110;
  const hd = (k: number) => wf(scene, 0, 'one two or three', [0, 1, 3][k]);
  return (
    <>
      {['1 digit', '2 digits', '3 digits'].map((t, k) => (
        <Chip key={k} x={CX[k]} y={180} center start={hd(k)} color={k === 2 ? VIO : GRN} soft size={52}>{t}</Chip>
      ))}
      <Label x={CX[0]} y={290} start={wf(scene, 1, 'the product is')} size={40}>product = the digit</Label>
      <Chip x={CX[0]} y={400} center start={wf(scene, 1, 'no digit is')} color={RED} size={52}>none</Chip>
      <Label x={CX[0]} y={490} start={wf(scene, 1, 'no digit is')} size={38} color={RED}>no digit is 12</Label>
      <Eq x={580} y={row(0)} start={wf(scene, 2, 'two times six')} tex={T`2 \times 6 = 12`} color={GRN} />
      <Eq x={580} y={row(1)} start={wf(scene, 2, 'three times four')} tex={T`3 \times 4 = 12`} color={GRN} />
      <Tile x={960} y={row(0) - 8} n="26" start={wf(scene, 3, 'twenty six')} size={48} />
      <Tile x={1090} y={row(0) - 8} n="62" start={wf(scene, 3, 'sixty two')} size={48} />
      <Tile x={960} y={row(1) - 8} n="34" start={wf(scene, 3, 'thirty four')} size={48} />
      <Tile x={1090} y={row(1) - 8} n="43" start={wf(scene, 3, 'forty three')} size={48} />
      <Chip x={CX[1]} y={640} center start={wf(scene, 3, "that's four")} color={GRN} size={52}>4 numbers</Chip>
    </>
  );
};

// ---------- solution 1: three digits, the ladder ----------
const RUNGS = ['9', '8', '7', '6', '5', '4', '3', '2 or less'];
const SKIPPED = [true, true, true, false, true, false, false, false];
const Ladder: React.FC<{ appear: number; lit: number[] }> = ({ appear, lit }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  return (
    <>
      {RUNGS.map((r, i) => {
        const on = f >= lit[i];
        const cur = on && f < (lit[i + 1] ?? INF) && !SKIPPED[i];
        const skip = on && SKIPPED[i];
        const done = on && !cur && !skip;
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: 170 + i * 84, width: 240, height: 66, boxSizing: 'border-box', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i === 7 ? 36 : 44, fontWeight: 900,
            background: cur ? GRN : '#fff', color: cur ? '#fff' : skip ? MET : done ? C.ink : MET, border: `5px solid ${cur || done ? GRN : C.line}`, opacity: ease(f, appear + i * 3, 8), boxShadow: cur ? '0 6px 18px rgba(12,194,129,0.35)' : 'none' } as React.CSSProperties}>
            {r}
            {skip && <div style={{ position: 'absolute', left: 20, right: 20, top: 27, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </>
  );
};

const FX = 1180, FY = [260, 400, 540];
const Sol1Three: SceneComponent = ({ scene }) => {
  const rl = [wf(scene, 1, 'nine'), wf(scene, 1, 'eight'), wf(scene, 1, 'seven'), wf(scene, 1, 'biggest digit six'), wf(scene, 3, 'five'), wf(scene, 3, 'biggest digit four'), wf(scene, 4, 'biggest digit three'), wf(scene, 5, 'every digit two or less')];
  const g1 = at(scene, 2, 0.8), g2 = wf(scene, 3, 'one and three', 2), g3 = wf(scene, 4, 'two and two', 2);
  const P1 = 270, P2 = 390, P3 = 560;
  const rows = (big: string, div: string, s: number, e: number) => (
    <>
      <Eq x={380} y={P1} start={s} end={e} tex={T`${big} \times \square \times \square = 12`} size={60} />
      <Eq x={380} y={P2} start={s + 14} end={e} tex={T`\square \times \square = 12 \div ${big} = ${div}`} size={60} />
    </>
  );
  return (
    <>
      <Ladder appear={wf(scene, 0, 'list them neatly')} lit={rl} />
      <Label x={FX + 134} y={190} start={g1 - 20} size={40} color={C.muted}>digit sets</Label>
      <Chip x={380} y={190} start={rl[0]} end={rl[3]} color={MET} soft size={42}>9, 8, 7 don't divide 12</Chip>
      {rows('6', '2', rl[3], rl[4])}
      <Dig x={420} y={P3} v="1" start={wf(scene, 2, 'one and two', 0)} end={rl[4]} color={BLU} />
      <Dig x={520} y={P3} v="2" start={wf(scene, 2, 'one and two', 2)} end={rl[4]} color={BLU} />
      <Chip x={380} y={190} start={rl[4]} end={rl[5]} color={MET} soft size={42}>5 doesn't divide 12</Chip>
      {rows('4', '3', rl[5], rl[6])}
      <Label x={380} y={495} start={wf(scene, 3, 'two make three')} end={rl[6]} center={false} size={40} color={C.muted}>each 4 or less</Label>
      <Dig x={420} y={P3 + 45} v="1" start={wf(scene, 3, 'one and three', 0)} end={rl[6]} color={BLU} />
      <Dig x={520} y={P3 + 45} v="3" start={wf(scene, 3, 'one and three', 2)} end={rl[6]} color={BLU} />
      {rows('3', '4', rl[6], rl[7])}
      <Label x={380} y={495} start={wf(scene, 4, 'each three or less')} end={rl[7]} center={false} size={40} color={C.muted}>each 3 or less</Label>
      <Dig x={420} y={P3 + 45} v="2" start={wf(scene, 4, 'two and two', 0)} end={rl[7]} color={BLU} />
      <Dig x={520} y={P3 + 45} v="2" start={wf(scene, 4, 'two and two', 2)} end={rl[7]} color={BLU} />
      <EqSplit x={380} y={P1} center={false} size={70} parts={[[T`2 \times 2 \times 2 =`, wf(scene, 5, 'two times two')], [T`8`, wf(scene, 5, 'just eight')]]} />
      <Chip x={380} y={P2 + 20} start={wf(scene, 5, 'the most')} color={RED} soft size={44}>the most you can make: 8</Chip>
      <SetGroup x={FX} y={FY[0]} digits={[1, 2, 6]} start={g1} />
      <SetGroup x={FX} y={FY[1]} digits={[1, 3, 4]} start={g2} />
      <SetGroup x={FX} y={FY[2]} digits={[2, 2, 3]} start={g3} />
    </>
  );
};

// ---------- solution 1: orders ----------
const GX = [200, 700, 1200], GY = 240;
const Sol1Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const six = wf(scene, 1, 'six ways');
  const bx = [690, 880, 1070];
  const hop = [wf(scene, 2, 'three can'), wf(scene, 2, 'go in'), wf(scene, 2, 'just three')];
  const hopI = hop.filter((t) => f >= t).length - 1;
  const swapT = wf(scene, 2, 'swapping them');
  const ans = wf(scene, 5, 'nineteen');
  const end = lineEnd(scene, 5);
  const slot = (i: number, txt: string, col: string) => <Dig key={i} x={bx[i] + 70} y={550} v={txt} start={0} color={col} r={52} size={62} />;
  return (
    <>
      <Label x={200} y={165} start={wf(scene, 0, 'three digit sets')} center={false} size={42} color={C.muted}>3 digit sets</Label>
      <SetGroup x={GX[0]} y={GY} digits={[1, 2, 6]} start={wf(scene, 0, 'one two six')} />
      <SetGroup x={GX[1]} y={GY} digits={[1, 3, 4]} start={wf(scene, 0, 'one three four')} />
      <SetGroup x={GX[2]} y={GY} digits={[2, 2, 3]} start={wf(scene, 0, 'two two three')} hot={[0, 1]} hotAt={swapT} />
      {[0, 1].map((g, k) => <Chip key={g} x={GX[g] + 134} y={GY + 118} center start={six + k * 8} color={GRN} soft size={44}>×6</Chip>)}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: bx[i], top: 480, width: 140, height: 140, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 20, background: '#fff', opacity: ease(f, wf(scene, 1, 'ordered'), 8) * (f < L2 ? 1 : 0) }} />
      ))}
      <Label x={bx[0] + 70} y={640} start={wf(scene, 1, 'three choices')} end={L2} size={42}>3 choices</Label>
      <Label x={bx[1] + 70} y={640} start={wf(scene, 1, 'two for')} end={L2} size={42}>2</Label>
      <Label x={bx[2] + 70} y={640} start={wf(scene, 1, 'then one')} end={L2} size={42}>1</Label>
      <Eq x={960} y={710} center start={wf(scene, 1, 'then one')} end={L2} tex={T`3 \times 2 \times 1 = 6`} size={72} />
      {f >= L2 && f < L3 && [0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: bx[i], top: 480, width: 140, height: 140, boxSizing: 'border-box', border: `5px solid ${MET}`, borderRadius: 20, background: '#fff', opacity: ease(f, L2, 8) }} />
      ))}
      {f >= L2 && f < L3 && hopI < 0 && f >= wf(scene, 2, 'two twos') && <>{slot(0, '2', BLU)}{slot(1, '2', BLU)}</>}
      {f >= L2 && f < L3 && hopI >= 0 && [0, 1, 2].map((i) => slot(i, hopI === i ? '3' : '2', hopI === i ? AMB : BLU))}
      <Chip x={GX[2] + 290} y={GY + 14} start={wf(scene, 2, 'changes nothing')} end={L3} color={GRN} size={44}>same!</Chip>
      <Label x={960} y={640} start={wf(scene, 2, 'just three')} end={L3} size={44} color={GRN}>3 spots</Label>
      <Chip x={GX[2] + 134} y={GY + 118} center start={wf(scene, 2, 'just three')} color={GRN} soft size={44}>×3</Chip>
      <Tile x={540} y={500} n="223" start={wf(scene, 3, 'two hundred twenty three')} end={L4} size={64} />
      <Tile x={830} y={500} n="232" start={wf(scene, 3, 'two hundred thirty two')} end={L4} size={64} />
      <Tile x={1120} y={500} n="322" start={wf(scene, 3, 'three hundred twenty two')} end={L4} size={64} />
      <Chip x={1450} y={510} start={wf(scene, 3, 'three hundred twenty two', 3) + 8} end={L4} color={GRN} size={48}>3 numbers</Chip>
      <EqSplit x={960} y={570} size={76} parts={[[T`6 + 6 + 3 =`, wf(scene, 4, 'six plus six')], [T`15`, wf(scene, 4, 'plus three', 1)]]} lastColor={GRN} end={at(scene, 5)} />
      <Chip x={960} y={450} center start={wf(scene, 4, 'four two digit')} color={GRN} size={48}>4 two-digit numbers</Chip>
      <Eq x={960} y={690} center start={wf(scene, 4, 'add the')} end={ans} tex={T`15 + 4 = ?`} size={76} />
      <EqSplit x={960} y={570} size={76} parts={[[T`15 + 4 =`, at(scene, 5)], [T`19`, ans]]} lastColor={GRN} />
      <Confetti x={1560} y={640} start={end} seed={5} />
      <Badge x={1560} y={640} value="19" start={end} />
      <Chip x={1560} y={785} center start={end + 6} color={GRN} size={48}>choice D</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: share the factors ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w1 = (p: string, k = 0) => wf(scene, 1, p, k);
  const e: string[][] = [[], [], []];
  const states: BS[] = [
    { t: 0, boxes: e, vals: ['', '', ''], pool: [] },
    { t: w1('twelve is', 2), boxes: e, vals: ['', '', ''], pool: ['2'] },
    { t: w1('two times two', 2), boxes: e, vals: ['', '', ''], pool: ['2', '2'] },
    { t: w1('times three', 1), boxes: e, vals: ['', '', ''], pool: ['2', '2', '3'] },
    { t: wf(scene, 2, 'empty box'), boxes: e, vals: ['1', '1', '1'], pool: ['2', '2', '3'] },
    // L3: the 3 takes at most one 2
    { t: wf(scene, 3, 'that box'), boxes: [['3'], [], []], vals: ['3', '1', '1'], pool: ['2', '2'] },
    { t: wf(scene, 3, 'one two', 1), boxes: [['3', '2'], [], []], vals: ['6', '1', '1'], pool: ['2'], ok: true },
    { t: wf(scene, 3, 'three times four'), boxes: [['3', '2'], [], []], vals: ['12', '1', '1'], pool: ['2'], bad: true },
    // L4: the 3 stays alone
    { t: wf(scene, 4, 'stays alone'), boxes: [['3'], [], []], vals: ['3', '1', '1'], pool: ['2', '2'] },
    { t: wf(scene, 4, 'two zero'), boxes: [['3'], ['2', '2'], []], vals: ['3', '4', '1'], pool: [] },
    { t: wf(scene, 4, 'one one'), boxes: [['3'], ['2'], ['2']], vals: ['3', '2', '2'], pool: [] },
    { t: wf(scene, 4, 'zero two'), boxes: [['3'], [], ['2', '2']], vals: ['3', '1', '4'], pool: [] },
    // L5: the 3 takes a 2
    { t: wf(scene, 5, 'takes a two'), boxes: [['3', '2'], [], []], vals: ['6', '1', '1'], pool: ['2'] },
    { t: wf(scene, 5, 'picks one'), boxes: [['3', '2'], ['2'], []], vals: ['6', '2', '1'], pool: [] },
    { t: wf(scene, 5, 'the other boxes'), boxes: [['3', '2'], [], ['2']], vals: ['6', '1', '2'], pool: [] },
    { t: L(6), boxes: e, vals: ['', '', ''], pool: [], hide: true },
  ];
  const list4 = ['2-0', '1-1', '0-2'], t4 = [wf(scene, 4, 'two zero'), wf(scene, 4, 'one one'), wf(scene, 4, 'zero two')];
  const hov: [number, number][] = [[wf(scene, 2, 'picks'), 0], [wf(scene, 2, 'a box', 1), 1], [wf(scene, 2, 'three choices'), 2]];
  const two = [560, 820];
  return (
    <>
      <Chip x={960} y={440} center start={wf(scene, 0, 'pieces of')} end={L(1)} color={GRN} size={72}>pieces of 12</Chip>
      <EqSplit x={960} y={170} end={L(6)} size={64} parts={[[T`12 =`, w1('twelve is')], [T`2`, w1('twelve is', 2)], [T`\;\times\; 2`, w1('two times two', 2)], [T`\;\times\; 3`, w1('times three', 1)]]} />
      <Label x={960} y={720} start={w1('three digit boxes')} end={L(2)} size={46} color={C.muted}>3 boxes</Label>
      <Boxes states={states} start={w1('three digit boxes')} end={L(7)} hover={hov} hoverEnd={L(3)} />
      <Label x={960} y={720} start={wf(scene, 2, 'three choices', 1)} end={L(3)} size={46} color={C.muted}>3 choices</Label>
      <Eq x={1420} y={470} start={wf(scene, 3, 'three times four')} end={L(4)} tex={T`3 \times 4 = 12`} color={RED} size={56} />
      <Label x={1420} y={560} start={wf(scene, 3, 'too big')} end={L(4)} center={false} size={44} color={RED}>too big</Label>
      {list4.map((t, i) => <Label key={t} x={1420} y={430 + i * 80} start={t4[i]} end={L(5)} center={false} size={56} weight={900}>{t}</Label>)}
      <Chip x={1420} y={700} start={wf(scene, 4, 'three ways')} end={L(5)} color={GRN} size={50}>3 ways</Chip>
      <Eq x={1420} y={470} start={wf(scene, 5, 'becomes a six')} end={L(6)} tex={T`3 \times 2 = 6`} size={56} />
      <Label x={1420} y={570} start={wf(scene, 5, 'picks one')} end={L(6)} center={false} size={46} weight={900}>last 2 picks a box</Label>
      <Chip x={1420} y={700} start={wf(scene, 5, 'two ways')} end={L(6)} color={GRN} size={50}>2 ways</Chip>
      <EqSplit x={960} y={400} end={L(7)} size={96} parts={[[T`3 \times (3 + 2) =`, wf(scene, 6, 'three ways plus')], [T`15`, wf(scene, 6, 'fifteen')]]} lastColor={GRN} />
      <Label x={960} y={560} start={wf(scene, 6, 'three digit numbers')} end={L(7)} size={48} color={C.muted}>three-digit numbers</Label>
      {two.map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 85, top: 230, width: 170, height: 170, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${MET}`, opacity: ease(f, L(7), 8) * (f < L(8) ? 1 : 0) }} />
      ))}
      <Dig x={two[0]} y={315} v="3" start={wf(scene, 7, 'two spots')} end={wf(scene, 7, 'for the three')} color={AMB} />
      <Dig x={two[0]} y={315} v="3" start={wf(scene, 7, 'for the three')} end={L(8)} color={AMB} ghost />
      <Dig x={two[1]} y={315} v="3" start={wf(scene, 7, 'for the three')} end={L(8)} color={AMB} />
      <Label x={two[0] + 130} y={150} start={wf(scene, 7, 'two spots')} end={L(8)} size={50}>2 spots for the 3</Label>
      <Eq x={960} y={450} center start={wf(scene, 7, 'two ways')} end={L(8)} tex={T`3 \,\&\, 4 \quad\text{or}\quad 6 \,\&\, 2`} size={52} />
      <Label x={960} y={540} start={wf(scene, 7, 'finish each')} end={L(8)} size={46} color={C.muted}>then swap the boxes</Label>
      <EqSplit x={960} y={620} end={L(8)} size={60} parts={[[T`2 \times 2 = 4,\;\; 15 + 4 =`, wf(scene, 7, "that's four more")], [T`19`, wf(scene, 7, 'nineteen')]]} lastColor={GRN} />
      <Tick x={1400} y={640} start={wf(scene, 7, 'again')} end={L(8)}>19 again</Tick>
      <Card x={420} y={250} w={1080} h={400} start={L(8)} color={VIO} />
      <Label x={960} y={320} start={L(8) + 10} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={410} start={wf(scene, 8, 'the list of')} size={62} weight={900} color={VIO}>the list gets long</Label>
      <Label x={960} y={510} start={wf(scene, 8, 'easy to miss')} size={48} color={C.muted}>and one set is easy to miss</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={205} start={s} end={e} color={RED} size={56}>{letter}<span style={{ opacity: 0.6 }}> </span>{val}</Chip>
  );
  const sx = [150, 480, 810];
  return (
    <>
      <Card x={100} y={170} w={1220} h={570} start={0} />
      {hdr('B', '15', 0, L1)}
      {hdr('A', '4', L1, L2)}
      {hdr('C', '16', L2, L3)}
      {hdr('E', '21', L3, INF)}
      {/* B: three-digit numbers only */}
      <Eq x={150} y={310} start={wf(scene, 0, 'counts only')} end={L1} tex={T`6 + 6 + 3 = 15`} />
      <Tile x={150} y={440} n="126" start={wf(scene, 0, 'three digit')} end={L1} size={52} />
      <Tile x={380} y={440} n="134" start={wf(scene, 0, 'three digit')} end={L1} size={52} />
      <Tile x={610} y={440} n="223" start={wf(scene, 0, 'three digit')} end={L1} size={52} />
      {['26', '34', '43', '62'].map((n, i) => (
        <Tile key={n} x={150 + i * 150} y={600} n={'\u00a0\u00a0'} start={wf(scene, 0, 'four two digit') + i * 4} end={L1} size={52} dashed />
      ))}
      <Tile x={150} y={600} n="26" start={wf(scene, 0, 'twenty six')} end={L1} size={52} dashed hot />
      <Label x={780} y={615} start={wf(scene, 0, 'forgets')} end={L1} center={false} size={50} color={RED}>forgot these</Label>
      {/* A: two-digit numbers only */}
      <Eq x={150} y={310} start={wf(scene, 1, 'only the two digit')} end={L2} tex={T`2 \text{ pairs} \times 2 = 4`} />
      {['26', '62', '34', '43'].map((n, i) => <Tile key={n} x={150 + i * 170} y={450} n={n} start={wf(scene, 1, 'only the two digit') + i * 5} end={L2} size={52} />)}
      <Label x={150} y={600} start={wf(scene, 1, 'only the two digit')} end={L2} center={false} size={46} color={RED}>no three-digit numbers</Label>
      {/* C: the set 2, 2, 3 is missing */}
      <Eq x={150} y={310} start={wf(scene, 2, 'four plus six')} end={L3} tex={T`4 + 6 + 6 = 16`} />
      <SetGroup x={sx[0]} y={473} digits={[1, 2, 6]} start={wf(scene, 2, 'four plus six')} end={L3} />
      <SetGroup x={sx[1]} y={473} digits={[1, 3, 4]} start={wf(scene, 2, 'four plus six')} end={L3} />
      <SetGroup x={sx[2]} y={473} digits={[2, 2, 3]} start={wf(scene, 2, 'the set')} end={L3} dashed />
      <Label x={sx[2] + 134} y={420} start={wf(scene, 2, 'leaves out')} end={L3} size={46} color={RED}>missed</Label>
      {/* E: a third pair, 1 x 12 */}
      <Eq x={150} y={310} start={wf(scene, 3, 'one times twelve')} tex={T`1 \times 12 = 12`} />
      <Label x={150} y={440} start={wf(scene, 3, 'third pair')} center={false} size={46} color={C.muted}>a third pair</Label>
      <Eq x={150} y={540} start={wf(scene, 3, 'two extra')} tex={T`19 + 2 = 21`} />
      <Strike x={140} y={346} w={470} start={wf(scene, 4, "twelve isn't")} />
      <Label x={650} y={315} start={wf(scene, 4, "twelve isn't")} center={false} size={44} color={RED}>12 is not a digit</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={270} w={1800} sz={52} n="20" hl1={wf(scene, 0, 'less than one thousand')} hl2={wf(scene, 0, 'product is twenty')} />
    <Ticket x={300} y={520} s={0.75} n="20" eqAt={-20} />
    <Label x={1280} y={610} start={20} center={false} size={46} color={C.muted}>1, 2 or 3 digits</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={250} w={1240} sz={46} n="20" />
    <Ticket x={100} y={500} s={0.65} n="20" eqAt={-20} />
    <Label x={960} y={580} start={20} center={false} size={44} color={C.muted}>1, 2 or 3 digits</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const RX = 1090;
  return (
    <>
      <Eq x={100} y={190} start={wf(scene, 0, 'twenty is')} tex={T`20 = 2 \times 2 \times 5`} />
      <Dig x={760} y={225} v="5" start={wf(scene, 0, 'one digit is a five', 4)} color={AMB} r={40} />
      <Chip x={100} y={310} start={wf(scene, 1, 'one digit')} color={GRN} soft size={44}>1 digit: none</Chip>
      <Tile x={100} y={410} n="45" start={wf(scene, 1, 'forty five')} size={48} />
      <Tile x={230} y={410} n="54" start={wf(scene, 1, 'fifty four')} size={48} />
      <Chip x={380} y={420} start={wf(scene, 1, 'two numbers')} color={GRN} size={48}>2 numbers</Chip>
      <Eq x={RX} y={190} start={wf(scene, 2, 'the other two')} tex={T`\square \times \square = 4`} size={52} />
      <SetGroup x={RX} y={310} digits={[1, 4, 5]} start={wf(scene, 2, 'one four five')} />
      <Chip x={RX + 330} y={328} start={wf(scene, 2, 'six orders')} color={GRN} soft size={46}>×6</Chip>
      <SetGroup x={RX} y={450} digits={[2, 2, 5]} start={wf(scene, 3, 'two two five')} hot={[0, 1]} hotAt={wf(scene, 3, 'repeat')} />
      <Chip x={RX + 330} y={468} start={wf(scene, 3, 'it has three')} color={GRN} soft size={46}>×3</Chip>
      <EqSplit x={100} y={620} center={false} size={64} parts={[[T`2 + 6 + 3 =`, wf(scene, 3, 'two plus six')], [T`11`, wf(scene, 4, 'eleven')]]} lastColor={GRN} />
      <Confetti x={1560} y={720} start={end} seed={7} />
      <Badge x={1560} y={720} value="11" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Label x={960} y={220} start={wf(scene, 0, 'split by')} end={L1 + 400} size={70} weight={900}>split by how many digits</Label>
      <Label x={960} y={340} start={wf(scene, 0, 'list each')} end={L1 + 400} size={70} weight={900} color={GRN}>list each digit set</Label>
      <Label x={960} y={450} start={wf(scene, 0, 'biggest digit')} end={L1 + 400} size={56} weight={800} color={C.muted}>from the biggest digit down</Label>
      <Chip x={960} y={580} center start={wf(scene, 1, 'six when')} end={at(scene, 2, 0.05)} color={VIO} soft size={56}>all different → 6 orders</Chip>
      <Chip x={960} y={700} center start={wf(scene, 1, 'three when')} end={at(scene, 2, 0.05)} color={GRN} soft size={56}>exactly two match → 3 orders</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Good luck!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-two': Sol1Two,
  'sol1-three': Sol1Three,
  'sol1-orders': Sol1Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the raffle ticket with three empty digit slots. No digit sets, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Whose', 'Raffle', <span key="u" style={{ color: RED }}>Ticket?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 245, width: 1240, height: 300, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Ticket x={0} y={0} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
