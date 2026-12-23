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

export const SLUG = '2026-12-21-ten-apart-lcm-gcf';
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

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `nth` = which occurrence, `off` = frames after. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const okc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const G_ = gc('g');
const X_ = vc('x');
const Y_ = vc('y');

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; dim?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * dim }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={/^\s*(\+|-|=|<|>|\\times|\\Rightarrow)/.test(t) && !/^-\d/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- the lockers ----------
const DOOR = '#a3b6d6';
const Locker: React.FC<{ cx: number; cy: number; s: number; plate: React.ReactNode; at?: number; tag?: string; tagOp?: number; plateW?: number }> = ({ cx, cy, s, plate, at: pAt = -999, tag, tagOp = 1, plateW }) => {
  const f = useCurrentFrame();
  const bump = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pAt) / 14)));
  return (
    <div style={{ position: 'absolute', left: cx - 150, top: cy - 260, width: 300, height: 520, transform: `scale(${s})`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 24, border: '8px solid #6f86b0', background: `linear-gradient(160deg, #b4c4e0, ${DOOR} 60%, #8fa5cb)`, boxShadow: '0 10px 28px rgba(30,40,80,0.18)' }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 60, top: 34 + i * 22, width: 180, height: 10, borderRadius: 5, background: '#6a80aa' }} />)}
      {tag && <div style={{ position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', fontSize: 50, fontWeight: 900, color: '#2a3b66', opacity: tagOp }}>{tag}</div>}
      <div style={{ position: 'absolute', left: 150 - (plateW ?? 232) / 2, top: 170, width: plateW ?? 232, height: 150, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${bump})` }}>{plate}</div>
      <div style={{ position: 'absolute', right: 34, top: 380, width: 16, height: 86, borderRadius: 8, background: '#6a80aa' }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 60, top: 440 + i * 22, width: 120, height: 10, borderRadius: 5, background: '#6a80aa', opacity: 0.7 }} />)}
    </div>
  );
};
const plateSz = (s: number) => Math.min(110, Math.max(52 / s, 90));
const PT: React.FC<{ tex: string; s: number; size?: number }> = ({ tex, s, size }) => <Tex tex={tex} size={size ?? plateSz(s)} />;

const Pair: React.FC<{ cx: number; cy: number; s: number; left: React.ReactNode; right: React.ReactNode; lAt?: number; rAt?: number; tag?: string; tagOp?: number; op?: number }> = ({ cx, cy, s, left, right, lAt, rAt, tag, tagOp, op = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: op }}>
    <Locker cx={cx - 200 * s} cy={cy} s={s} plate={left} at={lAt} tag={tag} tagOp={tagOp} />
    <Locker cx={cx + 200 * s} cy={cy} s={s} plate={right} at={rAt} />
  </div>
);

/** "N apart" arc over a pair of lockers; the label is in screen px (never scaled). */
const ArcApart: React.FC<{ cx: number; cy: number; s: number; start: number; label?: string; labelAt?: number; size?: number; lift?: number }> = ({ cx, cy, s, start, label, labelAt = start, size = 60, lift = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x1 = cx - 200 * s, x2 = cx + 200 * s, y = cy - 260 * s - 16;
  const p = ease(f, start, 26);
  const len = 900;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${x1},${y} Q${cx},${y - lift * 2} ${x2},${y}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        <polygon points={`${x1},${y + 4} ${x1 - 12},${y - 18} ${x1 + 14},${y - 16}`} fill={VIO} opacity={p} />
        <polygon points={`${x2},${y + 4} ${x2 - 14},${y - 16} ${x2 + 12},${y - 18}`} fill={VIO} opacity={p} />
      </svg>
      {label && <Label x={cx} y={y - lift - size - 8} start={labelAt} size={size} weight={900} color={VIO}>{label}</Label>}
    </>
  );
};

// ---------- question card and value chips (no letters: a, b are variables) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two positive integers <Tex tex={T`a < b`} size={sz} /> {mk(m1, <>differ by <Tex tex="10" size={sz} /></>)}. {mk(m2, 'Their least common multiple plus their greatest common factor')} is {mk(m3, 'twice their sum')}. <span style={{ whiteSpace: 'nowrap' }}>What is {mk(m4, <Tex tex={T`a + b`} size={sz} />)}?</span>
    </div>
  );
};
const CHOICES = ['20', '30', '40', '50', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes: intro / question / asked / pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ten = wf(scene, 0, 'ten');
  const link = wf(scene, 0, 'strange');
  const walter = wf(scene, 0, "walter's");
  return (
    <>
      <Pair cx={960} cy={480} s={1} left={<PT tex="?" s={1} size={110} />} right={<PT tex="?" s={1} size={110} />} tag="Walter" tagOp={ease(f, walter, 10)} />
      <ArcApart cx={960} cy={480} s={1} start={ten} label="10 apart" labelAt={ten} size={64} lift={70} />
      {f >= link && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={880} y1={465} x2={1040} y2={465} stroke={AMB} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" opacity={ease(f, link, 10) * (0.55 + 0.45 * Math.sin((f - link) / 5))} />
        </svg>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['twenty', 'thirty', 'forty', 'fifty', 'sixty'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Pair cx={960 + (300 - 960) * k} cy={480 + (300 - 480) * k} s={1 - 0.45 * k} left={<PT tex="?" s={0.55} />} right={<PT tex="?" s={0.55} />} tag="Walter" tagOp={1 - ease(f, 0, 8)} />
      <QCard x={540} y={140} w={1340} sz={54} m1={wf(scene, 1, 'differ')} m2={wf(scene, 2, 'least')} m3={wf(scene, 2, 'twice')} m4={wf(scene, 3, 'what')} />
      <ChoiceRow x={560} y={560} size={64} start={4} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Label x={100} y={130} center={false} size={56} color={C.muted} start={0}>What we know</Label>
      <EqSplit x={100} y={225} size={64} parts={[[<span key="a" style={{ color: GRN }}>GCF =</span>, wf(scene, 0, 'gcf')], [<span key="b">biggest number dividing both</span>, wf(scene, 0, 'biggest')]]} />
      <EqSplit x={100} y={335} size={64} parts={[[<span key="a" style={{ color: VIO }}>LCM =</span>, wf(scene, 0, 'lcm')], [<span key="b">smallest number both divide</span>, wf(scene, 0, 'smallest')]]} />
      <EqSplit x={960} y={520} center size={88} parts={[
        [T`\text{LCM} + \text{GCF}`, wf(scene, 1, 'lcm')],
        ['=', wf(scene, 1, 'equals')],
        [T`2 \times`, wf(scene, 1, 'two')],
        [T`(\text{sum})`, wf(scene, 1, 'the', 1)],
      ]} />
      <Chip x={960} y={680} center start={wf(scene, 1, 'we')} color={VIO} size={64}>Find the sum</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1280} sz={48} />
    <ChoiceRow x={60} y={470} size={56} />
    <Pair cx={1000} cy={700} s={0.5} left={<PT tex="?" s={0.5} />} right={<PT tex="?" s={0.5} />} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: g x, g y ----------
const SQ = { tok: 6 } as const;
type Tok = { tex: string; at: number; g?: boolean; one?: number };
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xAt = wf(scene, 0, 'x');
  const yAt = wf(scene, 0, 'y');
  // L4/L5 row: g x y + g = 2 g x + 2 g y  ->  x y + 1 = 2 x + 2 y
  const size = 68;
  const toks: Tok[] = [
    { tex: G_, at: wf(scene, 3, 'g'), g: true },
    { tex: X_, at: wf(scene, 3, 'x') },
    { tex: Y_, at: wf(scene, 3, 'y') },
    { tex: '+', at: wf(scene, 3, 'plus') },
    { tex: G_, at: wf(scene, 3, 'g', 1), g: true, one: wf(scene, 4, 'y') },
    { tex: '=', at: wf(scene, 3, 'equals') },
    { tex: '2', at: wf(scene, 3, 'two') },
    { tex: G_, at: wf(scene, 3, 'g', 2), g: true },
    { tex: X_, at: wf(scene, 3, 'x', 1) },
    { tex: '+', at: wf(scene, 3, 'plus', 1) },
    { tex: '2', at: wf(scene, 3, 'two', 1) },
    { tex: G_, at: wf(scene, 3, 'g', 3), g: true },
    { tex: Y_, at: wf(scene, 3, 'y', 1) },
  ];
  const glow = wf(scene, 4, 'g');
  const div = wf(scene, 4, 'divide');
  const gw = size * 0.5;
  return (
    <>
      <Pair cx={300} cy={290} s={0.55} left={f >= xAt ? <PT tex={T`${G_}\cdot ${X_}`} s={0.55} /> : <PT tex="?" s={0.55} />} right={f >= yAt ? <PT tex={T`${G_}\cdot ${Y_}`} s={0.55} /> : <PT tex="?" s={0.55} />} lAt={xAt} rAt={yAt} />
      <EqSplit x={660} y={135} parts={[[T`\text{GCF} =`, wf(scene, 0, 'gcf')], [G_, wf(scene, 0, 'g')]]} />
      {/* L1 */}
      <EqSplit x={660} y={225} parts={[[T`\text{small} =`, wf(scene, 0, 'numbers')], [G_, wf(scene, 0, 'g', 1)], [T`\times`, wf(scene, 0, 'times')], [X_, xAt]]} />
      <EqSplit x={660} y={315} parts={[[T`\text{big} =`, wf(scene, 0, 'and')], [G_, wf(scene, 0, 'g', 2)], [T`\times`, wf(scene, 0, 'times', 1)], [Y_, yAt]]} />
      <EqSplit x={660} y={405} parts={[[`${X_} < ${Y_}`, wf(scene, 0, 'smaller')]]} color={C.muted} />
      {/* L2 */}
      <EqSplit x={660} y={500} size={60} parts={[[T`${X_}\text{ and }${Y_}\text{ share no factor}`, wf(scene, 1, 'x')], [T`> 1`, wf(scene, 1, 'one')]]} />
      {/* L3 */}
      <EqSplit x={660} y={595} parts={[[T`\text{LCM} =`, wf(scene, 2, 'lcm')], [G_, wf(scene, 2, 'g')], [T`\times ${X_}`, wf(scene, 2, 'x')], [T`\times ${Y_}`, wf(scene, 2, 'y')]]} />
      {/* L4-L5 row */}
      <div style={{ position: 'absolute', left: 660, top: 705, display: 'flex', alignItems: 'center', gap: SQ.tok, whiteSpace: 'nowrap' }}>
        {toks.map((t, i) => {
          const shown = ease(f, t.at, 8);
          const fade = t.g ? ease(f, div, 20) : 0;
          const lone = t.one !== undefined;
          const toOne = lone ? ease(f, t.one!, 8) : 0;
          const gl = t.g && f >= glow && f < div ? 1 + 0.18 * Math.sin(((f - glow) / 10) * Math.PI) : 1;
          const collapse = lone ? 0 : fade;
          return (
            <span key={i} style={{ display: 'inline-block', position: 'relative', width: t.g ? gw * (1 - collapse) + 2 : undefined, opacity: shown * (1 - collapse), transform: `translateY(${(1 - shown) * 14}px) scale(${gl})`, filter: gl > 1.02 ? `drop-shadow(0 0 10px ${GRN})` : undefined }}>
              <span style={{ opacity: 1 - toOne }}><Tex tex={t.tex} size={size} /></span>
              {lone && <span style={{ position: 'absolute', left: 0, top: 0, opacity: toOne }}><Tex tex="1" size={size} /></span>}
            </span>
          );
        })}
      </div>
    </>
  );
};

// ---------- the symbolic rectangle (area model) ----------
const RectModel: React.FC<{ cx: number; cy: number; W: number; H: number; n: number; sw: number; show: number; split: number; cutV: number; cutH: number; dx: number; dy: number;
  flash?: number; tile?: number; tileLabel?: string; hl?: number; end?: number; vLabel?: string; vLabelAt?: number; hLabel?: string; hLabelAt?: number }> = ({
  cx, cy, W, H, n, sw, show, split, cutV, cutH, dx, dy, flash = INF, tile = INF, tileLabel, hl = INF, end = INF, vLabel, vLabelAt = INF, hLabel, hLabelAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const x0 = cx - W / 2, y0 = cy - H / 2, E = n * sw;
  const op = ease(f, show, 10) * (1 - ease(f, end - 8, 8));
  const pieces = ease(f, split, 8);
  const mv = ease(f, cutV, 30), mh = ease(f, cutH, 30);
  const fl = f >= flash && f < tile ? 0.35 + 0.35 * Math.sin(((f - flash) / 8) * Math.PI) ** 2 : 0;
  const tp = f >= tile ? pop(f, tile) : 0;
  const tileDrop = f >= tile ? (1 - ease(f, tile, 12)) * -90 : 0;
  const hlp = ease(f, hl, 12);
  const box = (x: number, y: number, w: number, h: number, bg: string, bd: string, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `5px solid ${bd}`, ...extra });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {/* plain rectangle until it is cut */}
      <div style={box(x0, y0, W, H, 'rgba(123,97,255,0.16)', VIO, { borderRadius: 10, opacity: 1 - pieces })} />
      {/* ghost outline once the strips leave */}
      {f >= cutV && <div style={box(x0, y0, W, H, 'transparent', MET, { borderStyle: 'dashed', borderRadius: 10, opacity: 0.8 * mv })} />}
      {/* what stays */}
      <div style={box(x0, y0 + E, W - E, H - E, hlp > 0 ? `rgba(33,196,93,${0.16 + 0.1 * hlp})` : 'rgba(123,97,255,0.16)', hlp > 0.5 ? OK : VIO, { borderRadius: 6, opacity: pieces, borderWidth: 5 + 5 * hlp })} />
      {/* corner that both strips cover */}
      {f >= flash && f < tile && <div style={box(x0 + W - E, y0, E, E, `rgba(239,67,67,${fl})`, RED, { borderStyle: 'dashed', borderRadius: 6 })} />}
      {/* vertical strips (columns) */}
      {Array.from({ length: n }, (_, j) => (
        <div key={`v${j}`} style={box(x0 + W - E + j * sw + dx * mv, y0, sw, H, 'rgba(123,97,255,0.38)', '#fff', { opacity: pieces, borderRadius: 6 })} />
      ))}
      {/* horizontal strips (rows) */}
      {Array.from({ length: n }, (_, j) => (
        <div key={`h${j}`} style={box(x0, y0 + j * sw - dy * mh, W, sw, 'rgba(245,159,10,0.38)', '#fff', { opacity: pieces, borderRadius: 6 })} />
      ))}
      {tileLabel !== undefined && f >= tile && (
        <div style={{ ...box(x0 + W - E, y0, E, E, 'rgba(33,196,93,0.28)', OK, { borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: OK }), transform: `translateY(${tileDrop}px) scale(${Math.min(1, tp)})`, opacity: ease(f, tile, 6) }}>{tileLabel}</div>
      )}
      {tileLabel === undefined && f >= tile && (
        <div style={{ ...box(x0 + W - E, y0, E, E, 'rgba(33,196,93,0.28)', OK, { borderRadius: 6 }), transform: `translateY(${tileDrop}px) scale(${Math.min(1, tp)})`, opacity: ease(f, tile, 6) }} />
      )}
      {vLabel && <Label x={x0 + W - E / 2 + dx} y={y0 - 76} start={vLabelAt} size={60} weight={900} color={VIO}><Tex tex={vLabel} size={60} color={VIO} /></Label>}
      {hLabel && <Label x={x0 + W + 90} y={y0 - dy + E / 2 - 40} start={hLabelAt} size={60} weight={900} color={AMB}><Tex tex={hLabel} size={60} color="#c47f00" /></Label>}
    </div>
  );
};

// ---------- morph row: xy + 1 = 2x + 2y -> xy - 2x - 2y = -1 ----------
const CELL = 140;
const cx7 = (i: number) => 960 + (i - 3) * CELL;
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; tex: string; size?: number; arc?: number }> = ({ from, to, start, dur = 26, tex, size = 76, arc = 50 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p - arc * Math.sin(Math.PI * p);
  return <div style={{ position: 'absolute', left: x - CELL / 2, top: y, width: CELL, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 6) }}><Tex tex={tex} size={size} /></div>;
};
const Cell: React.FC<{ i: number; y: number; tex: string; start: number; end?: number; size?: number; dim?: number; color?: string }> = ({ i, y, tex, start, end = INF, size = 76, dim = 1, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: cx7(i) - CELL / 2, top: y, width: CELL, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, start, 6) * dim * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.1, p)})` }}><Tex tex={tex} size={size} color={color} /></div>;
};

const Rectangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const R1 = 130, R2 = 235;
  const XY = vc('xy');
  const row1 = [XY, '+', '1', '=', `2${X_}`, '+', `2${Y_}`];
  const u2x = wf(scene, 0, 'two', 0);
  const u2y = wf(scene, 0, 'two', 1);
  const fly2x = wf(scene, 0, 'two', 2);
  const fly2y = wf(scene, 0, 'two', 3);
  const minus1 = wf(scene, 0, 'minus');
  const minus2 = wf(scene, 0, 'minus', 1);
  const rectCx = 960, rectCy = 555, W = 340, H = 420, E = 180;
  const x0 = rectCx - W / 2, y0 = rectCy - H / 2;
  const tileAt = wf(scene, 3, 'four');
  return (
    <>
      {/* row 1: the equation as it was */}
      <Win from={0} to={L2}>
        {row1.map((t, i) => <Cell key={i} i={i} y={R1} tex={t} start={0} dim={f >= wf(scene, 0, 'minus', 2) ? 0.15 : f >= fly2x ? 0.5 : 1} />)}
        {f >= u2x && f < fly2x + 4 && <div style={{ position: 'absolute', left: cx7(4) - 56, top: R1 + 92, width: 112, height: 9, borderRadius: 5, background: AMB, opacity: ease(f, u2x, 8) }} />}
        {f >= u2y && f < fly2y + 4 && <div style={{ position: 'absolute', left: cx7(6) - 56, top: R1 + 92, width: 112, height: 9, borderRadius: 5, background: AMB, opacity: ease(f, u2y, 8) }} />}
      </Win>
      {/* row 2: the terms travel down */}
      <Win from={wf(scene, 0, 'x', 1) - 2} to={L3 + 6}>
        <Cell i={0} y={R2} tex={XY} start={wf(scene, 0, 'x', 1)} />
        <Cell i={1} y={R2} tex="-" start={minus1} />
        <Fly from={[cx7(4), R1]} to={[cx7(2), R2]} start={fly2x - 4} tex={`2${X_}`} />
        <Cell i={3} y={R2} tex="-" start={minus2} />
        <Fly from={[cx7(6), R1]} to={[cx7(4), R2]} start={fly2y - 4} tex={`2${Y_}`} />
        <Cell i={5} y={R2} tex="=" start={wf(scene, 0, 'is')} />
        <Fly from={[cx7(2), R1]} to={[cx7(6), R2]} start={wf(scene, 0, 'is')} tex="-1" dur={20} arc={25} />
      </Win>
      {/* the rectangle */}
      <RectModel cx={rectCx} cy={rectCy} W={W} H={H} n={2} sw={90} show={wf(scene, 1, 'picture')} split={L3 + 2} cutV={wf(scene, 2, 'columns', 0, -6)} cutH={wf(scene, 2, 'rows')}
        dx={370} dy={170} flash={wf(scene, 3, 'cut')} tile={tileAt} tileLabel="+4" hl={wf(scene, 3, 'left')} end={L5 + 6}
        vLabel="2y" vLabelAt={wf(scene, 2, 'y')} hLabel="2x" hLabelAt={wf(scene, 2, 'x')} />
      <Win from={L2} to={L5 + 6}>
        {/* original side labels */}
        <Label x={rectCx} y={y0 + H + 16} start={wf(scene, 1, 'x')} end={wf(scene, 3, 'left')} size={60} weight={900}><Tex tex={X_} size={60} /></Label>
        <Label x={x0 - 56} y={rectCy - 40} start={wf(scene, 1, 'y')} end={wf(scene, 3, 'left')} size={60} weight={900}><Tex tex={Y_} size={60} /></Label>
        <Label x={rectCx} y={rectCy - 40} start={wf(scene, 1, 'x', 1)} end={L3 + 2} size={72} weight={900} color={VIO}><Tex tex={XY} size={72} /></Label>
        {/* L4 */}
        <Label x={x0 + W - E / 2} y={y0 + 66} start={wf(scene, 3, 'two', 0)} end={tileAt} size={56} weight={900} color={RED}>2 × 2</Label>
        <Label x={x0 + W - E + 12} y={y0 + E + 30} center={false} start={wf(scene, 3, 'cut', 0)} size={52} weight={900} color={RED}>cut twice</Label>
        <Label x={x0 + (W - E) / 2} y={y0 + H + 16} start={wf(scene, 3, 'minus')} size={60} weight={900} color={OK}><Tex tex={`${X_} - 2`} size={60} color="#21c45d" /></Label>
        <Label x={x0 - 200} center={false} y={y0 + E + (H - E) / 2 - 40} start={wf(scene, 3, 'minus', 1)} size={60} weight={900} color={OK}><Tex tex={`${Y_} - 2`} size={60} color="#21c45d" /></Label>
      </Win>
      {/* L5: add 4 to both sides, then factor */}
      <EqSplit x={960} y={375} center size={68} parts={[[T`${XY} - 2${X_} - 2${Y_}`, wf(scene, 4, 'add')], [T`+ 4`, wf(scene, 4, 'four')], ['=', wf(scene, 4, 'both')], [T`-1 + 4`, wf(scene, 4, 'sides', 0, 6)]]} />
      <EqSplit x={960} y={500} center size={96} lastColor={OK} parts={[[T`(${X_} - 2)`, wf(scene, 4, 'x')], [T`(${Y_} - 2)`, wf(scene, 4, 'y')], ['=', wf(scene, 4, 'equals')], [T`3`, wf(scene, 4, 'three')]]} />
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const lockOp = ease(f, wf(scene, 3, 'gap'), 10);
  const leftPlate = f >= wf(scene, 4, 'fifteen') ? <PT tex={'15'} s={0.55} /> : f >= wf(scene, 3, 'three') ? <PT tex={T`${G_}\cdot 3`} s={0.55} /> : <PT tex={T`${G_}\cdot ${X_}`} s={0.55} />;
  const rightPlate = f >= wf(scene, 4, 'twenty-five') ? <PT tex={'25'} s={0.55} /> : f >= wf(scene, 3, 'five') ? <PT tex={T`${G_}\cdot 5`} s={0.55} /> : <PT tex={T`${G_}\cdot ${Y_}`} s={0.55} />;
  return (
    <>
      <EqSplit x={960} y={125} center size={64} parts={[[T`(${X_} - 2)(${Y_} - 2) = 3`, 0]]} dim={0.9} />
      <Win from={0} to={L5}>
        {/* L1 */}
        <EqSplit x={100} y={225} parts={[[T`3 =`, wf(scene, 0, 'three')], [T`1`, wf(scene, 0, 'one')], [T`\times 3`, wf(scene, 0, 'three', 1)]]} />
        <Chip x={520} y={225} start={wf(scene, 0, 'prime')} color={GRN} soft size={48}>prime</Chip>
        <EqSplit x={100} y={325} parts={[[T`${X_} - 2 =`, wf(scene, 0, 'x')], [T`1`, wf(scene, 0, 'one')]]} />
        <EqSplit x={100} y={425} parts={[[T`${Y_} - 2 =`, wf(scene, 0, 'y')], [T`3`, wf(scene, 0, 'three', 1)]]} />
        <EqSplit x={100} y={525} size={56} color={C.muted} parts={[[`${X_} < ${Y_}`, wf(scene, 0, 'smaller')]]} />
        {/* L2: the negative pair is out */}
        <EqSplit x={100} y={620} parts={[[T`(-1)`, wf(scene, 1, 'one')], [T`\times`, wf(scene, 1, 'times')], [T`(-3)`, wf(scene, 1, 'three')]]} color={RED} />
        <EqSplit x={100} y={710} parts={[[T`${Y_} = -1`, wf(scene, 1, 'negative', 1)]]} color={RED} />
        <Strike x={90} y={668} w={420} start={wf(scene, 1, 'out')} />
        <Strike x={90} y={758} w={300} start={wf(scene, 1, 'out', 0, 8)} />
      </Win>
      <Win from={0} to={L5}>
        <EqSplit x={1000} y={225} size={72} parts={[[T`${X_} =`, wf(scene, 2, 'x')], [T`3`, wf(scene, 2, 'three')]]} lastColor={OK} />
        <EqSplit x={1000} y={320} size={72} parts={[[T`${Y_} =`, wf(scene, 2, 'y')], [T`5`, wf(scene, 2, 'five')]]} lastColor={OK} />
        <Win from={0} to={L4}>
          <Chip x={1000} y={420} start={wf(scene, 2, 'share')} color={OK} soft size={48}>share no factor ✓</Chip>
        </Win>
      </Win>
      {/* L4: the gap (stays to the end so g = 5 is up for a while) */}
      <Win from={L4} to={INF}>
        <Pair cx={1640} cy={400} s={0.55} left={leftPlate} right={rightPlate} lAt={wf(scene, 3, 'three')} rAt={wf(scene, 3, 'five')} op={lockOp} />
        <ArcApart cx={1640} cy={400} s={0.55} start={wf(scene, 3, 'gap')} label="10" labelAt={wf(scene, 3, 'ten')} size={64} lift={50} />
        <EqSplit x={1000} y={560} size={64} parts={[[T`5${G_}`, wf(scene, 3, 'five')], [T`- 3${G_}`, wf(scene, 3, 'three')], [T`= 2${G_}`, wf(scene, 3, 'two')]]} />
        <EqSplit x={1000} y={645} size={64} parts={[[T`2${G_} =`, wf(scene, 3, 'g', 2)], [T`10`, wf(scene, 3, 'ten')]]} />
        <EqSplit x={1000} y={730} size={64} lastColor={OK} parts={[[T`${G_} =`, wf(scene, 3, 'g', 3)], [T`5`, wf(scene, 3, 'five', 1)]]} />
      </Win>
      {/* L5-L7: the numbers and their sum */}
      <Win from={L5} to={INF}>
        <EqSplit x={100} y={225} size={72} parts={[[T`5 \times 3 =`, wf(scene, 4, 'five')], [T`15`, wf(scene, 4, 'fifteen')]]} lastColor={OK} />
        <EqSplit x={100} y={335} size={72} parts={[[T`5 \times 5 =`, wf(scene, 4, 'five', 1)], [T`25`, wf(scene, 4, 'twenty-five')]]} lastColor={OK} />
        <EqSplit x={100} y={470} size={88} parts={[[T`15 + 25 =`, wf(scene, 5, 'sum')], [f >= L7 ? T`${okc('40')}` : '?', f >= L7 ? L7 : wf(scene, 5, 'is')]]} />
        <ChoiceRow x={100} y={680} size={60} start={L6} greenAt={end} />
        <Confetti x={400} y={690} start={end} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const ROWS: { sum: string; nums: [string, string]; lg: [string, string, string]; twice: string; ok: boolean }[] = [
  { sum: '20', nums: ['5', '15'], lg: ['15', '5', '20'], twice: '40', ok: false },
  { sum: '30', nums: ['10', '20'], lg: ['20', '10', '30'], twice: '60', ok: false },
  { sum: '40', nums: ['15', '25'], lg: ['75', '5', '80'], twice: '80', ok: true },
  { sum: '50', nums: ['20', '30'], lg: ['60', '10', '70'], twice: '100', ok: false },
  { sum: '60', nums: ['25', '35'], lg: ['175', '5', '180'], twice: '120', ok: false },
];
const CX = { sum: 130, nums: 330, lg: 790, twice: 1420 };
const RY = (k: number) => 322 + k * 92;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sz = 56;
  const fadeT = 1 - 0.96 * ease(f, wf(scene, 7, 'when', 1, -6), 14);
  const rowTimes = [
    { sum: wf(scene, 1, 'twenty'), n0: wf(scene, 1, 'five'), n1: wf(scene, 1, 'fifteen'), a: wf(scene, 1, 'fifteen', 1), b: wf(scene, 1, 'five', 1), c: wf(scene, 1, 'twenty', 1), t: wf(scene, 1, 'forty') },
    { sum: wf(scene, 2, 'thirty'), n0: wf(scene, 2, 'ten'), n1: wf(scene, 2, 'twenty'), a: wf(scene, 2, 'twenty', 1), b: wf(scene, 2, 'ten', 1), c: wf(scene, 2, 'thirty', 1), t: wf(scene, 2, 'sixty') },
    { sum: wf(scene, 3, 'forty'), n0: wf(scene, 3, 'fifteen'), n1: wf(scene, 3, 'twenty-five'), a: wf(scene, 3, 'seventy-five'), b: wf(scene, 3, 'five'), c: wf(scene, 3, 'eighty'), t: wf(scene, 3, 'two') },
    { sum: wf(scene, 4, 'fifty'), n0: wf(scene, 4, 'twenty'), n1: wf(scene, 4, 'thirty'), a: wf(scene, 4, 'sixty'), b: wf(scene, 4, 'ten'), c: wf(scene, 4, 'seventy'), t: wf(scene, 4, 'one') },
    { sum: wf(scene, 5, 'sixty'), n0: wf(scene, 5, 'twenty-five'), n1: wf(scene, 5, 'thirty-five'), a: 0, b: 0, c: 0, t: wf(scene, 6, 'one', 1) },
  ];
  return (
    <>
      <Win from={0} to={INF}>
        <div style={{ position: 'absolute', inset: 0, opacity: fadeT }}>
          <EqSplit x={110} y={128} size={56} parts={[[T`\text{small} = (\text{sum} - 10)`, wf(scene, 0, 'take')], [T`\div 2`, wf(scene, 0, 'halve')]]} />
          <EqSplit x={1050} y={128} size={56} parts={[[T`\text{big} = \text{small} + 10`, wf(scene, 0, 'small')]]} />
          {[['sum', CX.sum], ['numbers', CX.nums], ['LCM + GCF', CX.lg], ['2 × sum', CX.twice]].map(([t, x]) => (
            <Label key={t as string} x={x as number} y={238} center={false} start={wf(scene, 0, 'test')} size={48} weight={900} color={C.muted}>{t}</Label>
          ))}
          {ROWS.map((r, k) => {
            const t = rowTimes[k];
            const last = k === 4;
            const y = RY(k);
            const tc = r.ok ? OK : RED;
            return (
              <div key={k}>
                {r.ok && <Card x={90} y={y - 12} w={1700} h={96} start={t.sum} color={OK} />}
                <EqSplit x={CX.sum} y={y} size={sz} parts={[[r.sum, t.sum]]} />
                <EqSplit x={CX.nums} y={y} size={sz} parts={[[`${r.nums[0]},`, t.n0], [r.nums[1], t.n1]]} />
                {!last && <EqSplit x={CX.lg} y={y} size={sz} parts={[[r.lg[0], t.a], [`+ ${r.lg[1]}`, t.b], [`= ${r.lg[2]}`, t.c]]} />}
                {last && <EqSplit x={CX.lg} y={y} size={sz} end={wf(scene, 6, 'their')} parts={[[T`\text{GCF } 5,`, wf(scene, 5, 'five')], [T`\text{LCM } 175`, wf(scene, 5, 'one')]]} />}
                {last && <EqSplit x={CX.lg} y={y} size={sz} parts={[[T`175 + 5 =`, wf(scene, 6, 'their')], [T`180`, wf(scene, 6, 'one')]]} />}
                <EqSplit x={CX.twice} y={y} size={sz} color={tc} parts={[[r.twice, t.t], [<span key="m">{r.ok ? '✓' : '✗'}</span>, t.t + 8]]} />
              </div>
            );
          })}
        </div>
      </Win>
      <Win from={wf(scene, 7, 'when', 1, -2)} to={INF}>
        <Chip x={960} y={330} center start={wf(scene, 7, 'when', 1)} color={VIO} size={64}>Choices given? Test them.</Chip>
        <Chip x={960} y={470} center start={wf(scene, 7, 'solution')} color={GRN} soft size={64}>No choices? Solution 1.</Chip>
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Card x={100} y={160} w={1720} h={660} start={0} />
      {/* L1-L2: dropped "twice" */}
      <Win from={0} to={L3}>
        <Chip x={150} y={215} start={wf(scene, 0, 'twenty')} color={RED} size={60}>20</Chip>
        <Chip x={310} y={215} start={wf(scene, 0, 'thirty')} color={RED} size={60}>30</Chip>
        <Label x={520} y={222} center={false} start={wf(scene, 0, 'dropped')} size={56} color={RED}>dropped the word <i>twice</i></Label>
        <EqSplit x={150} y={380} parts={[[T`15`, wf(scene, 1, 'fifteen')], [T`+ 5`, wf(scene, 1, 'five')], [T`= 20`, wf(scene, 1, 'twenty')]]} />
        <EqSplit x={150} y={490} parts={[[T`20`, wf(scene, 1, 'twenty', 1)], [T`+ 10`, wf(scene, 1, 'ten')], [T`= 30`, wf(scene, 1, 'thirty')]]} />
        <Label x={150} y={620} center={false} start={wf(scene, 1, 'just')} size={56} color={RED}>= just the sum</Label>
        <Label x={150} y={700} center={false} start={wf(scene, 1, 'not')} size={56} color={RED}>not 2 × sum</Label>
      </Win>
      {/* L3: forgot g */}
      <Win from={L3} to={INF}>
        <Chip x={150} y={215} start={wf(scene, 2, 'forgot')} color={RED} size={60}>Forgot × g</Chip>
        <EqSplit x={150} y={350} size={80} parts={[[T`3 + 5 =`, wf(scene, 2, 'three')], [T`8`, wf(scene, 2, 'eight')]]} lastColor={RED} />
        <Label x={640} y={372} center={false} start={wf(scene, 2, 'eight', 0, 8)} size={52} color={RED}>8 is not a choice</Label>
        <EqSplit x={150} y={520} size={72} parts={[[T`5 \times 3 =`, wf(scene, 2, 'multiply')], [T`15`, wf(scene, 2, 'multiply', 0, 6)]]} lastColor={OK} dim={0.55} />
        <EqSplit x={150} y={620} size={72} parts={[[T`5 \times 5 =`, wf(scene, 2, 'by')], [T`25`, wf(scene, 2, 'by', 0, 6)]]} lastColor={OK} dim={0.55} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Rev: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) }}>{children}</span>;
};
const VCard: React.FC<{ scene: Scene; sz: number; w: number; x: number; y: number }> = ({ scene, sz, w, x, y }) => {
  const f = useCurrentFrame();
  const l1 = scene.id === 'variant';
  const t = (i: number, p: string, nth = 0) => (l1 ? wf(scene, i, p, nth) : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Rev at={t(0, 'two')}>Two positive whole numbers differ by </Rev><Rev at={t(0, 'four')}>4</Rev><Rev at={t(0, 'four')}>. </Rev>
      <Rev at={t(1, 'their')}>Their LCM plus their GCF is </Rev><Rev at={t(1, 'three')}>3</Rev><Rev at={t(1, 'times')}> times their sum. </Rev><Rev at={t(1, 'what')}>What is their sum?</Rev>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard scene={scene} sz={56} w={1060} x={60} y={250} />
    <Pair cx={1500} cy={520} s={0.8} left={<PT tex="?" s={0.8} />} right={<PT tex="?" s={0.8} />} />
    <ArcApart cx={1500} cy={520} s={0.8} start={wf(scene, 0, 'four')} label="4 apart" labelAt={wf(scene, 0, 'four')} size={60} lift={60} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1080, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        Two positive whole numbers differ by 4. Their LCM plus their GCF is 3 times their sum. What is their sum?
      </div>
      <Pair cx={500} cy={710} s={0.5} left={<PT tex="?" s={0.5} />} right={<PT tex="?" s={0.5} />} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const XY = vc('xy');
  const lA = f >= wf(scene, 4, 'ten');
  const rA = f >= wf(scene, 4, 'fourteen');
  const mark = (t: string) => <span key={t}>{t}</span>;
  return (
    <>
      {/* L1-L2: pull out g, the same rectangle */}
      <Win from={0} to={L3}>
        <EqSplit x={100} y={135} size={68} parts={[[XY, wf(scene, 0, 'x')], [T`+ 1`, wf(scene, 0, 'one')], ['=', wf(scene, 0, 'equals')], [T`3${X_}`, wf(scene, 0, 'three')], [T`+ 3${Y_}`, wf(scene, 0, 'three', 1)]]} />
        <RectModel cx={460} cy={590} W={320} H={400} n={3} sw={55} show={L2 + 8} split={wf(scene, 1, 'cut')} cutV={wf(scene, 1, 'columns', 0, -8)} cutH={wf(scene, 1, 'rows', 0, -8)}
          dx={220} dy={158} tile={wf(scene, 1, 'columns', 0, 28)} hl={wf(scene, 1, 'x')} end={L3 + 4} />
        <EqSplit x={1080} y={470} size={72} lastColor={OK} parts={[[T`(${X_} - 3)`, wf(scene, 1, 'x')], [T`(${Y_} - 3)`, wf(scene, 1, 'y')], ['=', wf(scene, 1, 'is')], [T`8`, wf(scene, 1, 'eight')]]} />
      </Win>
      {/* L3-L4: factor pairs, then g */}
      <Win from={L3} to={L6}>
        <EqSplit x={960} y={125} center size={64} parts={[[T`(${X_} - 3)(${Y_} - 3) = 8`, 0]]} dim={0.9} />
        <EqSplit x={100} y={225} size={64} parts={[[T`8 =`, wf(scene, 2, 'eight')], [T`1 \times 8`, wf(scene, 2, 'one')], [T`\Rightarrow ${X_} = 4`, wf(scene, 2, 'four', 1)], [T`, ${Y_} = 11`, wf(scene, 2, 'eleven')]]} />
        <EqSplit x={100} y={325} size={64} parts={[[T`8 =`, wf(scene, 2, 'or')], [T`2 \times 4`, wf(scene, 2, 'two')], [T`\Rightarrow ${X_} = 5`, wf(scene, 2, 'five')], [T`, ${Y_} = 7`, wf(scene, 2, 'seven')]]} />
        <EqSplit x={100} y={440} size={64} parts={[[T`11 - 4 =`, wf(scene, 3, 'eleven')], [T`7`, wf(scene, 3, 'seven')]]} />
        <EqSplit x={100} y={530} size={64} color={RED} parts={[[T`7${G_}`, wf(scene, 3, 'seven', 1)], [T`= 4`, wf(scene, 3, 'four', 1)], [mark('✗'), wf(scene, 3, 'four', 1, 14)]]} />
        <EqSplit x={100} y={650} size={64} parts={[[T`7`, wf(scene, 3, 'seven', 2)], [T`- 5`, wf(scene, 3, 'five')], [T`= 2`, wf(scene, 3, 'two')]]} />
        <EqSplit x={100} y={745} size={64} lastColor={OK} parts={[[T`2${G_} = 4,`, wf(scene, 3, 'so')], [T`${G_} = 2`, wf(scene, 3, 'two', 1)]]} />
      </Win>
      {/* L5: the numbers */}
      <Win from={L5} to={INF}>
        <Pair cx={1480} cy={420} s={0.7} left={lA ? <PT tex="10" s={0.7} /> : <PT tex="?" s={0.7} />} right={rA ? <PT tex="14" s={0.7} /> : <PT tex="?" s={0.7} />} lAt={wf(scene, 4, 'ten')} rAt={wf(scene, 4, 'fourteen')} />
        <EqSplit x={1180} y={640} size={64} parts={[[T`70`, wf(scene, 4, 'seventy')], [T`+ 2`, wf(scene, 4, 'two')], [T`= 72`, wf(scene, 4, 'seventy-two')]]} />
        <EqSplit x={1180} y={730} size={64} parts={[[T`72 = 3 \times`, wf(scene, 4, 'three')], [T`(\text{sum})`, wf(scene, 4, 'their')]]} />
      </Win>
      {/* L6-L7 */}
      <Win from={L6} to={INF}>
        <EqSplit x={160} y={380} size={110} parts={[[T`10 + 14 =`, wf(scene, 5, 'sum')], [f >= L7 ? T`${okc('24')}` : '?', f >= L7 ? L7 : wf(scene, 5, 'is')]]} />
        <Confetti x={700} y={520} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const pill = (y: number, color: string, start: number, children: React.ReactNode, soft = false) => <Chip x={120} y={y} start={start} color={color} soft={soft} size={56}>{children}</Chip>;
  return (
    <>
      {pill(200, GRN, wf(scene, 0, 'pull'), <>1. Pull out the GCF: <Tex tex={T`g \cdot x,\ g \cdot y`} size={56} color="#fff" /></>)}
      {pill(350, VIO, wf(scene, 0, 'let'), <>2. Rectangle trick: factor</>)}
      <SignOff start={at(scene, 1, 0.1)} text="Draw that rectangle on your next tough one. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-rectangle': Rectangle,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two lockers with "?" plates, the 10-apart arc and the rule. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crack the', <span key="u" style={{ color: RED }}>Pair?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Pair cx={330} cy={330} s={0.66} left={<Tex tex="?" size={150} />} right={<Tex tex="?" size={150} />} />
      <ArcApart cx={330} cy={330} s={0.66} start={-100} label="10 apart" size={64} lift={46} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center' }}>
        <Tex tex={T`\text{LCM} + \text{GCF} = 2 \times \text{sum}`} size={50} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
