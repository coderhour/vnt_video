import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-thousand-divisors-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // twos
const VIO = C.violet; // fives
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';
const PAPER = '#fbf3df';
const PAPER_LINE = '#e6d9b4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const TOK = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = TOK(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame of the k-th spoken word of line i. */
const wi = (s: Scene, i: number, k: number, off = 0) => s.lines[i].from + WS(s, i)[k][1] + off;
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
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

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m2, 'zeros are at the end')} of the product of {mk(m1, 'all the positive divisors')} of <Tex tex="1000" size={sz} />?
    </div>
  );
};
const CHOICES = ['3', '8', '16', '24', '48'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{LETTERS[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the paper strip ----------
const CW = 114, CH = 130, X0 = 48;
const cellFont = (t: string) => (t.length <= 2 ? 64 : t.length === 3 ? 54 : 48);
const Cell: React.FC<{ x: number; y: number; w: number; t: string; shown: boolean; gold?: boolean; empty?: boolean }> = ({ x, y, w, t, shown, gold = false, empty = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: CH, boxSizing: 'border-box', borderRadius: 18, background: gold ? 'rgba(245,159,10,0.2)' : '#fff', border: `5px solid ${gold ? AMB : PAPER_LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cellFont(t), letterSpacing: t.length > 3 ? -2 : t.length === 3 ? -1 : 0, fontWeight: t.length > 3 ? 800 : 900, color: C.ink, opacity: empty ? 0.0 : 1 }}>
    {shown ? t : ''}
  </div>
);
const Paper: React.FC<{ x: number; y: number; w: number; h?: number; o?: number }> = ({ x, y, w, h = CH + 36, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y - 18, width: w, height: h, borderRadius: 26, background: PAPER, border: `4px solid ${PAPER_LINE}`, boxShadow: '0 8px 22px rgba(60,50,20,0.14)', opacity: o }} />
);

type FoldCfg = { r: number; creaseX: number; start: number; dur?: number; rowH: number };
/** A strip of cells. `appear[k]` = frame cell k's number shows (empty slot before). With `fold`, cells r.. flip about creaseX
 *  as one rigid panel and land under the left half (numbers always readable, the panel squeezes through zero width). */
const FoldStrip: React.FC<{ items: string[]; x0?: number; y: number; cw?: number; appear: number[]; slotsAt?: number; fold?: FoldCfg; gold?: number; goldAt?: number; end?: number }> = ({
  items, x0 = X0, y, cw = CW, appear, slotsAt = 0, fold, gold, goldAt = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < slotsAt || f >= end) return null;
  const n = items.length;
  const r = fold ? fold.r : n;
  const p = fold ? ease(f, fold.start, fold.dur ?? 70) : 0;
  const cos = Math.cos(Math.PI * p);
  const left = items.slice(0, r);
  const mirror = (k: number) => (fold ? 2 * fold.creaseX - (x0 + k * cw) - cw : 0);
  const o = ease(f, slotsAt, 10) * (1 - ease(f, end - 7, 7));
  const cellAt = (k: number, x: number, yy: number) => (
    <Cell key={k} x={x} y={yy} w={cw} t={items[k]} shown={f >= appear[k]} gold={gold === k && f >= goldAt} />
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Paper x={x0 - 14} y={y} w={r * cw + 28 + (fold ? 0 : 0)} />
      {left.map((_, k) => cellAt(k, x0 + k * cw, y))}
      {fold && (
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${fold.creaseX}px 0px`, transform: `translateY(${ease(f, fold.start, fold.dur ?? 70) * fold.rowH}px) scaleX(${Math.abs(cos)})`, filter: `brightness(${1 - 0.22 * Math.sin(Math.PI * p)})` }}>
          {p < 0.5 ? (
            <>
              <Paper x={x0 + r * cw + 14} y={y} w={(n - r) * cw} />
              {range(n - r).map((j) => cellAt(r + j, x0 + (r + j) * cw, y))}
            </>
          ) : (
            <>
              <Paper x={mirror(n - 1) - 14} y={y} w={(n - r) * cw + 28} />
              {range(n - r).map((j) => cellAt(n - 1 - j, mirror(n - 1 - j), y))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

// ---------- intro strip: 1 × 2 × 4 × 5 × 8 × … × 1000 = ? ----------
const PCell: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ minWidth: 112, height: 130, boxSizing: 'border-box', padding: '0 14px', background: '#fff', border: `5px solid ${PAPER_LINE}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: t.length > 3 ? 62 : 76, fontWeight: 900 }}>{t}</div>
);
const IntroStrip: React.FC<{ reveal?: number; qAt?: number; qColor?: string; pulse?: boolean }> = ({ reveal = 1, qAt = 0, qColor = C.ink, pulse = false }) => {
  const f = useCurrentFrame();
  const q = ease(f, qAt, 10);
  const s = pulse ? 1 + 0.12 * Math.sin(f / 5) * q : 1;
  return (
    <div style={{ clipPath: `inset(-30px ${(1 - reveal) * 100}% -30px 0 round 28px)`, background: PAPER, border: `4px solid ${PAPER_LINE}`, borderRadius: 28, padding: '28px 36px', boxShadow: '0 8px 22px rgba(60,50,20,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', width: 1560, boxSizing: 'border-box' }}>
      {['1', '2', '4', '5', '8', '…', '1000'].map((t, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {i > 0 && <span style={{ fontSize: 60, fontWeight: 800, color: MET }}>×</span>}
          <PCell t={t} />
        </div>
      ))}
      <span style={{ fontSize: 84, fontWeight: 900, marginLeft: 8 }}>=</span>
      <span style={{ fontSize: 120, fontWeight: 900, color: qColor, opacity: q, display: 'inline-block', transform: `scale(${s})` }}>?</span>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = ease(f, 6, 120);
  const qAt = wf(scene, 0, 'multiplies');
  return (
    <>
      <div style={{ position: 'absolute', left: 180, top: 400 }}>
        <IntroStrip reveal={rev} qAt={qAt} qColor={RED} pulse />
      </div>
      <Chip x={180} y={290} start={wf(scene, 0, 'marisol')} color={VIO} size={52}>Marisol</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 22);
  const pulses = [wf(scene, 3, 'three'), wf(scene, 3, 'eight'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'forty-eight')];
  return (
    <>
      <div style={{ position: 'absolute', left: 180 + 312 * k, top: 400 + 250 * k, transformOrigin: '0 0', transform: `scale(${1 - 0.4 * k})` }}>
        <IntroStrip qAt={0} qColor={RED} />
      </div>
      <QCard x={60} y={130} w={1800} sz={56} m1={wf(scene, 1, 'all the positive divisors')} m2={wf(scene, 2, 'zeros')} />
      <ChoiceRow x={120} y={370} size={56} pulses={pulses} start={6} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={320} size={48} />
      <Win from={0} to={L2}>
        <Eq x={80} y={470} start={wf(scene, 0, 'eight')} tex={T`1000 \div 8 = 125`} size={72} />
        <Eq x={1000} y={470} start={wf(scene, 0, 'twenty-five')} tex={T`1000 \div 125 = 8`} size={72} />
        <Chip x={960} y={640} center start={wf(scene, 0, 'no')} color={GRN} soft size={56}>no remainder</Chip>
      </Win>
      <div style={{ position: 'absolute', left: 470, top: 460, opacity: ease(f, L2, 10), transform: `scale(${0.92 + 0.08 * ease(f, L2, 12)})`, whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1 }}>
          <span>1</span>
          <span style={{ marginLeft: 12, padding: '0 14px', border: `8px solid ${GRN}`, borderRadius: 22, color: GRN, opacity: ease(f, wf(scene, 1, 'ends'), 10) * 0.6 + 0.4 }}>000</span>
        </div>
      </div>
      <Label x={800} y={680} start={wf(scene, 1, 'three')} size={60} color={GRN}>3 zeros</Label>
      <div style={{ position: 'absolute', left: 1180, top: 480, opacity: 0.45 * ease(f, wf(scene, 1, 'we'), 14), whiteSpace: 'nowrap' }}>
        <Tex tex={T`\text{product} = \;?\,\ldots\,000`} size={72} />
      </div>
      <Label x={1480} y={600} start={wf(scene, 1, 'zeros', 0, 0, 1)} size={56} color={VIO}>how many zeros?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} sz={48} y={150} x={60} />
    <ChoiceRow x={60} y={430} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the list ----------
const DIVS = ['1', '2', '4', '5', '8', '10', '20', '25', '40', '50', '100', '125', '200', '250', '500', '1000'];
const ListScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = sq8(scene, 1);
  const a2 = [8, 52, 94, 164, 219, 266, 319, 348].map((t) => scene.lines[2].from + t);
  const appear = [...a1, ...a2];
  const cnt = wf(scene, 0, 'sixteen');
  return (
    <>
      <FoldStrip items={DIVS} y={330} appear={appear} slotsAt={wf(scene, 0, 'list')} />
      <div style={{ position: 'absolute', right: 70, top: 150, opacity: ease(f, cnt, 10), transform: `scale(${0.9 + 0.1 * pop(f, cnt)})`, background: '#fff', border: `5px solid ${GRN}`, borderRadius: 999, padding: '6px 34px', fontSize: 60, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>16 divisors</div>
    </>
  );
};
function sq8(scene: Scene, i: number) {
  return range(8).map((k) => wi(scene, i, k));
}

// ---------- solution 1: fold ----------
const FS = 1.5; // fold block scale after the fold
const BL = 276; // left of the folded block
const FCW = CW * FS;
const colCX = (j: number) => BL + FCW * j + FCW / 2;
const Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const foldAt = wf(scene, 0, 'fold');
  const grow = ease(f, at(scene, 1) - 4, 30);
  const sc = 1 + (FS - 1) * grow;
  const tx = 0 + (BL - FS * X0) * grow;
  const ty = 0 + (170 - FS * 300) * grow;
  // column events: [column, glow start, '= 1000' label start]
  const ev: [number, number, number][] = [
    [0, wi(scene, 1, 0), wf(scene, 1, 'is')],
    [1, wf(scene, 1, 'two'), wf(scene, 1, 'again')],
    [2, wi(scene, 2, 0), wi(scene, 2, 5, -6)],
    [3, wf(scene, 2, 'five'), wi(scene, 2, 9, -14)],
    [4, wf(scene, 2, 'eight'), wi(scene, 2, 13, 14)],
    [5, wi(scene, 3, 0), wf(scene, 3, 'twenty', 0, -10)],
    [6, wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-five', 0, -8)],
    [7, wf(scene, 3, 'twenty-five'), wf(scene, 3, 'forty', 0, 12)],
  ];
  const gl = (c: number) => {
    const s = ev[c][1];
    const e = c < 7 ? ev[c + 1][1] : at(scene, 4) - 6;
    return f >= s && f < e;
  };
  const eqAt = wf(scene, 4, 'so');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
        <FoldStrip items={DIVS} y={300} appear={range(16).map(() => 0)} fold={{ r: 8, creaseX: X0 + 8 * CW, start: foldAt, dur: 66, rowH: 150 }} />
      </div>
      {ev.map(([c, , lab]) => (
        <Label key={c} x={colCX(c)} y={612} start={lab} size={52} weight={900} color={GRN}>=1000</Label>
      ))}
      {ev.map(([c]) => gl(c) && (
        <div key={c} style={{ position: 'absolute', left: BL + FCW * c - 5, top: 150, width: FCW + 10, height: 462, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${AMB}`, background: 'rgba(245,159,10,0.10)', opacity: ease(f, ev[c][1], 8) }} />
      ))}
      <Label x={960} y={720} start={wf(scene, 3, 'every')} end={eqAt} size={56} color={GRN}>every pair makes 1000</Label>
      <Eq x={960} y={730} center start={eqAt} tex={T`\text{partner} = 1000 \div \text{divisor}`} size={64} />
      {f >= wf(scene, 4, 'eight') && (
        <div style={{ position: 'absolute', left: BL + FCW * 4 - 5, top: 150, width: FCW + 10, height: 462, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${VIO}`, background: 'rgba(123,97,255,0.10)', opacity: ease(f, wf(scene, 4, 'eight'), 8) }} />
      )}
    </>
  );
};

// ---------- solution 1: zeros ----------
const TILE_W = 150, TW_GAP = 60;
const tileX = (j: number) => 150 + j * (TILE_W + TW_GAP);
const TAIL_X = 380, TAIL_PITCH = 135, TAIL_Y = 520;
const Zeros: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = wf(scene, 0, 'make');
  const p = ease(f, slide, 36);
  const zerosOn = wf(scene, 1, 'three');
  const flyAt = (k: number) => scene.lines[1].from + 88 + k * 11;
  const L3 = at(scene, 3);
  return (
    <>
      {range(8).map((j) => {
        const sx = colCX(j) - TILE_W / 2, sy = 612;
        const x = sx + (tileX(j) - sx) * p;
        const y = sy + (170 - sy) * p;
        const flown = ease(f, flyAt(j), 6);
        const green = ease(f, zerosOn, 10);
        return (
          <div key={j}>
            <div style={{ position: 'absolute', left: x, top: y, width: TILE_W, height: 100, boxSizing: 'border-box', background: '#fff', border: `5px solid ${PAPER_LINE}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>
              <span>1</span>
              <span style={{ color: green > 0.5 ? GRN : C.ink, opacity: 1 - flown }}>000</span>
            </div>
            {j < 7 && <div style={{ position: 'absolute', left: tileX(j) + TILE_W, top: 170, width: TW_GAP, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, color: MET, opacity: p }}>×</div>}
            {f >= flyAt(j) && (
              <div style={{ position: 'absolute', left: tileX(j) + 58 + (TAIL_X + 50 + j * TAIL_PITCH - tileX(j) - 58) * ease(f, flyAt(j), 18), top: 183 + (TAIL_Y + 13 - 183) * ease(f, flyAt(j), 18), fontSize: 64, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>000</div>
            )}
          </div>
        );
      })}
      {/* brace + 8 pairs */}
      <Win from={wf(scene, 0, 'eight')} to={INF}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={400}>
          <path d={`M ${tileX(0)} 290 Q ${tileX(0)} 312 ${tileX(0) + 40} 312 L 940 312 Q 960 312 960 328 Q 960 312 980 312 L ${tileX(7) + TILE_W - 40} 312 Q ${tileX(7) + TILE_W} 312 ${tileX(7) + TILE_W} 290`} stroke={MET} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
        <Label x={960} y={332} start={0} size={56} color={C.muted} weight={900}>8 pairs</Label>
      </Win>
      <Eq x={960} y={400} center start={wf(scene, 0, 'eighth', 0, -14)} tex={T`\text{product} = 1000^{8}`} size={72} />
      {/* tail */}
      {f >= wf(scene, 2, 'ends', 0, -10) && (
        <div style={{ position: 'absolute', left: TAIL_X, top: TAIL_Y, fontSize: 64, fontWeight: 900, opacity: ease(f, wf(scene, 2, 'ends', 0, -10), 8), transform: `scale(${pop(f, wf(scene, 2, 'ends', 0, -10))})` }}>1</div>
      )}
      {range(8).map((j) => f >= flyAt(j) + 16 && (
        <div key={j} style={{ position: 'absolute', left: TAIL_X + 50 + j * TAIL_PITCH, top: TAIL_Y, fontSize: 64, fontWeight: 900, color: GRN }}>000</div>
      ))}
      <Label x={960} y={640} start={wf(scene, 1, 'three', 0, 0, 1)} end={wf(scene, 2, 'ends')} size={60} color={GRN}>3 zeros each</Label>
      <Label x={960} y={640} start={wf(scene, 2, 'ends')} end={L3} size={72} color={VIO} weight={900}>? zeros</Label>
      <Label x={960} y={625} start={wf(scene, 3, 'twenty-four')} size={100} color={OK} weight={900}>24 zeros</Label>
      <Confetti x={960} y={660} start={wf(scene, 3, 'twenty-four')} seed={24} />
      <ChoiceRow x={120} y={745} size={52} greenAt={wf(scene, 3, 'twenty-four')} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: tens ----------
const Tens: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const f = useCurrentFrame();
  const hide = wf(scene, 2, 'hide');
  const twos = wf(scene, 2, 'twos');
  const fives = wf(scene, 2, 'fives');
  return (
    <>
      <EqSplit x={960} y={150} center size={80} parts={[[T`10 =`, wf(scene, 0, 'ten')], [gc(2), wf(scene, 0, 'two')], [T`\times`, wf(scene, 0, 'times')], [vc(5), wf(scene, 0, 'five')]]} />
      <Win from={wf(scene, 1, 'eight')} to={L2}>
        <Label x={600} y={330} start={0} size={100} weight={900}>8</Label>
        <Label x={1320} y={330} start={wf(scene, 1, 'twenty-five')} size={100} weight={900}>125</Label>
        <Chip x={600} y={500} center start={wf(scene, 1, 'no')} color={RED} soft size={52}>no zeros</Chip>
        <Chip x={1320} y={500} center start={wf(scene, 1, 'no', 0, 8)} color={RED} soft size={52}>no zeros</Chip>
      </Win>
      <Eq x={960} y={330} center start={wf(scene, 2, 'eight')} tex={T`8 \times 125 = 1000`} size={88} />
      <Eq x={636} y={448} center start={hide} tex={T`${gc(2)}\cdot${gc(2)}\cdot${gc(2)}`} size={56} />
      <Eq x={874} y={448} center start={twos} tex={T`${vc(5)}\cdot${vc(5)}\cdot${vc(5)}`} size={56} />
      {range(3).map((k) => (
        <div key={k}>
          <Eq x={480 + k * 480} y={540} center start={hide + k * 5} tex={gc(2)} size={80} />
          <Eq x={480 + k * 480 + 120} y={540} center start={twos + k * 5} tex={T`\times\, ${vc(5)}`} size={80} />
          <Eq x={480 + k * 480 + 50} y={672} center start={fives + 4 + k * 4} tex={T`= 10`} size={72} />
        </div>
      ))}
      {f >= fives && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, fives, 8) }} width={1920} height={700}>
          {range(3).map((k) => (
            <path key={k} d={`M ${480 + k * 480 - 60} 630 Q ${480 + k * 480 - 60} 652 ${480 + k * 480 - 30} 652 L ${480 + k * 480 + 150} 652 Q ${480 + k * 480 + 180} 652 ${480 + k * 480 + 180} 630`} stroke={AMB} strokeWidth={6} fill="none" strokeLinecap="round" />
          ))}
        </svg>
      )}
    </>
  );
};

