import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nineteen-neighbor-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const BLU = C.blue; // two-neighbor products
const VIO = C.violet; // three-neighbor products
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json = whisper-aligned word starts). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [t, f] of ws) {
    if (t === word && n++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${word}" #${nth} not in ${s.id}:${i}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, soft = false, size = 56, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A row of items on one baseline; every item fades in by itself. */
const Line: React.FC<{ x: number; y: number; center?: boolean; gap?: number; children: React.ReactNode }> = ({ x, y, center = true, gap = 16, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})` }}>{children}</div>
);
const Op: React.FC<{ tex: string; start: number; size?: number; color?: string; end?: number; hit?: [number, number] }> = ({ tex, start, size = 64, color = C.ink, end = INF, hit }) => {
  const f = useCurrentFrame();
  const h = hit ? ease(f, hit[0], 8) * (1 - ease(f, hit[1] - 8, 8)) : 0;
  const glow = `rgba(245,158,11,${0.25 * h})`;
  return (
    <span style={{ display: 'inline-block', borderRadius: 6, background: glow, boxShadow: `6px 0 0 ${glow}, -6px 0 0 ${glow}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </span>
  );
};

/** A struck-through piece (the wrong idea, or one of two terms that cancel). */
const Cross: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      {children}
      <span style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 9, borderRadius: 5, background: RED, transform: `scaleX(${ease(f, start, 10)}) rotate(-4deg)`, transformOrigin: '0 50%' }} />
    </span>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The empty frame that the answer drops into. */
const AnsBox: React.FC<{ from: number; start: number; text: string; size?: number }> = ({ from, start, text, size = 80 }) => {
  const f = useCurrentFrame();
  const on = f >= start;
  return (
    <span style={{ opacity: ease(f, from, 8), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 280, height: 112, boxSizing: 'border-box', padding: '0 24px', borderRadius: 24, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? 'rgba(33,196,93,0.12)' : 'transparent', fontSize: size, fontWeight: 900, color: OK, transform: `scale(${on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - start) / 20)) : 1})` }}>
      <span style={{ opacity: on ? ease(f, start, 6) : 0 }}>{text}</span>
    </span>
  );
};

// ---------- the sum, one KaTeX piece per term ----------
type It = { t: string; on?: number; hl?: [number, number] };
const FULL: string[] = [T`1\times2`, T`{}+2\times3`, T`{}+3\times4`, T`{}+\cdots`, T`{}+19\times20`];
const SumRow: React.FC<{ items?: It[]; size?: number; q?: boolean; qOn?: number; color?: string }> = ({ items, size = 64, q = false, qOn = 0, color = C.ink }) => {
  const f = useCurrentFrame();
  const its: It[] = items ?? FULL.map((t) => ({ t }));
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
      {its.map((it, i) => {
        const p = it.hl ? ease(f, it.hl[0], 8) * (1 - ease(f, it.hl[1], 8)) : 0;
        return (
          <span key={i} style={{ display: 'inline-block', padding: '4px 6px', borderRadius: 18, opacity: ease(f, it.on ?? 0, 8), background: `rgba(12,194,129,${0.2 * p})`, outline: `${p > 0.05 ? 4 : 0}px solid rgba(12,194,129,${0.9 * p})`, transform: `scale(${1 + 0.04 * p})` }}>
            <Tex tex={it.t} size={size} color={color} />
          </span>
        );
      })}
      {q && <span style={{ opacity: ease(f, qOn, 8) }}><Tex tex="{}=\;?" size={size} /></span>}
    </div>
  );
};
const SumAt: React.FC<{ y: number; size?: number; items?: It[]; color?: string }> = ({ y, size = 64, items, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 8) }}>
      <SumRow size={size} items={items} q color={color} />
    </div>
  );
};
const QCard: React.FC<{ y: number; items?: It[]; title?: string; qOn?: number }> = ({ y, items, title = 'What is', qOn }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: y, width: 1840, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 28px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      <span style={{ fontSize: 52, fontWeight: 800 }}>{title}</span>
      <SumRow size={64} items={items} q qOn={qOn} />
    </div>
  );
};

