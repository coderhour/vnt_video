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

export const SLUG = '2026-12-14-ten-factors-times-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // powers of 2
const OK = C.green;
const VIO = C.violet; // powers of 3
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json, whisper-aligned). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const mc = (s: string | number) => T`\textcolor{#8d9ab3}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 68, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(size * 0.78, 48), fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(size, 48), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(size, 48), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; clear?: boolean }> = ({ x, y, w, h, start, end = INF, color = RED, clear = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: clear ? 'transparent' : '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

// ---------- the factor grid ----------
const CW = 104, CH = 72, GP = 6, HW = 104;
const FG: React.FC<{
  cx: number; y: number; nc: number; nr: number; colAt: number[]; rowAt: number[]; cells?: boolean; end?: number; scale?: number; plain?: boolean; amberC?: number; amberR?: number;
}> = ({ cx, y, nc, nr, colAt, rowAt, cells = true, end = INF, scale = 1, plain = false, amberC = -1, amberR = -1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const Wd = HW + GP + nc * (CW + GP);
  const px = (c: number) => HW + GP + c * (CW + GP);
  const py = (r: number) => CH + GP + r * (CH + GP);
  const box: React.CSSProperties = { position: 'absolute', width: CW, height: CH, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 };
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: py(nr), transformOrigin: '0 0', transform: `scale(${scale})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: nc }, (_, c) => {
        if (f < colAt[c]) return null;
        const p = ease(f, colAt[c], 14);
        return (
          <div key={'c' + c} style={{ ...box, left: px(c), top: 0, width: CW, background: GRN, color: '#fff', fontSize: 52, opacity: p, transform: `translateX(${(1 - p) * 40}px)`, border: c === amberC ? `6px solid ${AMB}` : 'none' }}>
            {plain ? '' : 2 ** c}
          </div>
        );
      })}
      {Array.from({ length: nr }, (_, r) => {
        if (f < rowAt[r]) return null;
        const p = ease(f, rowAt[r], 14);
        return (
          <div key={'r' + r} style={{ ...box, left: 0, top: py(r), width: HW, background: VIO, color: '#fff', fontSize: 52, opacity: p, transform: `translateY(${(1 - p) * -30}px)`, border: r === amberR ? `6px solid ${AMB}` : 'none' }}>
            {plain ? '' : 3 ** r}
          </div>
        );
      })}
      {Array.from({ length: nr }, (_, r) =>
        Array.from({ length: nc }, (_, c) => {
          const s = Math.max(colAt[c], rowAt[r]) + 6;
          if (f < s) return null;
          const p = ease(f, s, 10);
          const hot = c === amberC || r === amberR;
          return (
            <div key={`${c}-${r}`} style={{ ...box, left: px(c), top: py(r), background: '#fff', border: `4px solid ${hot ? AMB : '#cfd4e2'}`, fontSize: 48, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
              {cells ? 2 ** c * 3 ** r : ''}
            </div>
          );
        }),
      )}
    </div>
  );
};
const gridBottom = (y: number, nr: number, scale = 1) => y + (CH + GP + nr * (CH + GP)) * scale;