// ---------- solution 2: grid ----------
const GX = 300, GY = 250, GC = 140, RX = 1000;
const gcx = (a: number) => GX + a * GC;
const gcy = (b: number) => GY + b * GC;
const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gridAt = wf(scene, 1, 'grid');
  const L8 = at(scene, 8);
  const noneAt = wf(scene, 2, 'none');
  // badge schedules: twos per column a (a twos in each of 4 cells), frames
  const twoCol: number[][] = [
    [],
    range(4).map((r) => wi(scene, 3, 5 + 0, r * 11)),
    range(4).map((r) => wf(scene, 4, 'twos') + r * 6),
    range(4).map((r) => wf(scene, 4, 'three') + r * 6),
  ];
  const rowDelay = [0, 20, 32, 44].map((d) => at(scene, 6) + d + 4);
  const fivesOn = (b: number) => rowDelay[b];
  const twosOff = at(scene, 6) + 4;
  const colGlowStart = [0, wf(scene, 3, 'next'), wf(scene, 4, 'then'), wf(scene, 4, 'three', 0, -6, 0)];
  const colGlowEnd = [0, at(scene, 4), wf(scene, 4, 'then', 0, 0, 1), at(scene, 5)];
  return (
    <>
      <Win from={0} to={L8}>
        <EqSplit x={RX} y={160} size={64} parts={[[T`1000 = ${gc('2^{3}')} \times ${vc('5^{3}')}`, wf(scene, 0, 'cubed')]]} />
        <EqSplit x={RX} y={255} size={64} parts={[[T`\text{divisor} = ${gc('2^{a}')} \times ${vc('5^{b}')}`, wf(scene, 0, 'divisor')]]} />
        {/* column + row headings */}
        {range(4).map((a) => (
          <Eq key={a} x={gcx(a) + GC / 2} y={GY - 78} center start={gridAt + a * 3} tex={gc(`2^{${a}}`)} size={64} />
        ))}
        {range(4).map((b) => (
          <Eq key={b} x={GX - 70} y={gcy(b) + 36} center start={gridAt + 12 + b * 3} tex={vc(`5^{${b}}`)} size={64} />
        ))}
        {range(4).map((b) => range(4).map((a) => {
          const v = 2 ** a * 5 ** b;
          const t = String(v);
          const st = gridAt + 8 + (a + b) * 3;
          const dim = (a === 0 && f >= noneAt && f < twosOff) || (b === 0 && f >= twosOff && f < at(scene, 7)) ? 0.35 : 1;
          const twosN = a;
          const tOn = twoCol[a][b] ?? INF;
          const fivesN = b;
          const showTwos = f >= tOn && f < twosOff;
          const showFives = f >= fivesOn(b) && b > 0;
          return (
            <div key={`${a}${b}`} style={{ position: 'absolute', left: gcx(a) + 4, top: gcy(b) + 4, width: GC - 8, height: GC - 8, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${PAPER_LINE}`, opacity: ease(f, st, 8) * dim, transform: `scale(${0.9 + 0.1 * ease(f, st, 10)})`, textAlign: 'center' }}>
              <div style={{ fontSize: t.length > 3 ? 48 : 54, fontWeight: 900, lineHeight: '66px', letterSpacing: t.length > 3 ? -2 : t.length === 3 ? -1 : 0 }}>{t}</div>
              <div style={{ fontSize: 48, fontWeight: 900, lineHeight: '56px', color: showFives ? VIO : GRN, whiteSpace: 'nowrap' }}>
                {showTwos && range(twosN).map((k) => <span key={k} style={{ marginRight: 6 }}>2</span>)}
                {showFives && range(fivesN).map((k) => <span key={k} style={{ marginRight: 6 }}>5</span>)}
              </div>
            </div>
          );
        }))}
        {/* glows */}
        {[1, 2, 3].map((a) => f >= colGlowStart[a] && f < colGlowEnd[a] && (
          <div key={a} style={{ position: 'absolute', left: gcx(a) - 2, top: GY - 4, width: GC + 4, height: GC * 4 + 8, borderRadius: 22, border: `7px solid ${GRN}`, background: 'rgba(12,194,129,0.10)', opacity: ease(f, colGlowStart[a], 8) }} />
        ))}
        {[1, 2, 3].map((b) => f >= rowDelay[b] - 4 && f < rowDelay[b] + 14 && (
          <div key={b} style={{ position: 'absolute', left: GX - 4, top: gcy(b) - 2, width: GC * 4 + 8, height: GC + 4, borderRadius: 22, border: `7px solid ${VIO}`, background: 'rgba(123,97,255,0.10)', opacity: ease(f, rowDelay[b] - 4, 6) }} />
        ))}
        <Chip x={RX} y={355} start={wf(scene, 1, 'sixteen')} color={AMB} soft size={52}>16 boxes</Chip>
        <Label x={RX} y={455} center={false} start={noneAt} end={at(scene, 3)} size={52} color={GRN}>first column: 0 twos</Label>
        <Label x={RX} y={455} center={false} start={wf(scene, 3, 'single')} end={at(scene, 4)} size={52} color={GRN}>1 two in each box</Label>
        <EqSplit x={RX} y={455} size={64} parts={[[T`4 \times (`, wf(scene, 4, 'four')], [T`0`, wf(scene, 4, 'zero')], [T`+ 1`, wf(scene, 4, 'one')], [T`+ 2`, wf(scene, 4, 'two', 0, 0, 1)], [T`+ 3 )`, wf(scene, 4, 'three', 0, 0, 1)]]} end={at(scene, 6)} />
        <EqSplit x={RX} y={555} size={64} parts={[[T`0 + 1 + 2 + 3 =`, wf(scene, 5, 'zero')], [T`6`, wf(scene, 5, 'six')]]} end={at(scene, 6)} />
        <EqSplit x={RX} y={655} size={64} parts={[[T`4 \times 6 =`, wf(scene, 5, 'four')], [gc('24'), wf(scene, 5, 'twenty-four')], [<span key="t" style={{ color: GRN, fontSize: 56 }}>twos</span>, wf(scene, 5, 'twos')]]} end={at(scene, 7)} />
        <EqSplit x={RX} y={555} size={64} parts={[[T`4 \times 6 =`, wf(scene, 6, 'there')], [vc('24'), wf(scene, 6, 'twenty-four')], [<span key="t" style={{ color: VIO, fontSize: 56 }}>fives</span>, wf(scene, 6, 'fives')]]} end={at(scene, 7)} />
        {/* pair off into tens */}
        <Win from={at(scene, 7)} to={L8}>
          {range(24).map((k) => (
            <div key={k}>
              <div style={{ position: 'absolute', left: RX + 8 + k * 36, top: 450, width: 28, height: 28, borderRadius: '50%', background: GRN, transform: `scale(${pop(f, wi(scene, 7, 1) + k * 2)})` }} />
              <div style={{ position: 'absolute', left: RX + 8 + k * 36, top: 520, width: 28, height: 28, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, wi(scene, 7, 4) + k * 2)})` }} />
              <div style={{ position: 'absolute', left: RX + 20 + k * 36, top: 482, width: 4, height: 36, background: AMB, opacity: ease(f, wf(scene, 7, 'make') + k * 1.5, 8) }} />
            </div>
          ))}
          <Eq x={RX} y={620} start={wf(scene, 7, 'product')} tex={T`\text{product} = 10^{24}`} size={72} />
        </Win>
      </Win>
      <Win from={L8} to={INF}>
        <Card x={430} y={250} w={1060} h={160} start={wf(scene, 8, 'when')} end={at(scene, 9)} color={AMB} />
        <Label x={960} y={290} start={wf(scene, 8, 'when', 0, 4)} end={at(scene, 9)} size={72} weight={900}>
          <span style={{ color: GRN }}>twos</span> ≠ <span style={{ color: VIO }}>fives</span> ?
        </Label>
        <Card x={260} y={470} w={1400} h={190} start={at(scene, 9)} color={OK} />
        <Label x={960} y={520} start={wf(scene, 9, 'then')} size={60} weight={900} color={C.ink}>count each kind → zeros = <span style={{ color: OK }}>the smaller count</span></Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CHX = 50;
const chipY = (i: number) => 175 + i * 118;
const TrapChip: React.FC<{ i: number; on: boolean }> = ({ i, on }) => {
  const green = i === 3;
  return (
    <div style={{ position: 'absolute', left: CHX, top: chipY(i), width: 240, height: 92, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap',
      background: green ? OK : '#fff', color: green ? '#fff' : on ? RED : C.ink, border: `6px solid ${green ? OK : on ? RED : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ color: green ? '#fff' : VIO }}>{LETTERS[i]}</span>{CHOICES[i]}{green ? ' ✓' : ''}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = range(5).map((i) => at(scene, i));
  const cur = Ls.filter((s) => f >= s).length - 1;
  const idx = [0, 1, 2, 4, 4];
  const CX = 360, CY = 175, CWD = 1500, CHH = 590;
  const win = (i: number) => ({ from: Ls[i], to: i < 4 ? Ls[i + 1] : INF });
  return (
    <>
      {range(5).map((i) => <TrapChip key={i} i={i} on={idx[Math.max(0, cur)] === i} />)}
      {/* A */}
      <Win {...win(0)}>
        <Card x={CX} y={CY} w={CWD} h={CHH} start={0} />
        <div style={{ position: 'absolute', left: CX + 60, top: CY + 40, display: 'flex', alignItems: 'center', fontSize: 170, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'zeros'), 10), whiteSpace: 'nowrap' }}>
          <span>1</span>
          <span style={{ marginLeft: 10, padding: '0 16px', border: `8px solid ${RED}`, borderRadius: 22, color: RED, opacity: ease(f, wf(scene, 0, 'itself'), 10) }}>000</span>
        </div>
        {range(16).map((k) => (
          <div key={k} style={{ position: 'absolute', left: CX + 70 + k * 84, top: CY + 330, width: 66, height: 90, borderRadius: 14, boxSizing: 'border-box', background: k === 15 ? RED : '#fff', border: `5px solid ${k === 15 ? RED : PAPER_LINE}`, opacity: ease(f, wf(scene, 0, 'but') + k, 6) }} />
        ))}
        <Label x={CX + CWD / 2} y={CY + 450} start={wf(scene, 0, 'just')} size={60} color={RED} weight={900}>only 1 of 16 divisors</Label>
      </Win>
      {/* B */}
      <Win {...win(1)}>
        <Card x={CX} y={CY} w={CWD} h={CHH} start={0} />
        <Label x={CX + 330} y={CY + 80} start={wf(scene, 1, 'pairs')} size={76} weight={900}>8 pairs</Label>
        <Label x={CX + 600} y={CY + 80} start={wf(scene, 1, 'pairs')} size={76} weight={900} color={MET}>→</Label>
        <Label x={CX + 900} y={CY + 80} start={wf(scene, 1, 'instead')} size={76} weight={900} color={RED}>8 zeros</Label>
        <Strike x={CX + 740} y={CY + 118} w={330} start={wf(scene, 1, 'zeros')} />
        <Label x={CX + 330} y={CY + 280} start={wf(scene, 1, 'each', 0, 4)} size={76} weight={900}>8 pairs</Label>
        <Label x={CX + 600} y={CY + 280} start={wf(scene, 1, 'brings')} size={76} weight={900} color={MET}>×</Label>
        <Label x={CX + 950} y={CY + 280} start={wf(scene, 1, 'three')} size={76} weight={900} color={GRN}>3 zeros each</Label>
      </Win>
      {/* C */}
      <Win {...win(2)}>
        <Card x={CX} y={CY} w={CWD} h={CHH} start={0} />
        <Chip x={CX + 380} y={CY + 200} center start={wf(scene, 2, 'divisors')} color={AMB} soft size={72}>16 divisors</Chip>
        <Label x={CX + 750} y={CY + 205} start={wf(scene, 2, 'not')} size={90} weight={900} color={RED}>≠</Label>
        <Chip x={CX + 1120} y={CY + 200} center start={wf(scene, 2, 'zeros', 0, 4)} color={GRN} soft size={72}>zeros</Chip>
        <Label x={CX + 380} y={CY + 330} start={wf(scene, 2, 'how')} size={56} color={C.muted}>how many numbers</Label>
      </Win>
      {/* E */}
      <Win {...win(3)}>
        <Card x={CX} y={CY} w={CWD} h={CHH} start={0} />
        {range(16).map((k) => (
          <div key={k} style={{ position: 'absolute', left: CX + 60 + (k % 8) * 175, top: CY + 50 + Math.floor(k / 8) * 110, width: 160, height: 90, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, letterSpacing: -1, opacity: ease(f, wf(scene, 3, 'copies') + k * 3, 6) }}>1000</div>
        ))}
        <Eq x={CX + CWD / 2} y={CY + 310} center start={wf(scene, 3, 'sixteenth', 0, -22)} tex={T`1000^{16}`} size={110} color={RED} />
      </Win>
      {/* E, second half */}
      <Win from={Ls[4]} to={INF}>
        <Card x={CX} y={CY} w={CWD} h={CHH} start={0} />
        <Label x={CX + 300} y={CY + 60} start={wf(scene, 4, 'two')} size={60} weight={900}>divisor</Label>
        <Label x={CX + 600} y={CY + 60} start={wf(scene, 4, 'pair')} size={60} weight={900}>divisor</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 4, 'make'), 8) }} width={1920} height={700}>
          <path d={`M ${CX + 190} ${CY + 140} Q ${CX + 190} ${CY + 170} ${CX + 230} ${CY + 170} L ${CX + 640} ${CY + 170} Q ${CX + 680} ${CY + 170} ${CX + 680} ${CY + 140}`} stroke={MET} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
        <Label x={CX + 1040} y={CY + 40} start={wf(scene, 4, 'make')} size={96} weight={900}>= 1000</Label>
        <Eq x={CX + CWD / 2} y={CY + 270} center start={wf(scene, 4, 'forty-eight')} tex={T`48 = 2 \times 24`} size={96} />
        <Label x={CX + CWD / 2} y={CY + 430} start={wf(scene, 4, 'every')} size={64} weight={900} color={RED}>every 1000 counted twice</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; x: number; y: number; sz: number }> = ({ w, x, y, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Multiply all the positive divisors of <Tex tex="100" size={sz} />. How many zeros are at the end of that product?
    </div>
  );
};
const Variant: SceneComponent = () => <VCard x={110} y={300} w={1700} sz={64} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={170} w={1100} sz={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const V_ITEMS = ['1', '2', '4', '5', '10', '20', '25', '50', '100'];
const VCW = 150, VX0 = 285, VY = 240, VROW = 170;
const vcx = (k: number) => VX0 + k * VCW + VCW / 2;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ap = [83, 108, 141, 173, 205, 244, 281, 314, 337].map((t) => scene.lines[0].from + t);
  const foldAt = wf(scene, 1, 'fold');
  const L3 = at(scene, 3);
  const lab: [number, number][] = [
    [0, wf(scene, 1, 'hundred', 0, 12)],
    [1, wf(scene, 1, 'fifty', 0, 8)],
    [2, wf(scene, 1, 'twenty-five', 0, 10)],
    [3, wf(scene, 1, 'twenty', 0, 6)],
  ];
  const mid = wf(scene, 2, 'ten');
  const loop = wf(scene, 2, 'partner');
  const cx = vcx(4);
  return (
    <>
      <FoldStrip items={V_ITEMS} x0={VX0} y={VY} cw={VCW} appear={ap} slotsAt={0} gold={4} goldAt={mid}
        fold={{ r: 5, creaseX: VX0 + 4 * VCW + VCW / 2, start: foldAt, dur: 60, rowH: VROW }} />
      {lab.map(([c, s]) => (
        <Label key={c} x={vcx(c)} y={VY + VROW + 160} start={s} end={L3} size={56} weight={900} color={GRN}>=100</Label>
      ))}
      {/* the middle one is its own partner */}
      {f >= loop && f < L3 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, loop, 10) }} width={1920} height={800}>
          <path d={`M ${cx - 26} 388 C ${cx - 120} 440, ${cx - 90} 535, ${cx} 535 C ${cx + 90} 535, ${cx + 120} 440, ${cx + 26} 396`} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" />
          <polygon points={`${cx + 26},382 ${cx + 6},408 ${cx + 46},408`} fill={AMB} />
        </svg>
      )}
      <Label x={cx + 110} y={VY + VROW + 20} center={false} start={loop} end={L3} size={52} weight={900} color={AMB}>partner = 10</Label>
      <Eq x={cx} y={VY + VROW + 245} center start={wf(scene, 2, 'itself') - 2} end={L3} tex={T`10 \times 10 = 100`} size={72} />
      <Eq x={960} y={VY + VROW + 160} center start={wf(scene, 3, 'one')} tex={T`\text{product} = 100^{4} \times 10`} size={76} />
      <Eq x={960} y={VY + VROW + 280} center start={wf(scene, 3, 'eight')} tex={T`8 \text{ zeros} + 1 \text{ more}`} size={72} color={C.muted} />
      <Label x={1620} y={VY + VROW + 190} start={wf(scene, 4, 'nine')} size={96} weight={900} color={OK}>9 zeros</Label>
      <Confetti x={1620} y={VY + VROW + 230} start={wf(scene, 4, 'nine')} seed={9} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const top = DIVS.slice(0, 8), bot = ['1000', '500', '250', '200', '125', '100', '50', '40'];
  const cw = 132;
  const bx = (1920 - 8 * cw) / 2;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L3 - 8, 8) }}>
        {range(8).map((k) => (
          <div key={k}>
            <Cell x={bx + k * cw} y={170} w={cw} t={top[k]} shown />
            <Cell x={bx + k * cw} y={170 + 140} w={cw} t={bot[k]} shown />
          </div>
        ))}
      </div>
      <Label x={960} y={500} start={wf(scene, 0, 'ends')} end={L2} size={80} weight={900} color={GRN}>every pair → the number</Label>
      <Eq x={960} y={500} center start={wf(scene, 1, 'product')} end={L3} tex={T`\text{product} = \text{number}^{\,(\text{divisors} \div 2)}`} size={72} />
      <Chip x={960} y={640} center start={wf(scene, 1, 'count', 0, 0, 1)} end={L3} color={GRN} size={64}>then count the tens</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Next time you meet a big number, fold its divisor list in half. Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': ListScene,
  'sol1-fold': Fold,
  'sol1-zeros': Zeros,
  'sol2-tens': Tens,
  'sol2-grid': Grid,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the strip 1 × 2 × 4 × 5 × … × 1000 = ?. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Giant', 'Product']}>
    <div style={{ background: PAPER, border: `5px solid ${PAPER_LINE}`, borderRadius: 32, padding: '34px 30px', boxShadow: '0 10px 28px rgba(60,50,20,0.18)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', width: 620, boxSizing: 'border-box' }}>
      <div style={{ fontSize: 80, fontWeight: 900 }}>1 × 2 × 4 × 5</div>
      <div style={{ fontSize: 80, fontWeight: 900 }}>× … × 1000</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 100, fontWeight: 900 }}>=</span>
        <span style={{ fontSize: 190, fontWeight: 900, color: RED, lineHeight: 1 }}>?</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void ease;