// ---------- the five choices ----------
const CHV = [1330, 2470, 2660, 2870, 3080];
const ChoiceRow: React.FC<{ y: number; size?: number; lit?: number[]; dim?: boolean; okAt?: number }> = ({ y, size = 52, lit = [], dim = false, okAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHV.map((v, i) => {
        const on = lit[i] ?? (dim ? INF : 0);
        const light = f >= on;
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - on) / 24)));
        const ok = i === 2 && f >= okAt;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : light && dim ? VIO : 'transparent'}`, borderRadius: 20, padding: '4px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: light ? 1 : 0.35, transform: `scale(${1 + 0.1 * p * (dim ? 1 : 0)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: ok ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{v}</span>
            {ok && <span style={{ fontSize: 52, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- dots ----------
const Dot: React.FC<{ x: number; y: number; d: number; color: string; start: number; end?: number; fade?: number }> = ({ x, y, d, color, start, end = INF, fade = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, borderRadius: '50%', background: color, opacity: 1 - 0.8 * ease(f, fade, 12), transform: `scale(${Math.min(1, pop(f, start))})` }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const calc = wd(scene, 0, 'calculator');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 12) }}>
        <SumRow size={72} />
      </div>
      <Pill x={960} y={150} start={wd(scene, 0, 'nineteen')} color={BLU} soft size={56}>19 products</Pill>
      <div style={{ position: 'absolute', left: 560, top: 520, width: 190, height: 260, borderRadius: 30, background: '#aeb5c4', boxShadow: '0 10px 28px rgba(30,40,80,0.2)', padding: 18, boxSizing: 'border-box', ...fadeUp(f, 0, 12) }}>
        <div style={{ height: 78, borderRadius: 14, background: '#262a35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: '#fff' }}><span style={{ opacity: ease(f, calc, 6) }}>?</span></div>
        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ height: 30, borderRadius: 10, background: '#8991a3' }} />)}
        </div>
      </div>
      <Pill x={1240} y={610} start={wd(scene, 0, 'beat')} color={VIO} size={72}>Beat the calculator?</Pill>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const items: It[] = [
    { t: FULL[0], hl: [w(1, 'one'), w(1, 'plus')] },
    { t: FULL[1], hl: [w(1, 'plus'), w(1, 'plus', 1)] },
    { t: FULL[2], hl: [w(1, 'plus', 1), at(scene, 2)] },
    { t: FULL[3], hl: [w(2, 'going'), w(2, 'nineteen')] },
    { t: FULL[4], hl: [w(2, 'nineteen'), at(scene, 3)] },
  ];
  const lit = [w(3, 'a'), w(3, 'b'), w(3, 'c'), w(4, 'd'), w(4, 'e')];
  return (
    <>
      <QCard y={170} items={items} />
      <ChoiceRow y={500} dim lit={lit} />
    </>
  );
};