// ---------- question card and the choice row ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean; start?: number }> = ({ x = 60, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A whole number <Tex tex="n" size={sz} /> is a {mk(m1, variant ? 'multiple of 18' : 'multiple of 12')} and has {mk(m2, 'exactly 10')} positive factors. How many positive factors does {mk(m3, <Tex tex={variant ? '4n' : '6n'} size={sz} />)} have?
    </div>
  );
};
const CH_VALUES = ['18', '20', '24', '30', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, reds = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH_VALUES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A power row with a "+1" bubble above each exponent. */
const PowRow: React.FC<{ x: number; y: number; start: number; plus: [number, number]; end?: number }> = ({ x, y, start, plus, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bub = (a: number) => (
    <span style={{ position: 'absolute', top: -58, right: -14, fontSize: 48, fontWeight: 900, color: AMB, opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 12}px)` }}>+1</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex="n =" size={72} />
      <span style={{ position: 'relative', display: 'inline-block' }}><Tex tex={gc('2^{4}')} size={72} />{bub(plus[0])}</span>
      <Tex tex={T`\times`} size={72} />
      <span style={{ position: 'relative', display: 'inline-block' }}><Tex tex={vc('3^{1}')} size={72} />{bub(plus[1])}</span>
    </div>
  );
};

// ---------- intro ----------
const Jolie: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 170, textAlign: 'center', ...fadeUp(f, start, 10) }}>
      <div style={{ width: 150, height: 150, margin: '0 auto', borderRadius: '50%', background: VIO, color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>J</div>
      <div style={{ marginTop: 10, fontSize: 56, fontWeight: 900, color: VIO }}>Jolie</div>
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = wf(scene, 0, 'true');
  return (
    <>
      <Jolie x={110} y={300} start={0} />
      <div style={{ position: 'absolute', left: 340, top: 270, width: 1060, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 40, padding: '28px 44px', fontSize: 72, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 6, 12) }}>
        Only <span style={{ color: VIO, fontWeight: 900 }}>ONE</span> multiple of 12 has exactly 10 factors!
      </div>
      <div style={{ position: 'absolute', left: 1560, top: 280, width: 260, height: 260, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 220, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, tr)}) rotate(-8deg)`, opacity: ease(f, tr, 6), boxShadow: '0 12px 30px rgba(245,159,10,0.4)' }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty'), wf(scene, 3, 'twenty-four'), wf(scene, 3, 'thirty'), wf(scene, 3, 'sixty')];
  return (
    <>
      <QCard w={1800} sz={50} m1={wf(scene, 1, 'multiple of twelve')} m2={wf(scene, 2, 'exactly ten')} m3={wf(scene, 2, 'six n')} />
      <ChoiceRow x={60} y={355} size={54} pulses={pulses} />
      <Chip x={60} y={560} start={4} color={VIO} soft size={50}>Jolie: only ONE multiple of 12 has 10 factors?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const list = sq(scene, 0, 'one two three four six twelve', 'twelve has six');
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={340} size={48} />
      <Label x={60} y={540} center={false} size={60} color={GRN} start={wf(scene, 0, 'twelve has')}>12 →</Label>
      {[1, 2, 3, 4, 6, 12].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 250 + i * 112, top: 530, width: 96, height: 80, borderRadius: 22, background: GRN, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, list[i], 6), transform: `scale(${Math.min(1, pop(f, list[i]))})` }}>{n}</div>
      ))}
      <Chip x={980} y={532} start={wf(scene, 0, 'has six', 1)} color={VIO} soft size={52}>6 factors</Chip>
      <Chip x={100} y={700} start={wf(scene, 1, 'first')} color={GRN} size={56}>First: find n</Chip>
      <Chip x={640} y={700} start={wf(scene, 1, 'then we')} color={VIO} size={56}>Then: count factors of 6n</Chip>
      <div style={{ position: 'absolute', left: 560, top: 702, fontSize: 60, fontWeight: 900, color: MET, opacity: ease(f, L2 + 60, 8) }}>→</div>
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

// ---------- solution 1: the recipe on 12 ----------
const Recipe: SceneComponent = ({ scene }) => {
  const r0 = sq(scene, 0, 'twelve two times three', 'number');
  const cols = sq(scene, 1, 'one two four', 'column');
  const rowAt = [wf(scene, 1, 'a row'), wf(scene, 1, 'one or three')];
  const L3 = at(scene, 2);
  return (
    <>
      <EqSplit x={100} y={140} size={72} parts={[[T`12 =`, r0[0]], [gc('2^{2}'), r0[1]], [T`\times`, r0[2]], [vc('3'), r0[3]]]} />
      <FG cx={620} y={290} nc={3} nr={2} colAt={cols.map((c) => c)} rowAt={rowAt} />
      <Label x={1000} y={300} center={false} size={52} color={GRN} start={cols[0]}>1, 2 or 4</Label>
      <Chip x={1000} y={375} start={cols[2]} color={GRN} soft size={52}>3 columns</Chip>
      <Label x={1000} y={500} center={false} size={52} color={VIO} start={rowAt[1]}>1 or 3</Label>
      <Chip x={1000} y={575} start={wf(scene, 1, 'or three', 1)} color={VIO} soft size={52}>2 rows</Chip>
      <EqSplit x={620} y={545} center size={76} parts={[[T`3 \times 2 =`, wf(scene, 2, 'three columns')], [T`6`, wf(scene, 2, 'six')], [W('factors'), wf(scene, 2, 'six factors', 1)]]} lastColor={GRN} />
      <Chip x={960} y={700} center start={wf(scene, 2, 'add one')} color={GRN} soft size={56}>add 1 to each power, then multiply</Chip>
      {L3 > 0 && null}
    </>
  );
};