// ---------- asked ----------
const Pair: React.FC<{ cx: number; a: string; b: string; start: number; arcAt: number }> = ({ cx, a, b, start, arcAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 150, top: 450, width: 300, height: 190, opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: 20, top: 0, width: 110, textAlign: 'center', fontSize: 80, fontWeight: 900, color: BLU }}>{a}</div>
      <div style={{ position: 'absolute', left: 170, top: 0, width: 110, textAlign: 'center', fontSize: 80, fontWeight: 900, color: BLU }}>{b}</div>
      <svg width={300} height={90} style={{ position: 'absolute', left: 0, top: 100 }}>
        <path d="M 75 10 Q 150 90 225 10" fill="none" stroke={BLU} strokeWidth={7} strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - ease(f, arcAt, 14))} />
      </svg>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const two = wd(scene, 0, 'multiplies');
  const cx = [260, 620, 980, 1620];
  return (
    <>
      <SumAt y={140} size={64} />
      <ChoiceRow y={290} size={48} />
      <Pair cx={cx[0]} a="1" b="2" start={two} arcAt={two + 4} />
      <Pair cx={cx[1]} a="2" b="3" start={two + 8} arcAt={two + 12} />
      <Pair cx={cx[2]} a="3" b="4" start={two + 16} arcAt={two + 20} />
      <Lbl x={1300} y={500} start={two + 24} size={72} weight={900}>⋯</Lbl>
      <Pair cx={cx[3]} a="19" b="20" start={wd(scene, 0, 'nineteen', 0, -6)} arcAt={wd(scene, 0, 'nineteen')} />
      <Lbl x={960} y={400} start={wd(scene, 0, 'neighbors')} size={56} color={BLU}>two neighbors</Lbl>
      <Line x={100} y={650} center={false} gap={18}>
        <Op tex={T`\text{first number: }1,\;2,\;3,\;\ldots`} start={wd(scene, 0, 'first')} size={60} />
        <Op tex={T`,\;19`} start={wd(scene, 0, 'nineteen')} size={60} />
      </Line>
      <Pill x={1230} y={645} start={wd(scene, 1, 'nineteen')} color={BLU} soft size={60} center={false}>19 products</Pill>
      <Line x={100} y={745} center={false}>
        <Op tex={T`\text{total}=\;?`} start={wd(scene, 1, 'exact')} size={64} />
      </Line>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <SumAt y={118} size={64} />
    <ChoiceRow y={226} size={48} />
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: triple the totals ----------
const XP = [300, 690, 1080, 1490]; // column centers
const RY = [235, 335, 435, 535];
const NY = 715; // the new row
const PROD = [[1, 2], [2, 3], [3, 4], [4, 5]];
const TOT = [2, 8, 20, 40];
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const pw = [w(0, 'two'), w(0, 'six'), w(0, 'twelve'), w(0, 'twenty')];
  const tw = [w(1, 'two'), w(1, 'eight'), w(1, 'twenty'), w(1, 'forty')];
  const xw = [w(2, 'six'), w(2, 'twenty-four'), w(2, 'sixty'), w(2, 'one')];
  const cw = [w(3, 'one'), w(3, 'two', 1), w(3, 'three', 2), w(3, 'four', 2)];
  const last = w(4, 'last'), next = w(4, 'next');
  const hdr = (x: number, s: number, t: React.ReactNode) => (
    <Lbl x={x} y={165} start={s} size={48} weight={800} color={MET}>{t}</Lbl>
  );
  return (
    <>
      <Win from={0} to={L(8)}>
        {hdr(XP[0], w(0, 'first'), 'product')}
        {hdr(XP[1], w(1, 'keep'), 'total so far')}
        {hdr(XP[2], w(2, 'triple'), 'triple it')}
        {hdr(XP[3], L(3), 'as a product')}
        {RY.map((y, r) => {
          const glow = r === 3 && f >= L(5) && f < L(6);
          return (
            <div key={r}>
              <div style={{ position: 'absolute', left: 90, top: y, width: 1740, height: 92, boxSizing: 'border-box', background: '#fff', borderRadius: 20, border: `5px solid ${glow ? AMB : C.line}`, boxShadow: '0 3px 12px rgba(30,40,80,0.08)', opacity: ease(f, L(0) + r * 8, 10) }} />
              <Line x={XP[0]} y={y + 8}>
                <Op tex={`${PROD[r][0]}\\times${PROD[r][1]}=`} start={L(0) + r * 8} size={56} color={BLU} />
                <Op tex={String(PROD[r][0] * PROD[r][1])} start={pw[r]} size={56} color={BLU} />
              </Line>
              <Line x={XP[1]} y={y + 8}>
                <Op tex={String(TOT[r])} start={tw[r]} size={56} />
              </Line>
              <Line x={XP[2]} y={y + 8}>
                <Op tex={`3\\times${TOT[r]}=`} start={w(2, 'triple')} size={56} />
                <Op tex={String(3 * TOT[r])} start={xw[r]} size={56} />
              </Line>
              <Line x={XP[3]} y={y + 8} gap={6}>
                <Op tex={`${r + 1}\\times${r + 2}`} start={cw[r]} size={56} color={f >= last ? BLU : VIO} hit={r === 3 && f >= L(5) ? [w(5, 'four', 1), L(6)] : [w(4, 'three'), last]} />
                <Op tex={T`\times`} start={cw[r]} size={56} color={VIO} />
                <Op tex={String(r + 3)} start={cw[r]} size={56} color={VIO} hit={r === 3 && f >= L(5) ? [w(5, 'six'), L(6)] : [w(4, 'three'), last]} />
              </Line>
            </div>
          );
        })}
        <Lbl x={1300} y={640} start={last} end={L(6)} size={48} color={BLU}>last product</Lbl>
        <Lbl x={1640} y={640} start={next} end={L(6)} size={48} color={VIO}>next number</Lbl>
        {/* the new row, 19 products long */}
        <div style={{ position: 'absolute', left: 90, top: NY, width: 1740, height: 92, boxSizing: 'border-box', background: '#fff', borderRadius: 20, border: `5px solid ${C.line}`, boxShadow: '0 3px 12px rgba(30,40,80,0.08)', opacity: ease(f, L(6), 10) }} />
        <Line x={XP[0]} y={NY + 8}>
          <Op tex={T`19\times20`} start={w(6, 'nineteen')} size={56} color={BLU} />
        </Line>
        <Line x={XP[1]} y={NY + 8}>
          <Op tex={T`\text{total}`} start={w(6, 'sum')} size={56} />
        </Line>
        <Line x={XP[2]} y={NY + 8}>
          <Op tex={T`3\times\text{total}=`} start={w(7, 'triple')} size={56} />
        </Line>
        <Line x={XP[3]} y={NY + 8} gap={6}>
          <Op tex={T`19\times20`} start={w(6, 'nineteen')} size={56} color={BLU} />
          <Op tex={T`\times`} start={w(7, 'times', 1)} size={56} color={VIO} />
          <Op tex={T`21`} start={w(6, 'twenty-one')} size={56} color={VIO} />
        </Line>
        <Lbl x={1640} y={NY - 70} start={w(6, 'next')} end={w(7, 'times', 1)} size={48} color={VIO}>next number</Lbl>
      </Win>
      <Win from={L(8)} to={INF}>
        <Line x={960} y={150}>
          <Op tex={T`\text{total}=19\times20\times21\div3`} start={L(8)} size={72} color={VIO} />
        </Line>
        <Line x={960} y={290}>
          <Op tex={T`21\div3=`} start={w(8, 'twenty-one')} size={80} />
          <Op tex="7" start={w(8, 'seven')} size={80} color={VIO} />
        </Line>
        <Line x={960} y={420}>
          <Op tex={T`19\times20=`} start={w(8, 'nineteen')} size={80} color={BLU} />
          <Op tex="380" start={w(8, 'eighty')} size={80} color={BLU} />
        </Line>
        <Line x={960} y={550} gap={22}>
          <Op tex={T`380\times7=`} start={w(8, 'three', 2)} size={80} />
          <AnsBox from={w(8, 'three', 2)} start={w(9, 'two')} text="2660" />
        </Line>
        <Pill x={1480} y={700} start={w(9, 'choice')} color={OK} size={72}>C ✓</Pill>
        <Confetti x={1200} y={560} start={w(9, 'two')} seed={7} />
      </Win>
      <Chime start={lineEnd(scene, 9)} />
    </>
  );
};

// ---------- solution 2: why it works ----------
const SX = [660, 860, 1060, 1260];
const Tile: React.FC<{ x: number; y: number; v: number; on: number; blue?: boolean; ring?: number; end?: number }> = ({ x, y, v, on, blue = false, ring = INF, end = INF }) => {
  const f = useCurrentFrame();
  const r = f >= ring;
  if (f < on || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y, width: 140, height: 110, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900,
      background: blue ? BLU : '#fff', color: blue ? '#fff' : C.ink, border: `${r ? 8 : 4}px solid ${r ? VIO : blue ? BLU : C.line}`, boxShadow: r ? '0 0 0 8px rgba(123,97,255,0.2)' : undefined, opacity: ease(f, on, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, on)})` }}>{v}</div>
  );
};
const STRIPS = [[0, 180], [1, 310], [2, 440], [18, 650]]; // first number, y
type Row = { lhs: string; p: string; m?: string };
const LADDER: Row[] = [
  { lhs: T`3\times(1\times2)=`, p: T`1\times2\times3` },
  { lhs: T`3\times(2\times3)=`, p: T`2\times3\times4`, m: T`{}-1\times2\times3` },
  { lhs: T`3\times(3\times4)=`, p: T`3\times4\times5`, m: T`{}-2\times3\times4` },
];
const PREV: Row = { lhs: T`3\times(18\times19)=`, p: T`18\times19\times20`, m: T`{}-17\times18\times19` };
const LAST: Row = { lhs: T`3\times(19\times20)=`, p: T`19\times20\times21`, m: T`{}-18\times19\times20` };

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  // dots: 5 groups of 3 by 4
  const GX = (g: number) => 380 + g * 246;
  const dotStart = [w(2, 'three'), w(2, 'three', 0, 10), w(2, 'three', 0, 20), w(2, 'five'), w(2, 'five', 0, 10)];
  const minus = w(2, 'minus');
  // ladder timings
  const ry = [160, 242, 324];
  const rowOn = [w(5, 'one'), w(5, 'then'), w(5, 'then', 1)];
  const minOn = [INF, w(5, 'minus'), w(5, 'minus', 1)];
  const lastOn = w(6, 'each');
  const s0 = w(6, 'takes'), s1 = w(6, 'before'), s2 = w(6, 'so'), s3 = w(6, 'cancel'); // s2: partners hidden in the ⋮ rows
  const surv = w(7, 'nineteen');
  const rowEl = (r: Row, y: number, on: number, mOn: number, pS: number, mS: number, pGreen = INF) => (
    <Line x={100} y={y} center={false} gap={10}>
      <Op tex={r.lhs} start={on} size={56} />
      <Cross start={pS}><Op tex={r.p} start={on} size={56} color={f >= pGreen ? OK : VIO} /></Cross>
      {r.m && <Cross start={mS}><Op tex={r.m} start={mOn} size={56} color={VIO} /></Cross>}
    </Line>
  );
  return (
    <>
      {/* L1: why? */}
      <Win from={0} to={L(1)}>
        <Pill x={960} y={170} start={w(0, 'pattern')} color={VIO} size={80}>Why does it work?</Pill>
        <Line x={960} y={400} gap={10}>
          <Op tex={T`3\times(1\times2+\cdots+19\times20)`} start={w(0, 'pattern')} size={72} />
          <Op tex={T`\overset{?}{=}`} start={w(0, 'hold')} size={72} color={AMB} />
          <Op tex={T`19\times20\times21`} start={w(0, 'nineteen')} size={72} color={VIO} />
        </Line>
      </Win>
      {/* L2: the strip 2 3 4 5 */}
      <Win from={L(1)} to={L(2)}>
        {[2, 3, 4, 5].map((v, i) => (
          <Tile key={v} x={SX[i]} y={340} v={v} on={i === 1 ? w(1, 'three') : i === 2 ? w(1, 'four') : i === 0 ? w(1, 'two') : w(1, 'five')} blue={i === 1 || i === 2} ring={i === 0 ? w(1, 'two') : i === 3 ? w(1, 'five') : INF} />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(1, "they're"), 8) }}>
          <path d={`M ${SX[0]} 320 V 285 H ${SX[3]} V 320`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Lbl x={960} y={200} start={w(1, "they're")} size={64} color={VIO} weight={900}>3 apart</Lbl>
        <Lbl x={960} y={500} start={w(1, 'outside')} size={56} color={C.ink}>the neighbors around 3×4</Lbl>
      </Win>
      {/* L3-L4: groups */}
      <Win from={L(2)} to={L(4)}>
        {Array.from({ length: 5 }, (_, g) => (
          <div key={g}>
            <Lbl x={GX(g) + 88} y={175} start={dotStart[g]} size={56} color={C.ink}><Tex tex={T`3\times4`} size={56} /></Lbl>
            {Array.from({ length: 12 }, (_, i) => (
              <Dot key={i} x={GX(g) + (i % 4) * 44 + 5} y={270 + Math.floor(i / 4) * 44} d={34} color={g < 2 && f >= minus ? RED : VIO} start={dotStart[g] + i * 0.5} fade={g < 2 ? minus : INF} />
            ))}
          </div>
        ))}
        <Line x={960} y={560} gap={10}>
          <Op tex={T`5\text{ groups}`} start={w(2, 'five')} end={w(3, 'three')} size={64} color={VIO} />
          <Op tex={T`{}-2\text{ groups}`} start={w(2, 'two')} end={w(3, 'three')} size={64} color={RED} />
          <Op tex={T`=3\text{ groups}`} start={w(2, 'groups', 2)} end={w(3, 'three')} size={64} color={OK} />
        </Line>
        <Lbl x={(GX(0) + GX(1)) / 2 + 88} y={420} start={minus} size={56} color={RED}>− 2 groups</Lbl>
        <Lbl x={(GX(2) + GX(4)) / 2 + 88} y={420} start={minus + 8} size={56} color={OK}>3 groups left</Lbl>
        <Line x={960} y={520} gap={10}>
          <Op tex={T`3\times4\times5`} start={w(3, 'three')} size={64} color={VIO} />
          <Op tex={T`{}-2\times3\times4`} start={w(3, 'minus')} size={64} color={VIO} />
        </Line>
        <Line x={960} y={620} gap={10}>
          <Op tex={T`=60-24`} start={w(3, 'sixty')} size={64} />
          <Op tex={T`=36`} start={w(3, 'thirty-six')} size={64} />
        </Line>
        <Line x={960} y={720} gap={10}>
          <Op tex={T`3\times12=36`} start={w(3, 'three', 2)} size={64} color={OK} />
        </Line>
      </Win>
      {/* L5: every product has its own strip, from 0 1 2 3 up to 18 19 20 21 */}
      <Win from={L(4)} to={L(5) + 50}>
        {STRIPS.map(([a, y], r) => {
          const on = r === 0 ? w(4, 'one') : a === 2 ? L(4) : w(4, 'here');
          return (
            <div key={a}>
              {[0, 1, 2, 3].map((i) => (
                <Tile key={i} x={170 + i * 160} y={y} v={a + i} on={on} blue={i === 1 || i === 2} ring={i === 1 || i === 2 ? INF : r > 0 ? on : w(4, i ? 'three' : 'zero')} />
              ))}
              {r > 0 && <Lbl x={790} y={y + 22} start={w(4, 'works')} center={false} size={56} color={VIO}>3 apart</Lbl>}
            </div>
          );
        })}
        <Lbl x={410} y={556} start={w(4, 'here')} size={72} weight={900} color={MET}>⋮</Lbl>
        <Line x={790} y={194} center={false} gap={10}>
          <Op tex={T`3\times(1\times2)=`} start={w(4, 'one')} size={64} />
          <Op tex={T`1\times2\times3`} start={w(4, 'three')} size={64} color={VIO} />
          <Op tex={T`{}-0`} start={w(4, 'take')} size={64} color={RED} />
        </Line>
      </Win>
      {/* L6-L9: the ladder */}
      <Win from={L(5)} to={INF}>
        {LADDER.map((r, i) => (
          <div key={i}>{rowEl(r, ry[i], rowOn[i], minOn[i], [s0, s1, s2][i], [INF, s0, s1][i])}</div>
        ))}
        <Lbl x={400} y={396} start={at(scene, 5, 0.92)} size={72} weight={900} color={MET}>⋮</Lbl>
        <Lbl x={620} y={408} start={s2} center={false} size={48} color={RED}>the rows between cancel too</Lbl>
        {rowEl(PREV, 480, lastOn, lastOn, s3, s2)}
        {rowEl(LAST, 562, lastOn, lastOn, INF, s3, surv)}
        <Line x={100} y={660} center={false}>
          <Op tex={T`3\times\text{total}=19\times20\times21`} start={w(7, 'triple')} size={64} color={OK} />
        </Line>
        <Line x={100} y={748} center={false} gap={14}>
          <Op tex={T`\text{total}=19\times20\times21\div3=`} start={w(7, 'divide')} size={64} />
          <Op tex="2660" start={w(7, 'two')} size={64} color={OK} />
          <Op tex={T`\checkmark`} start={w(7, 'again')} size={64} color={OK} />
        </Line>
        <Pill x={1500} y={140} start={w(8, 'neighbors')} color={BLU} soft size={56}>neighbors multiplied</Pill>
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ start: number; end?: number; letter: string; v: number; vAt: number }> = ({ start, end = INF, letter, v, vAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 165, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 30, padding: '8px 44px', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: 72, fontWeight: 900, color: RED }}>{letter}</span>
      <span style={{ fontSize: 72, fontWeight: 900, color: RED, opacity: ease(f, vAt, 6), minWidth: 190 }}>{v}</span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const bOn = L(2) + 30; // E's result stays into B's line
  const sq = [w(3, 'three'), w(3, 'more'), w(3, 'than')];
  return (
    <>
      {/* A */}
      <Win from={0} to={L(1) + 20}>
        <TCard start={0} letter="A" v={1330} vAt={w(0, 'thirty')} />
        <Line x={960} y={400} gap={14}>
          <Op tex={T`19\times20\times21\div`} start={w(0, 'nineteen')} size={80} />
          <Cross start={w(0, 'but')}><Op tex="6" start={w(0, 'six')} size={80} color={RED} /></Cross>
          <Op tex="3" start={w(0, 'so')} size={80} color={OK} />
        </Line>
      </Win>
      {/* E */}
      <Win from={L(1) + 12} to={bOn}>
        <TCard start={L(1) + 12} letter="E" v={3080} vAt={w(1, 'eighty')} />
        <Line x={960} y={330} gap={10}>
          <Op tex={T`1\times2+\cdots+19\times20`} start={w(1, 'goes')} size={64} />
          <Op tex={T`{}+20\times21`} start={w(1, 'adds')} size={64} color={RED} />
        </Line>
        <Line x={960} y={450} gap={10}>
          <Op tex={T`20\times21=`} start={w(1, 'which')} size={64} color={RED} />
          <Op tex="420" start={w(1, 'four')} size={64} color={RED} />
        </Line>
        <Line x={960} y={570}>
          <Op tex={T`2660+420=3080`} start={w(1, 'twenty', 1)} size={64} color={RED} />
        </Line>
      </Win>
      {/* B */}
      <Win from={bOn} to={L(5)}>
        <TCard start={bOn} letter="B" v={2470} vAt={w(2, 'seventy')} />
        <Lbl x={960} y={460} start={w(2, 'squares')} end={L(3)} size={56} color={RED}>squares, not neighbors</Lbl>
        <Line x={960} y={330} gap={4}>
          <Op tex={T`1\times1`} start={w(2, 'one')} size={64} color={RED} />
          <Op tex={T`{}+2\times2`} start={w(2, 'two', 1)} size={64} color={RED} />
          <Op tex={T`{}+\cdots`} start={w(2, 'up')} size={64} color={RED} />
          <Op tex={T`{}+19\times19`} start={w(2, 'nineteen')} size={64} color={RED} />
        </Line>
        {/* L4: 3 by 4 = 3 by 3 + one more column */}
        <Win from={L(3)} to={L(4)}>
          {Array.from({ length: 12 }, (_, i) => (
            <Dot key={i} x={190 + (i % 4) * 66} y={450 + Math.floor(i / 4) * 66} d={52} color={i % 4 === 3 && f >= sq[1] ? AMB : OK} start={w(3, 'four') + i} />
          ))}
          <Line x={700} y={450} center={false} gap={4}>
            <Op tex={T`3\times4=`} start={w(3, 'four')} size={64} />
            <Op tex={T`3\times3`} start={w(3, 'than')} size={64} color={OK} />
            <Op tex={T`{}+3`} start={w(3, 'three', 1)} size={64} color={AMB} />
          </Line>
          <Lbl x={700} y={580} start={w(3, 'each')} center={false} size={56}>product = square + first number</Lbl>
        </Win>
        {/* L5: the extras */}
        <Win from={L(4)} to={INF}>
          <Line x={960} y={455} gap={6}>
            <Op tex={T`1+2+\cdots+19=`} start={w(4, 'one')} size={64} />
            <Op tex={T`\dfrac{19\times20}{2}`} start={w(4, 'half')} size={64} />
            <Op tex={T`=190`} start={w(4, 'ninety')} size={64} color={AMB} />
          </Line>
          <Line x={960} y={655} gap={6}>
            <Op tex={T`2470`} start={w(4, 'seventy')} size={64} color={RED} />
            <Op tex={T`{}+190`} start={w(4, 'plus')} size={64} color={AMB} />
            <Op tex={T`=2660`} start={w(4, 'sixty')} size={64} color={OK} />
          </Line>
        </Win>
      </Win>
      {/* D */}
      <Win from={L(5)} to={INF}>
        <TCard start={L(5)} letter="D" v={2870} vAt={w(5, 'seventy')} />
        <Line x={960} y={340} gap={4}>
          <Op tex={T`1\times1+\cdots+19\times19`} start={L(5) + 8} size={64} color={RED} />
          <Op tex={T`{}+20\times20`} start={w(5, 'twenty')} size={64} color={RED} />
        </Line>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VITEMS = (s: Scene): It[] => [
  { t: T`5\times6`, on: wd(s, 0, 'five') },
  { t: T`{}+6\times7`, on: wd(s, 0, 'six', 1) },
  { t: T`{}+7\times8`, on: wd(s, 0, 'seven', 1) },
  { t: T`{}+\cdots`, on: wd(s, 1, 'going') },
  { t: T`{}+10\times11`, on: wd(s, 1, 'ten') },
];
const Variant: SceneComponent = ({ scene }) => (
  <QCard y={250} title="Your turn" items={VITEMS(scene)} qOn={wd(scene, 1, "what's")} />
);
const Pause2: SceneComponent = ({ scene }) => {
  const all: It[] = [T`5\times6`, T`{}+6\times7`, T`{}+7\times8`, T`{}+\cdots`, T`{}+10\times11`].map((t) => ({ t }));
  return (
    <>
      <QCard y={140} title="Your turn" items={all} />
      <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const strike = w(1, 'nothing');
  const row2 = w(1, 'six', 1, 10);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Line x={960} y={180}>
          <Op tex={T`3\times(5\times6+6\times7+\cdots+10\times11)`} start={0} size={72} />
        </Line>
        <Line x={960} y={340} gap={14}>
          <Op tex={T`10\times11\times12`} start={w(0, 'ten')} size={80} color={VIO} />
          <Op tex="=1320" start={w(0, 'one')} size={80} color={OK} />
        </Line>
      </Win>
      <Win from={L(1)} to={INF}>
        <Line x={960} y={160} gap={14}>
          <Op tex={T`3\times(5\times6)=`} start={w(1, 'five')} size={64} />
          <Cross start={strike}><Op tex={T`5\times6\times7`} start={w(1, 'five')} size={64} color={VIO} /></Cross>
          <Op tex={T`{}-4\times5\times6`} start={w(1, 'minus')} size={64} color={f >= strike ? OK : VIO} />
        </Line>
        <Line x={960} y={256} gap={14}>
          <Op tex={T`3\times(6\times7)=`} start={row2} size={64} />
          <Op tex={T`6\times7\times8`} start={row2} size={64} color={VIO} />
          <Cross start={strike}><Op tex={T`{}-5\times6\times7`} start={row2} size={64} color={VIO} /></Cross>
        </Line>
        <Line x={960} y={366} gap={14}>
          <Op tex={T`-4\times5\times6=-120`} start={w(1, 'one')} size={72} color={OK} />
        </Line>
        <Line x={960} y={500} gap={14}>
          <Op tex={T`1320`} start={w(2, 'one')} size={80} color={VIO} />
          <Op tex={T`{}-120`} start={w(2, 'minus')} size={80} color={OK} />
          <Op tex={T`=1200`} start={w(2, 'is')} size={80} />
        </Line>
        <Line x={960} y={640} gap={22}>
          <Op tex={T`1200\div3=`} start={w(2, 'divide')} size={80} />
          <AnsBox from={w(2, 'divide')} start={w(3, 'four')} text="400" />
        </Line>
        <Confetti x={1230} y={690} start={w(3, 'four')} seed={21} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const cancel = w(1, 'cancels');
  return (
    <>
      <Win from={0} to={L(1)}>
        <Line x={960} y={340} gap={10}>
          <Op tex={T`3\times(3\times4)=`} start={w(0, 'triple')} size={72} />
          <Op tex={T`3\times4\times5-2\times3\times4`} start={w(0, 'becomes')} size={72} color={VIO} />
        </Line>
        <Lbl x={960} y={500} start={w(0, 'becomes')} size={56} color={MET}>a product of neighbors becomes a difference</Lbl>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Line x={300} y={200} center={false}>
          <Cross start={cancel}><Op tex={T`1\times2\times3`} start={L(1)} size={64} color={VIO} /></Cross>
        </Line>
        <Line x={300} y={300} center={false} gap={10}>
          <Cross start={cancel + 6}><Op tex={T`2\times3\times4`} start={L(1)} size={64} color={VIO} /></Cross>
          <Cross start={cancel}><Op tex={T`{}-1\times2\times3`} start={L(1)} size={64} color={VIO} /></Cross>
        </Line>
        <Lbl x={300} y={390} start={L(1)} size={72} weight={900} color={MET} center={false}>⋮</Lbl>
        <Line x={300} y={500} center={false} gap={10}>
          <Op tex={T`19\times20\times21`} start={L(1)} size={64} color={f >= cancel + 24 ? OK : VIO} />
          <Cross start={cancel + 16}><Op tex={T`{}-18\times19\times20`} start={L(1)} size={64} color={VIO} /></Cross>
        </Line>
        <Pill x={1500} y={500} start={w(1, 'divide')} color={AMB} size={64}>÷ 3</Pill>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Say hi to the neighbors!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum and a big "?". No answer, no triple products, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No Adding', <span key="u" style={{ color: RED }}>Machine?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <Tex tex={T`1\times2`} size={84} color={BLU} />
      <Tex tex={T`{}+2\times3`} size={84} color={BLU} />
      <Tex tex={T`{}+\cdots`} size={84} color={BLU} />
      <Tex tex={T`{}+19\times20`} size={84} color={BLU} />
      <div style={{ fontSize: 124, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