// ---------- solution 1: the two shapes of ten ----------
const Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 1, 'ten on its own');
  const c2 = wf(scene, 1, 'five times two');
  const out = wf(scene, 2, 'out');
  const pf = sq(scene, 3, 'fourth first', 'primes');
  const bigCard = (cxx: number, start: number, txt: string) => (
    <>
      <Card x={cxx - 210} y={310} w={420} h={170} start={start} color={VIO} />
      <Label x={cxx} y={338} start={start + 4} size={96} weight={900}>{txt}</Label>
    </>
  );
  return (
    <>
      <EqSplit x={960} y={150} center size={64} parts={[[T`(\text{power}+1)\times(\text{power}+1)\times\cdots =`, wf(scene, 0, 'each power')], [T`10`, wf(scene, 0, 'give ten', 1)]]} />
      {bigCard(610, c1, '10')}
      {bigCard(1310, c2, '5 × 2')}
      <Card x={400} y={310} w={420} h={170} start={out} color={RED} clear />
      {/* L3: ten on its own -> p^9 */}
      <EqSplit x={610} y={510} center size={84} parts={[[T`p^{9}`, wf(scene, 2, 'ninth')]]} />
      <Chip x={610} y={640} center start={wf(scene, 2, 'ninth', 0, 10)} color={VIO} soft size={52}>9 + 1 = 10</Chip>
      <Chip x={610} y={735} center start={wf(scene, 2, 'but we need')} color={RED} size={52}>✗ needs a 2 AND a 3</Chip>
      {/* L4: five times two -> p^4 q^1 */}
      <EqSplit x={1310} y={510} center size={84} parts={[[T`p^{4}`, pf[0]], [T`\times`, pf[0] + 4], [T`q^{1}`, pf[1]]]} />
      <Chip x={1310} y={640} center start={pf[0] + 8} color={GRN} soft size={52}>4 + 1 = 5</Chip>
      <Chip x={1310} y={735} center start={pf[1] + 8} color={VIO} soft size={52}>1 + 1 = 2</Chip>
      {f < 0 && null}
    </>
  );
};

/** the 2^1 of the wrong try: green, then red at "too few". */
const TwoOne: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return <Tex tex={f >= at ? rc('2^{1}') : gc('2^{1}')} size={72} />;
};
// ---------- solution 1: find n ----------
const FindN: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const a = [wf(scene, 0, 'twelve is'), wf(scene, 0, 'two squared'), wf(scene, 0, 'times'), wf(scene, 0, 'times three', 1)];
  const pr = sq(scene, 0, 'primes two and three', 'times three');
  const al = sq(scene, 0, 'least two', 'and three');
  const b = [wf(scene, 1, 'fourth'), wf(scene, 1, 'power one', 1)];
  const tooFew = wf(scene, 1, 'too few');
  const c = [wf(scene, 2, 'fourth'), wf(scene, 2, 'the first', 1), wf(scene, 2, 'sixteen'), wf(scene, 2, 'forty-eight')];
  const five = wf(scene, 3, 'five by');
  const two = wf(scene, 3, 'by two', 1);
  const ten = wf(scene, 3, 'ten factors');
  return (
    <>
      <EqSplit x={100} y={140} size={72} parts={[[T`12 =`, a[0]], [gc('2^{2}'), a[1]], [T`\times`, a[2]], [vc('3'), a[3]]]} />
      <EqSplit x={100} y={260} size={64} parts={[[T`\text{primes:}`, pr[0]], [gc('2'), pr[1]], [T`\text{and}`, pr[2]], [vc('3'), pr[3]]]} />
      <EqSplit x={100} y={375} size={64} parts={[[T`\text{at least}`, al[0]], [gc('2^{2}'), al[1]]]} />
      {/* L2: the wrong try */}
      <EqSplit x={960} y={140} size={72} end={L2} parts={[[vc('3^{4}'), b[0]], [T`\times`, b[0] + 5], [<TwoOne key="t" at={tooFew} />, b[1]]]} />
      <Chip x={960} y={265} start={tooFew} end={L2} color={RED} soft size={50}><span>✗ only one 2, needs </span><Tex tex={T`2^{2}`} size={50} color={RED} /></Chip>
      {/* L3: the right one */}
      <EqSplit x={960} y={140} size={72} parts={[[gc('2^{4}'), c[0]], [T`\times`, c[0] + 5], [vc('3^{1}'), c[1]]]} />
      <EqSplit x={960} y={265} size={72} parts={[[T`16 \times 3 =`, c[2]], [T`48`, c[3]]]} lastColor={OK} />
      {/* L4: the grid of 48 */}
      <FG cx={1400} y={420} nc={5} nr={2} colAt={[0, 1, 2, 3, 4].map((i) => five + i * 7)} rowAt={[five + 10, two]} />
      <EqSplit x={1400} y={700} center size={76} parts={[[T`5 \times 2 =`, five], [T`10`, ten], [W('factors'), ten + 8]]} lastColor={GRN} />
      <Jolie x={110} y={500} start={wf(scene, 3, 'jolie was')} />
      <Chip x={330} y={560} start={wf(scene, 3, 'jolie was', 1)} color={OK} size={54}>✓ Jolie was right!</Chip>
    </>
  );
};

// ---------- solution 1: count for 6n ----------
const Count: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const r = [wf(scene, 0, 'by six', 1), wf(scene, 0, 'is two', 1), wf(scene, 0, 'times'), wf(scene, 0, 'times three', 1)];
  const plus: [number, number] = [wf(scene, 0, 'goes up'), wf(scene, 0, 'by one', 1)];
  const p1 = [wf(scene, 1, 'six n'), wf(scene, 1, 'fifth'), wf(scene, 1, 'times'), wf(scene, 1, 'squared')];
  const six = wf(scene, 2, 'six powers');
  const three = wf(scene, 2, 'three powers');
  const t6 = wf(scene, 3, 'six times');
  const e = lineEnd(scene, 4);
  const ans = wf(scene, 4, 'eighteen');
  return (
    <>
      <EqSplit x={1250} y={150} end={L4} size={68} parts={[[T`6 =`, r[0]], [gc('2'), r[1]], [T`\times`, r[2]], [vc('3'), r[3]]]} />
      <PowRow x={1250} y={320} start={wf(scene, 0, 'each')} plus={plus} end={L4} />
      <EqSplit x={1250} y={460} end={L4} size={68} parts={[[T`6n =`, p1[0]], [gc('2^{5}'), p1[1]], [T`\times`, p1[2]], [vc('3^{2}'), p1[3]]]} />
      <EqSplit x={1250} y={570} end={L4} size={68} parts={[[T`= 288`, wf(scene, 1, 'two hundred')]]} />
      <FG cx={620} y={240} nc={6} nr={3} cells={false} amberC={5} amberR={2} colAt={[0, 1, 2, 3, 4, 5].map((i) => six + i * 7)} rowAt={[0, 1, 2].map((i) => three + i * 8)} />
      <EqSplit x={620} y={600} center size={84} parts={[[T`6 \times 3`, t6], [T`= 18`, ans], [W('factors'), ans + 8]]} lastColor={OK} />
      <ChoiceRow x={190} y={730} size={48} start={L4} greenAt={e} />
      <Confetti x={1560} y={430} start={e} seed={5} />
      <Badge x={1560} y={430} value="18" start={e} />
      <Chime start={e} />
    </>
  );
};

// ---------- solution 2: watch the grid grow ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const five = wf(scene, 1, 'five across');
  const addCol = wf(scene, 2, 'adds a column');
  const addRow = wf(scene, 3, 'adds a row');
  const six2 = wf(scene, 2, 'becomes six', 1);
  const three3 = wf(scene, 3, 'becomes three', 1);
  const l4 = sq(scene, 4, 'six times three eighteen', 'to');
  const l5 = wf(scene, 5, 'ten only');
  return (
    <>
      {/* L1: 288 struck */}
      <EqSplit x={960} y={230} center size={140} end={L1} parts={[[T`288`, wf(scene, 0, 'two hundred')]]} />
      <Strike x={830} y={335} w={260} start={wf(scene, 0, 'multiplying out')} end={L1} />
      <Label x={960} y={440} size={64} color={MET} start={wf(scene, 0, 'without')} end={L1}>no need</Label>
      {/* grid of 48, empty cells */}
      <FG cx={700} y={200} nc={6} nr={3} cells={false} amberC={5} amberR={2}
        colAt={[0, 1, 2, 3, 4].map((i) => five + i * 6).concat([addCol])} rowAt={[five + 10, wf(scene, 1, 'two down'), addRow]} />
      <EqSplit x={1250} y={200} size={80} parts={[[T`48`, wf(scene, 1, "forty-eight's")]]} />
      <EqSplit x={1250} y={320} size={68} parts={[[T`5 \times 2 =`, five], [T`10`, wf(scene, 1, 'ten factors')]]} />
      <Label x={520} y={545} size={56} start={five} end={six2} color={GRN}>5 across</Label>
      <Label x={520} y={545} size={56} start={six2} color={GRN}>6 across</Label>
      <Label x={900} y={545} size={56} start={wf(scene, 1, 'two down')} end={three3} color={VIO}>2 down</Label>
      <Label x={900} y={545} size={56} start={three3} color={VIO}>3 down</Label>
      <Chip x={1250} y={540} start={addCol} color={GRN} size={52}>× 2: new column</Chip>
      <Chip x={1250} y={635} start={addRow} color={VIO} size={52}>× 3: new row</Chip>
      <EqSplit x={1250} y={420} size={68} parts={[[T`6 \times 3`, l4[2]], [T`= 18`, l4[3]]]} lastColor={OK} />
      {/* L5/L6 */}
      <Chip x={250} y={628} start={wf(scene, 5, 'six times')} color={RED} soft size={56}>10 × 6</Chip>
      <Strike x={235} y={663} w={210} start={wf(scene, 5, 'six times', 1)} />
      <Chip x={620} y={628} start={l5} color={OK} size={56}>10 → 18</Chip>
      <Chip x={960} y={760} center start={wf(scene, 6, 'multiply a')} color={VIO} soft size={52}>multiply a known number by small primes</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L4 = at(scene, 4), L8 = at(scene, 9);
  const reds = { 4: wf(scene, 0, 'choice e'), 1: wf(scene, 2, 'choice b'), 3: wf(scene, 3, 'choice d'), 2: wf(scene, 4, 'choice c') };
  const card = (y: number, s: number, parts: Part[]) => (
    <>
      <Card x={100} y={y} w={640} h={115} start={s} color={RED} />
      <EqSplit x={140} y={y + 14} size={64} parts={parts} lastColor={RED} end={L4} />
    </>
  );
  const e0 = wf(scene, 0, 'multiplying');
  const e = [wf(scene, 0, 'ten factors'), wf(scene, 0, 'by six', 1), wf(scene, 0, 'by six', 1, 8)];
  const b = [wf(scene, 2, 'ten times two'), wf(scene, 2, 'ten times two', 2)];
  const d = [wf(scene, 3, 'ten times three'), wf(scene, 3, 'ten times three', 2)];
  const f5 = [wf(scene, 5, 'eighty is'), wf(scene, 5, 'fourth'), wf(scene, 5, 'times'), wf(scene, 5, 'times five', 1)];
  return (
    <>
      <ChoiceRow x={60} y={140} size={48} reds={reds} />
      {/* L1: 60 */}
      <Card x={100} y={290} w={640} h={115} start={e0} end={L4} color={RED} />
      <EqSplit x={140} y={304} size={64} end={L4} parts={[[T`10 \times`, e[0]], [T`6`, e[1]], [rc('= 60'), e[2]]]} />
      <Label x={645} y={300} center={false} size={64} color={RED} start={e[2]} end={L4}>✗</Label>
      {/* L2: a column and a row */}
      <FG cx={1450} y={290} nc={6} nr={3} scale={0.6} plain cells={false} end={L4} amberC={5} amberR={2}
        colAt={[0, 1, 2, 3, 4].map(() => L1 + 4).concat([wf(scene, 1, 'one column')])} rowAt={[L1 + 4, L1 + 4, wf(scene, 1, 'one row')]} />
      <Label x={1450} y={gridBottom(290, 3, 0.6) + 20} size={52} color={AMB} start={wf(scene, 1, 'one column')} end={L4}>+1 column, +1 row</Label>
      {/* B and D */}
      <Card x={100} y={430} w={640} h={115} start={b[0]} end={L4} color={RED} />
      <EqSplit x={140} y={444} size={64} end={L4} parts={[[T`10 \times`, b[0]], [T`2`, b[1] - 8], [rc('= 20'), b[1] + 1]]} />
      <Label x={645} y={440} center={false} size={64} color={RED} start={b[1] + 1} end={L4}>✗</Label>
      <Card x={100} y={570} w={640} h={115} start={d[0]} end={L4} color={RED} />
      <EqSplit x={140} y={584} size={64} end={L4} parts={[[T`10 \times`, d[0]], [T`3`, d[1] - 8], [rc('= 30'), d[1] + 1]]} />
      <Label x={645} y={580} center={false} size={64} color={RED} start={d[1] + 1} end={L4}>✗</Label>
      {/* C: start from 80 */}
      <Chip x={100} y={290} start={wf(scene, 4, 'from eighty')} end={L8} color={RED} soft size={60}>start from 80?</Chip>
      <EqSplit x={100} y={420} size={72} end={L8} parts={[[T`80 =`, f5[0]], [gc('2^{4}'), f5[1]], [T`\times`, f5[2]], [mc('5'), f5[3]]]} />
      <EqSplit x={100} y={540} size={68} end={L8} parts={[[T`5 \times 2 =`, wf(scene, 5, 'so it')], [T`10`, wf(scene, 5, 'ten factors')], [W('factors'), wf(scene, 5, 'ten factors', 0, 10)]]} lastColor={GRN} />
      <EqSplit x={1000} y={290} size={72} end={L8} parts={[[T`80 \div 12`, wf(scene, 6, 'eighty')]]} />
      <Label x={1000} y={390} center={false} size={56} color={RED} start={wf(scene, 6, 'no three')} end={L8}>✗ no 3 in 80</Label>
      <EqSplit x={1000} y={500} size={64} end={L8} parts={[[T`6 \times 80 =`, wf(scene, 7, 'six times')], [gc('2^{5}'), wf(scene, 7, 'fifth')], [vc(T`\times 3`), wf(scene, 7, 'times three')], [mc(T`\times 5`), wf(scene, 7, 'times five')]]} />
      <Chip x={1000} y={610} start={wf(scene, 8, 'six times two')} end={L8} color={RED} soft size={56}>6 × 2 × 2 = 24 factors</Chip>
      {/* L9: the clue */}
      <QCard x={60} y={290} w={1800} sz={50} start={L8} m1={wf(scene, 9, 'twelve clue')} />
      <Chip x={960} y={560} center start={wf(scene, 9, 'forces')} color={VIO} size={64}>forces a 3</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard w={1800} sz={56} y={270} variant m1={wf(scene, 0, 'multiple of eighteen')} m2={wf(scene, 0, 'exactly ten')} m3={wf(scene, 1, 'four n')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <QCard w={1240} sz={48} y={250} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const e = lineEnd(scene, 4);
  const a = [wf(scene, 0, 'eighteen'), wf(scene, 0, 'two'), wf(scene, 0, 'times'), wf(scene, 0, 'squared')];
  const b = [wf(scene, 0, 'fourth'), wf(scene, 1, 'the first', 1)];
  const g = wf(scene, 2, 'four across');
  const dn = wf(scene, 2, 'five down');
  const L3 = at(scene, 2);
  const L4s = L4;
  return (
    <>
      <EqSplit x={100} y={140} size={72} end={L4s} parts={[[T`18 =`, a[0]], [gc('2'), a[1]], [T`\times`, a[2]], [vc('3^{2}'), a[3]]]} />
      <Chip x={100} y={265} start={wf(scene, 0, 'two threes')} end={L4s} color={VIO} soft size={52}>3² won't fit in 3¹</Chip>
      <EqSplit x={100} y={380} size={72} end={L4s} parts={[[vc('3^{4}'), b[0]], [T`\times`, b[0] + 5], [gc('2^{1}'), b[1]]]} />
      <EqSplit x={100} y={490} size={72} end={L4s} parts={[[T`= 162`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={100} y={600} size={72} end={L4s} parts={[[T`4 =`, wf(scene, 2, 'times four')], [gc('2^{2}'), wf(scene, 2, 'times four', 0, 12)]]} />
      <Chip x={470} y={604} start={wf(scene, 2, 'adds two')} end={L4s} color={AMB} size={56}>+2</Chip>
      <EqSplit x={100} y={705} size={72} end={L4s} parts={[[gc('2^{1}') + T`\;\to\;` , wf(scene, 2, 'one becomes')], [gc('2^{3}'), wf(scene, 2, 'becomes three')]]} />
      <FG cx={1400} y={140} nc={4} nr={5} cells={false}
        colAt={[0, 1, 2, 3].map((i) => g + i * 7)} rowAt={[0, 1, 2, 3, 4].map((i) => dn + i * 7)} />
      <EqSplit x={1400} y={gridBottom(140, 5) + 20} center size={84} parts={[[T`4 \times 5`, L4], [T`= 20`, wf(scene, 4, 'twenty')], [W('factors'), wf(scene, 4, 'twenty', 0, 8)]]} lastColor={OK} />
      <Confetti x={700} y={460} start={e} seed={9} />
      <Badge x={700} y={460} value="20" start={e} />
      <Chime start={e} />
      {L3 > 0 && null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = sq(scene, 0, 'count shape clues', 'idea');
  const items: [string, number, string][] = [['factor count', t[0], GRN], ['shape', t[1], VIO], ['clues', t[2], AMB]];
  const xs = [160, 800, 1230];
  return (
    <>
      {items.map(([txt, s, col], i) => (
        <div key={txt} style={{ position: 'absolute', left: xs[i], top: 280, whiteSpace: 'nowrap', fontSize: 66, fontWeight: 900, color: '#fff', background: col, borderRadius: 999, padding: '10px 40px', opacity: ease(f, s, 8), transform: `scale(${Math.min(1, pop(f, s))})` }}>{txt}</div>
      ))}
      <div style={{ position: 'absolute', left: 665, top: 285, fontSize: 66, fontWeight: 900, color: MET, opacity: ease(f, t[1], 8) }}>→</div>
      <div style={{ position: 'absolute', left: 1080, top: 285, fontSize: 66, fontWeight: 900, color: MET, opacity: ease(f, t[2], 8) }}>→</div>
      <Label x={960} y={440} size={56} color={C.muted} start={wf(scene, 0, 'pin')}>and the number is pinned down</Label>
      <Label x={960} y={540} size={64} color={GRN} start={wf(scene, 1, 'multiplying')}>multiplying raises some powers</Label>
      <Chip x={960} y={660} center start={wf(scene, 1, 'add one')} color={GRN} soft size={56}>add 1 to each power, then multiply</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Draw a factor grid tonight. See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-recipe': Recipe,
  'sol1-shapes': Shapes,
  'sol1-n': FindN,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: n -> 6n. No 48, no 18, no grid values, no choices.
export const Thumb: React.FC = () => {
  const tile: React.CSSProperties = { width: 170, height: 170, boxSizing: 'border-box', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, fontStyle: 'italic', background: '#fff', border: `8px solid ${VIO}`, color: C.ink };
  const pill: React.CSSProperties = { borderRadius: 999, padding: '6px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.15)' };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["Jolie's", <span key="u" style={{ color: VIO }}>Big Claim</span>]}>
      <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18, paddingLeft: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={tile}>n</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ ...pill, background: OK, color: '#fff' }}>multiple of 12 ✓</div>
            <div style={{ ...pill, background: GRN, color: '#fff' }}>10 factors</div>
          </div>
        </div>
        <div style={{ ...pill, background: AMB, color: '#fff', fontSize: 64, marginLeft: 30 }}>↓ × 6</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ ...tile, fontSize: 96 }}>6n</div>
          <div style={{ fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
