import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLUE, Card, Chime, ChoiceRow, DT, ERR, Fx, GREY, GRN, MarkIcon, OK, Rw, SLUG, Strike, TICK, Tag, VIO, Vis, X,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order. */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const g = (s: string | number) => tc(GRN, s);
const am = (s: string | number) => tc(AMB, s);
const vi = (s: string | number) => tc(VIO, s);

// ---------- shared figure: the staircase ----------
type StairProps = {
  cx: number; base: number; d: string[]; w?: number; h?: number; size?: number; gap?: number; step?: number;
  color?: string; start?: number | number[]; end?: number; border?: string; glow?: [number, number, string]; o?: number; dashed?: boolean; bg?: string;
};
const stairX = (cx: number, n: number, i: number, w: number, gap: number) => cx + (i - (n - 1) / 2) * (w + gap);
const Stair: React.FC<StairProps> = ({ cx, base, d, w = 130, h = 150, size = 96, gap = 20, step = 40, color = BLUE, start, end, border, glow, o = 1, dashed, bg }) => {
  const f = useCurrentFrame();
  const n = d.length;
  const gl = glow && f >= glow[0] && f < glow[1] ? glow[2] : undefined;
  return (
    <>
      {d.map((t, i) => (
        <DT key={i} x={stairX(cx, n, i, w, gap)} y={base - i * step} w={w} h={h} size={size} t={t} color={color}
          start={Array.isArray(start) ? start[i] : start} end={end} border={border} glow={gl} o={o} dashed={dashed} bg={bg} />
      ))}
    </>
  );
};

/** A set of digits in a coloured rounded box: left edge x, centre y. */
const SetChip: React.FC<{ x: number; y: number; d: string[]; color: string; start?: number; end?: number; o?: number; strike?: number; size?: number; dashed?: boolean; plain?: string }> = ({ x, y, d, color, start, end, o = 1, strike, size = 48, dashed, plain }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  const s = strike === undefined ? 0 : ease(f, strike, 12);
  if (a < 0.002) return null;
  const tw = size + 12;
  const th = size + 20;
  const width = d.length * (tw + 6) - 6 + 20;
  return (
    <div style={{ position: 'absolute', left: x, top: y - th / 2 - 10, width, height: th + 20, boxSizing: 'border-box', padding: 10, display: 'flex', gap: 6, alignItems: 'center', borderRadius: 18, background: dashed ? 'rgba(239,67,67,0.06)' : `${color}26`, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: a, whiteSpace: 'nowrap' }}>
      {d.map((t, i) => (
        <div key={i} style={{ width: tw, height: th, borderRadius: 12, background: '#fff', color: plain ?? GREY, fontSize: size, fontWeight: 900, lineHeight: `${th}px`, textAlign: 'center' }}>{t}</div>
      ))}
      {s > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 6, marginTop: -3, width: `calc(${s * 100}% + 16px)`, background: ERR, borderRadius: 3 }} />}
    </div>
  );
};

/** The nine-chip strip 1..9: used digits blue, left-out digits grey outlined. */
const sx9 = (d: number) => 440 + 130 * (d - 1);
const NineStrip: React.FC<{ y: number; out: number[]; start: number; end?: number }> = ({ y, out, start, end }) => (
  <>
    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
      const o = out.includes(d);
      return <DT key={d} x={sx9(d)} y={y} w={110} h={110} size={76} t={String(d)} start={start + d} end={end} color={o ? GREY : BLUE} dashed={o} border={o ? GREY : undefined} bg={o ? 'rgba(255,255,255,0.4)' : '#fff'} />;
    })}
  </>
);

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number; six?: boolean }> = ({ a = 1e9, b: bb = 1e9, c = 1e9, six }) =>
  six ? (
    <>How many six-digit multiples of 9 have digits that rise from left to right, like 123489?</>
  ) : (
    <>
      How many <Mark on={a}>five-digit</Mark> positive integers have digits in <Mark on={bb}>strictly increasing order</Mark> and are <Mark on={c}>divisible by 9</Mark>?
    </>
  );

const QCard: React.FC<{ marks?: { a?: number; b?: number; c?: number } }> = ({ marks = {} }) => (
  <Card x={120} y={130} w={1680} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt {...marks} />
  </Card>
);
const QStrip: React.FC = () => (
  <Card x={260} y={130} w={1400} start={-99} style={{ padding: '14px 36px', textAlign: 'center', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt />
  </Card>
);

/** `q` (e.g. "= ?") until `a` (the answer) is spoken at frame `at`. */
const Reveal: React.FC<{ q: string; a: string; s0: number; at: number; size: number }> = ({ q, a, s0, at, size }) => (
  <span style={{ display: 'inline-grid' }}>
    <span style={{ gridArea: '1/1' }}><X tex={q} size={size} start={s0} end={at - 9} /></span>
    <span style={{ gridArea: '1/1' }}><X tex={a} size={size} start={at} /></span>
  </span>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const st = sq(scene, 0, 'one two three four eight');
  return (
    <Bg>
      <Fx start={wf(scene, 0, 'how many')} dy={0} style={{ position: 'absolute', inset: 0, transform: undefined, whiteSpace: 'normal' }}>
        <QCard />
        <ChoiceRow cx={960} y={345} size={52} />
      </Fx>
      <Stair cx={960} base={700} d={['1', '2', '3', '4', '8']} start={st} />
      <Tag x={960} y={790} c start={wf(scene, 0, 'nine divides')} color={GRN} size={48}>9 divides it</Tag>
      <Fx start={wf(scene, 0, 'how many')} style={{ position: 'absolute', left: 1620, top: 480, transform: 'translate(-50%,0)', fontSize: 190, fontWeight: 900, color: VIO }}>?</Fx>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  return (
    <Bg>
      <QCard marks={{ a: wf(scene, 1, 'five digit'), b: wf(scene, 1, 'strictly increasing'), c: wf(scene, 1, 'divisible') }} />
      <ChoiceRow cx={960} y={345} size={52} pulse={[wf(scene, 2, 'three'), wf(scene, 2, 'eleven'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'twenty two'), wf(scene, 2, 'twenty eight')]} />
      <Stair cx={960} base={700} d={['1', '2', '3', '4', '8']} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rep = wf(scene, 0, 'no repeats');
  const zero = wf(scene, 0, 'no zero');
  const p = ease(f, rep + 14, 16);
  const z = ease(f, zero + 6, 20);
  const BASE = 540;
  const x = (i: number) => stairX(960, 5, i, 130, 20);
  const grey = p > 0.5;
  return (
    <Bg>
      <QStrip />
      {[0, 1, 3, 4].map((i) => (
        <DT key={i} x={x(i)} y={BASE - i * 40} w={130} h={150} size={96} t={['1', '3', '', '7', '9'][i]} />
      ))}
      {/* repeat: the third tile drops to the second tile's step and greys */}
      <DT x={x(2)} y={interpolate(p, [0, 1], [BASE - 80, BASE - 40])} w={130} h={150} size={96} t={grey ? '3' : '6'} color={grey ? GREY : BLUE} bg={grey ? '#eceef3' : '#fff'} />
      <MarkIcon ok={false} x={x(2) - 32} y={BASE + 48} start={rep + 28} size={64} />
      <Tag x={x(2)} y={BASE + 118} c start={rep + 20} end={wf(scene, 1, 'a number', -6)} color={ERR} size={48}>no repeats</Tag>
      <DT x={x(0) - 200} y={interpolate(z, [0, 1], [BASE + 120, BASE + 30])} w={130} h={150} size={96} t="0" color={GREY} bg="#eceef3" o={z} />
      <div style={{ position: 'absolute', left: x(0) - 200 - 80, top: BASE + 27, width: 160 * ease(f, zero + 30, 12), height: 6, background: ERR, borderRadius: 3 }} />
      <Tag x={x(0) - 200} y={BASE + 118} c start={zero + 40} end={wf(scene, 1, 'a number', -6)} color={ERR} size={48}>no zero</Tag>
      <Card x={160} y={730} w={1600} start={wf(scene, 1, 'a number')} color={GRN} style={{ textAlign: 'center', fontSize: 48, fontWeight: 800, padding: '12px 20px' }}>
        digit sum is a multiple of 9 ↔ number is a multiple of 9
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt />
    </Card>
    <ChoiceRow cx={700} y={360} size={48} starts={4} />
    <Stair cx={700} base={720} d={['1', '2', '3', '4', '8']} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: the digits left out ----------
const NumLine: React.FC<{ lo: number; hi: number; y: number; start: number; x0?: number; x1?: number }> = ({ lo, hi, y, start, x0 = 260, x1 = 1660 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const xv = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <line x1={x0 - 30} x2={x1 + 30} y1={y} y2={y} stroke="#c9cfdb" strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((v) => (
        <line key={v} x1={xv(v)} x2={xv(v)} y1={y - 14} y2={y + 14} stroke="#aeb6c4" strokeWidth={5} />
      ))}
    </svg>
  );
};
const Marker: React.FC<{ x: number; y: number; v: string; at: number; color: string }> = ({ x, y, v, at: a, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: x - 3, top: y + 44, width: 6, height: 40, background: '#c9cfdb', opacity: p }} />
      <div style={{ position: 'absolute', left: x - 44, top: y - 44 - (1 - p) * 70, width: 88, height: 88, borderRadius: '50%', background: color, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{v}</div>
    </>
  );
};

const Sets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const st = sq(scene, 0, 'six three nine one eight');
  const loose: [string, number, number][] = [['6', 560, 430], ['3', 760, 520], ['9', 960, 440], ['1', 1160, 520], ['8', 1360, 440]];
  const target: Record<string, number> = { '1': 0, '3': 1, '6': 2, '8': 3, '9': 4 };
  const slide = ease(f, wf(scene, 1, 'only one order'), 26);
  const SB = 500;
  const lit = slide > 0.99;
  // L2: the strip; used digits copy down onto a small staircase
  const drop = ease(f, wf(scene, 2, 'left out'), 26);
  const used = [1, 3, 6, 8, 9];
  return (
    <Bg>
      <Vis b={l(2, 0)}>
        {loose.map(([d, x, y], k) => {
          const i = target[d];
          const tx = stairX(960, 5, i, 130, 20);
          const ty = SB - i * 40;
          return <DT key={d} x={x + (tx - x) * slide} y={y + (ty - y) * slide} w={130} h={150} size={96} t={d} start={st[k]} glow={lit ? 'rgba(12,194,129,0.45)' : undefined} border={lit ? GRN : undefined} />;
        })}
        <Fx start={wf(scene, 1, 'one three six eight nine')} style={{ position: 'absolute', left: 960, top: 620, transform: 'translate(-50%,0)', fontSize: 92, fontWeight: 900, color: GRN }}>13689</Fx>
        <Tag x={960} y={735} c start={wf(scene, 1, 'so each set')} color={GRN} size={48}>1 set → exactly 1 number</Tag>
      </Vis>
      <Vis a={l(2, 0)} b={l(5, 0)}>
        <NineStrip y={330} out={[2, 4, 5, 7]} start={wf(scene, 2, 'four digits')} />
      </Vis>
      <Vis a={l(2, 0)} b={l(3, 0)}>
        {used.map((d, i) => (
          <DT key={d} x={sx9(d) + (stairX(960, 5, i, 110, 14) - sx9(d)) * drop} y={330 + (700 - 34 * i - 330) * drop} w={110} h={124} size={76} t={String(d)} o={drop} />
        ))}
        <Tag x={960} y={425} c start={wf(scene, 2, 'left out')} color={GREY} size={48}>left out</Tag>
      </Vis>
      <Vis a={l(3, 0)} b={l(5, 0)}>
        <Rw x={960} y={530} c>
          <X tex="1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9" size={64} start={wf(scene, 3, 'all nine')} />
          <X tex="= 45" size={64} start={wf(scene, 3, 'forty five')} />
        </Rw>
        <Fx start={wf(scene, 3, 'so our five')} style={{ position: 'absolute', left: 960, top: 605, transform: 'translateX(-50%)', fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap' }}>
          sum of our 5 = 45 − <span style={{ color: GREY }}>sum of the 4 left out</span>
        </Fx>
      </Vis>
      <Vis a={l(4, 0)} b={l(5, 0)}>
        <Tag x={1500} y={400} c start={wf(scene, 4, 'multiple')} color={GRN} size={48}>multiple of 9</Tag>
        <Tag x={1216} y={700} c start={wf(scene, 4, 'must')} color={GRN} size={48}>must be a multiple of 9</Tag>
      </Vis>
      <Vis a={l(5, 0)} b={l(6, 0)}>
        <Fx start={l(5, 0.02)} style={{ position: 'absolute', left: 960, top: 200, transform: 'translateX(-50%)', fontSize: 54, fontWeight: 800 }}>
          sum of the 4 <span style={{ color: GREY }}>left out</span>
        </Fx>
        <SetChip x={260} y={380} d={['1', '2', '3', '4']} color={GREY} start={wf(scene, 5, 'smallest')} />
        <Rw x={680} y={380} gap={24}>
          <X tex="1 + 2 + 3 + 4" size={72} start={wf(scene, 5, 'one plus')} />
          <X tex="= 10" size={72} start={wf(scene, 5, 'ten')} />
        </Rw>
        <SetChip x={260} y={600} d={['6', '7', '8', '9']} color={GREY} start={wf(scene, 5, 'biggest')} />
        <Rw x={680} y={600} gap={24}>
          <X tex="6 + 7 + 8 + 9" size={72} start={wf(scene, 5, 'six plus')} />
          <X tex="= 30" size={72} start={wf(scene, 5, 'thirty')} />
        </Rw>
      </Vis>
      <Vis a={l(6, 0)}>
        <NumLine lo={10} hi={30} y={540} start={l(6, 0.05)} />
        <Fx start={wf(scene, 6, 'from ten')} style={{ position: 'absolute', left: 260, top: 575, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 800 }}>10</Fx>
        <Fx start={wf(scene, 6, 'to thirty')} style={{ position: 'absolute', left: 1660, top: 575, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 800 }}>30</Fx>
        <Marker x={260 + (8 / 20) * 1400} y={430} v="18" at={wf(scene, 6, 'eighteen')} color={GRN} />
        <Marker x={260 + (17 / 20) * 1400} y={430} v="27" at={wf(scene, 6, 'twenty seven')} color={VIO} />
      </Vis>
    </Bg>
  );
};

// ---------- list18 ----------
const RY = (i: number) => 265 + 100 * i;
const SX0 = 575;
const SPITCH = 300;
const GROUPS: { big: string; add: string; sets: string[][]; phrases: string[] }[] = [
  { big: '9', add: '9', sets: [['1', '2', '6'], ['1', '3', '5'], ['2', '3', '4']], phrases: ['one two six', 'one three five', 'two three four'] },
  { big: '8', add: '10', sets: [['1', '2', '7'], ['1', '3', '6'], ['1', '4', '5'], ['2', '3', '5']], phrases: ['one two seven', 'one three six', 'one four five', 'two three five'] },
  { big: '7', add: '11', sets: [['1', '4', '6'], ['2', '3', '6'], ['2', '4', '5']], phrases: ['one four six', 'two three six', 'two four five'] },
  { big: '6', add: '12', sets: [['3', '4', '5']], phrases: ['only three'] },
];
const List18: SceneComponent = ({ scene }) => {
  const counts = ['3', '4', '3', '1'];
  const cAt = [wf(scene, 6, 'three plus'), wf(scene, 6, 'four plus'), wf(scene, 6, 'three plus one'), wf(scene, 6, 'one eleven')];
  return (
    <Bg>
      <Fx start={wf(scene, 0, 'sum eighteen')} style={{ position: 'absolute', left: 110, top: 138, fontSize: 52, fontWeight: 800 }}>
        Digits <span style={{ color: GREY }}>LEFT OUT</span>, sum <span style={{ color: GRN }}>18</span>, biggest first
      </Fx>
      {GROUPS.map((gp, r) => {
        const li = r + 1;
        return (
          <div key={r}>
            <DT x={150} y={RY(r)} w={84} h={78} size={58} t={gp.big} start={wf(scene, li, 'biggest digit')} glow="rgba(60,131,246,0.3)" color={GREY} />
            <Fx start={wf(scene, li, r === 0 ? 'the other' : 'the others')} style={{ position: 'absolute', left: 215, top: RY(r) - 30, fontSize: 48, fontWeight: 800, color: C.ink }}>
              rest add to {gp.add}
            </Fx>
            {gp.sets.map((s, k) => (
              <SetChip key={k} x={SX0 + k * SPITCH} y={RY(r)} d={[...s, gp.big]} color={GRN} start={wf(scene, li, gp.phrases[k])} />
            ))}
            <Fx start={cAt[r]} style={{ position: 'absolute', left: 1790, top: RY(r) - 40, fontSize: 64, fontWeight: 900, color: GRN }}>{counts[r]}</Fx>
          </div>
        );
      })}
      <DT x={150} y={RY(4)} w={84} h={78} size={58} t="5" start={wf(scene, 5, 'biggest digit five')} color={GREY} />
      <Rw x={SX0} y={RY(4)}>
        <X tex="5 + 4 + 3 + 2 = 14" size={60} color={GREY} start={wf(scene, 5, 'five plus four')} />
      </Rw>
      <Tag x={1250} y={RY(4) - 32} start={wf(scene, 5, 'too small')} color={ERR} size={48}>too small</Tag>
      <Rw x={960} y={795} c gap={22}>
        <X tex={`${g(3)} + ${g(4)} + ${g(3)} + ${g(1)}`} size={68} start={wf(scene, 6, 'three plus')} />
        <X tex={`= ${g(11)}`} size={68} start={wf(scene, 6, 'eleven')} />
      </Rw>
      <Chime at={lineEnd(scene, 6)} />
    </Bg>
  );
};

// ---------- list27 ----------
const GRP27 = [['8', '7', '3'], ['8', '6', '4'], ['7', '6', '5']];
const PUR = [['3', '7', '8', '9'], ['4', '6', '8', '9'], ['5', '6', '7', '9']];
const List27: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const ans = wf(scene, 3, 'fourteen');
  const sortAt = wf(scene, 2, 'three sets');
  const ends = [wf(scene, 2, 'three seven'), wf(scene, 2, 'four six'), wf(scene, 2, 'five six')];
  const sx = [420, 960, 1500];
  return (
    <Bg>
      <Fx start={2} style={{ position: 'absolute', left: 100, top: 150 }}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>18: 11 sets</span>
      </Fx>
      <Fx start={wf(scene, 0, 'now')} style={{ position: 'absolute', left: 560, top: 152, fontSize: 52, fontWeight: 800 }}>
        Left out, sum <span style={{ color: VIO }}>27</span>
      </Fx>
      <Vis b={sortAt}>
        <Rw x={780} y={300} c>
          <X tex="8 + 7 + 6 + 5 = 26" size={68} color={GREY} start={wf(scene, 0, 'the best')} />
        </Rw>
        <Tag x={1170} y={260} start={wf(scene, 0, 'too small')} color={ERR} size={48}>too small</Tag>
      </Vis>
      <Vis a={l(1, 0)} b={sortAt}>
        <DT x={170} y={470} w={96} h={110} size={72} t="9" start={wf(scene, 1, 'nine is in')} glow="rgba(139,92,246,0.35)" color={VIO} />
        <Fx start={wf(scene, 1, 'the other three')} style={{ position: 'absolute', left: 250, top: 440, fontSize: 48, fontWeight: 800 }}>
          others add to <span style={{ color: VIO }}>18</span>
        </Fx>
        {GRP27.map((s, k) => (
          <SetChip key={k} x={sx[k] - 112} y={640} d={s} color={VIO} start={wf(scene, 1, ['eight seven', 'eight six', 'seven six'][k])} size={52} />
        ))}
      </Vis>
      {PUR.map((d, k) => (
        <SetChip key={k} x={sx[k] - 150} y={640} d={d} color={VIO} start={ends[k]} size={52} />
      ))}
      <Vis a={l(3, 0)}>
        {f >= ans && <Confetti x={1450} y={330} start={ans} seed={5} />}
        <Rw x={960} y={290} c gap={20}>
          <X tex={`${g(11)} + ${vi(3)}`} size={80} start={wf(scene, 3, 'eleven plus')} />
          <Reveal q="= ?" a={`= ${tc(OK, 14)}`} s0={wf(scene, 3, 'eleven plus')} at={ans} size={80} />
        </Rw>
        <ChoiceRow cx={960} y={380} size={48} lit={2} litAt={wf(scene, 3, 'choice')} />
      </Vis>
      <Chime at={lineEnd(scene, 3)} />
    </Bg>
  );
};

// ---------- Solution 2: bottom ----------
const BX = 560;
const BB = 720;
const Blocks: React.FC<{ n: number; i: number; start: number; end?: number }> = ({ n, i, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.002) return null;
  const x = stairX(BX, 5, i, 130, 20);
  const top = BB - i * 40 - 75;
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x - 50, top: top - 6 - (k + 1) * 38, width: 100, height: 32, borderRadius: 8, background: AMB, opacity: o * ease(f, start + k * 4, 8) }} />
      ))}
    </>
  );
};
const MiniBlocks: React.FC<{ cx: number; extras: number[]; start: number }> = ({ cx, extras, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {extras.map((n, i) =>
        Array.from({ length: n }, (_, k) => (
          <div key={`${i}-${k}`} style={{ position: 'absolute', left: stairX(cx, 5, i, 84, 8) - 35, top: 640 - i * 24 - 48 - 6 - (k + 1) * 30, width: 70, height: 24, borderRadius: 6, background: AMB, opacity: ease(f, start + 8 + k * 6, 8) }} />
        )),
      )}
    </>
  );
};
const MiniStair: React.FC<{ cx: number; d: string[]; extras: number[]; start: number; tag: string }> = ({ cx, d, extras, start, tag }) => (
  <>
    <Stair cx={cx} base={640} d={d} w={84} h={96} size={62} gap={8} step={24} start={start} />
    <MiniBlocks cx={cx} extras={extras} start={start} />
    <Tag x={cx} y={300} c start={start + 14} color={BLUE} size={48}>{tag}</Tag>
  </>
);
const Bottom: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Vis b={l(2, 0)}>
        <Stair cx={420} base={520} d={['1', '2', '3', '4', '5']} w={100} h={116} size={70} gap={14} step={30} start={wf(scene, 0, 'one two three four five')} />
        <Tag x={420} y={568} c start={wf(scene, 0, 'fifteen')} color={BLUE} size={48}>sum 15</Tag>
        <Stair cx={1500} base={520} d={['5', '6', '7', '8', '9']} w={100} h={116} size={70} gap={14} step={30} start={wf(scene, 1, 'five six seven eight nine')} />
        <Tag x={1500} y={568} c start={wf(scene, 1, 'thirty five')} color={BLUE} size={48}>sum 35</Tag>
        <NumLine lo={15} hi={35} y={780} start={wf(scene, 1, 'so the sum')} />
        <Fx start={wf(scene, 1, 'so the sum')} style={{ position: 'absolute', left: 140, top: 748, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800 }}>15</Fx>
        <Fx start={wf(scene, 1, 'so the sum')} style={{ position: 'absolute', left: 1780, top: 748, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800 }}>35</Fx>
        <Marker x={260 + (3 / 20) * 1400} y={715} v="18" at={wf(scene, 1, 'eighteen')} color={GRN} />
        <Marker x={260 + (12 / 20) * 1400} y={715} v="27" at={wf(scene, 1, 'twenty seven')} color={VIO} />
      </Vis>
      <Vis a={l(2, 0)} b={l(4, 0)}>
        <Stair cx={BX} base={BB} d={['1', '2', '3', '4', '5']} start={-99} />
        <Vis b={l(3, 0)}>
          <Rw x={1420} y={340} c gap={14}>
            <X tex={`${g(18)} - ${b(15)}`} size={76} start={wf(scene, 2, 'for eighteen')} />
            <X tex={`= ${am(3)}`} size={76} start={wf(scene, 2, 'three')} />
          </Rw>
          <Fx start={wf(scene, 2, 'three extra')} style={{ position: 'absolute', left: 1420, top: 410, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB, whiteSpace: 'nowrap' }}>3 extra steps</Fx>
          {[0, 1, 2].map((k) => (
            <Fx key={k} start={wf(scene, 2, 'three extra') + k * 6} style={{ position: 'absolute', left: 1260 + k * 110, top: 520, width: 100, height: 32, borderRadius: 8, background: AMB }}>{null}</Fx>
          ))}
        </Vis>
        <Blocks i={3} n={1} start={wf(scene, 3, 'each digit')} end={l(4, 0)} />
        <Blocks i={4} n={2} start={wf(scene, 3, 'each digit', 10)} end={l(4, 0)} />
        <Vis a={l(3, 0.05)}>
          <Card x={1000} y={330} w={820} start={wf(scene, 3, 'never')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>extras never shrink, left to right</Card>
        </Vis>
      </Vis>
      <Vis a={l(4, 0)}>
        <MiniStair cx={360} d={['1', '2', '3', '4', '8']} extras={[0, 0, 0, 0, 3]} start={wf(scene, 4, 'three on the five')} tag="digit sum 18" />
        <MiniStair cx={960} d={['1', '2', '3', '5', '7']} extras={[0, 0, 0, 1, 2]} start={wf(scene, 4, 'two and one')} tag="digit sum 18" />
        <MiniStair cx={1560} d={['1', '2', '4', '5', '6']} extras={[0, 0, 1, 1, 1]} start={wf(scene, 4, 'one one one')} tag="digit sum 18" />
        <Fx start={wf(scene, 4, 'one two four five six', 24)} style={{ position: 'absolute', left: 960, top: 745, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color: GRN }}>3 numbers</Fx>
      </Vis>
    </Bg>
  );
};

// ---------- Solution 2: top ----------
const LossBox: React.FC<{ i: number; n: number; start: number; end?: number }> = ({ i, n, start, end }) => (
  <Fx start={start} end={end} style={{ position: 'absolute', left: stairX(BX, 5, i, 130, 20) - 50, top: BB - i * 40 - 75 - 70, width: 100, height: 58, border: `4px dashed ${AMB}`, borderRadius: 12, boxSizing: 'border-box', color: AMB, fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '50px' }}>
    −{n}
  </Fx>
);
const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const swap = wf(scene, 3, 'turns');
  const dig = (a: string, c: string) => (f >= swap ? c : a);
  const rows: [string[], string[]][] = [
    [['4+4', '4+3+1', '4+2+2', '3+3+2'], ['four four', 'four three one', 'four two two', 'three three two']],
    [['4+2+1+1', '3+3+1+1', '3+2+2+1', '2+2+2+2'], ['four two one one', 'three three one one', 'three two two one', 'two two two two']],
    [['4+1+1+1+1', '3+2+1+1+1', '2+2+2+1+1'], ['four one one one one', 'three two one one one', 'two two two one one']],
  ];
  const Chips: React.FC<{ y: number; items: string[]; starts: number[] }> = ({ y, items, starts }) => {
    let x = 170;
    return (
      <>
        {items.map((s, i) => {
          const w = s.length * 34 + 64;
          const left = x;
          x += w + 24;
          return (
            <Fx key={i} start={starts[i]} style={{ position: 'absolute', left, top: y - 36, width: w, textAlign: 'center', background: `${VIO}26`, border: `4px solid ${VIO}`, borderRadius: 20, fontSize: 54, fontWeight: 900, color: C.ink, lineHeight: '64px' }}>{s}</Fx>
          );
        })}
      </>
    );
  };
  return (
    <Bg>
      <Vis b={l(4, 0)}>
        <Stair cx={BX} base={BB} d={['5', '6', '7', '8', '9'].map((d, i) => dig(d, ['1', '4', '5', '8', '9'][i]))} start={wf(scene, 0, 'from the biggest')} border={f >= swap ? GRN : undefined} />
        <Vis b={l(1, 0)}>
          <Tag x={420} y={400} c start={wf(scene, 0, 'thirty five')} color={BLUE} size={48}>sum 35</Tag>
        </Vis>
        <Vis b={l(2, 0)}>
          <Rw x={1420} y={330} c gap={14}>
            <X tex={b(35)} size={80} start={wf(scene, 0, 'thirty five')} />
            <X tex={`{}- ${vi(27)}`} size={80} start={wf(scene, 0, 'minus')} />
            <X tex={`= ${am(8)}`} size={80} start={wf(scene, 0, 'is eight')} />
          </Rw>
          <Tag x={1420} y={430} c start={wf(scene, 0, 'take away')} color={AMB} size={48}>take away 8 steps</Tag>
        </Vis>
        <Vis a={l(1, 0)} b={l(2, 0)}>
          <Card x={1010} y={540} w={820} start={wf(scene, 1, 'no digit')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>losses never grow, left to right</Card>
        </Vis>
        <Vis a={l(2, 0)} b={l(3, 0)}>
          <Rw x={1420} y={340} c><X tex={`5 - 1 = ${am(4)}`} size={80} start={wf(scene, 2, 'drop')} /></Rw>
          <Fx start={wf(scene, 2, 'no digit')} style={{ position: 'absolute', left: 1420, top: 430, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB, whiteSpace: 'nowrap' }}>at most 4</Fx>
          <LossBox i={0} n={4} start={wf(scene, 2, 'drop')} />
        </Vis>
        <Vis a={l(3, 0)}>
          {[['4', 0], ['2', 1], ['2', 2]].map(([n, k], j) => (
            <Fx key={j} start={wf(scene, 3, 'four two two', 8 + (k as number) * 14)} style={{ position: 'absolute', left: 1130 + (k as number) * 150, top: 300, width: 120, textAlign: 'center', background: '#fff', border: `5px solid ${AMB}`, borderRadius: 20, fontSize: 68, fontWeight: 900, color: AMB }}>{n}</Fx>
          ))}
          <LossBox i={0} n={4} start={l(3, 0)} />
          <LossBox i={1} n={2} start={l(3, 0)} />
          <LossBox i={2} n={2} start={l(3, 0)} />
          <Fx start={wf(scene, 3, 'one four five eight nine')} style={{ position: 'absolute', left: 1420, top: 470, transform: 'translateX(-50%)', fontSize: 100, fontWeight: 900, color: OK }}>14589</Fx>
        </Vis>
      </Vis>
      <Vis a={l(4, 0)} b={l(8, 0)}>
        <Fx start={wf(scene, 4, 'splits')} style={{ position: 'absolute', left: 170, top: 190, fontSize: 52, fontWeight: 800 }}>splits of <span style={{ color: AMB }}>8</span>, nothing over 4: 1 split → 1 number</Fx>
        {rows.map(([items, ph], r) => (
          <Chips key={r} y={330 + r * 120} items={items} starts={ph.map((p) => wf(scene, 4 + r, p))} />
        ))}
        <Vis a={l(7, 0)}>
          <Rw x={960} y={690} c gap={18}>
            <X tex={`${vi(4)} + ${vi(4)} + ${vi(3)}`} size={72} start={wf(scene, 7, 'four plus')} />
            <Reveal q="= ?" a={`= ${vi(11)}`} s0={wf(scene, 7, 'four plus')} at={wf(scene, 7, 'eleven')} size={72} />
          </Rw>
          <Rw x={960} y={785} c gap={18}>
            <X tex={`${vi(11)} + ${g(3)}`} size={72} start={wf(scene, 7, 'add')} />
            <Reveal q="= ?" a={`= ${tc(OK, 14)}`} s0={wf(scene, 7, 'add')} at={wf(scene, 7, 'fourteen')} size={72} />
          </Rw>
        </Vis>
      </Vis>
      <Vis a={l(8, 0)}>
        <Stair cx={480} base={600} d={['1', '2', '3', '4', '5']} w={90} h={104} size={64} gap={12} step={28} start={l(8, 0.02)} glow={[wf(scene, 8, 'smallest'), wf(scene, 8, 'biggest'), 'rgba(245,159,10,0.45)']} />
        <Stair cx={1440} base={600} d={['5', '6', '7', '8', '9']} w={90} h={104} size={64} gap={12} step={28} start={l(8, 0.02)} glow={[wf(scene, 8, 'biggest'), 1e9, 'rgba(245,159,10,0.45)']} />
        <Fx start={wf(scene, 8, 'smallest')} style={{ position: 'absolute', left: 480, top: 700, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB }}>smallest</Fx>
        <Fx start={wf(scene, 8, 'biggest')} style={{ position: 'absolute', left: 1440, top: 700, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB }}>biggest</Fx>
        <Fx start={wf(scene, 8, 'when the sum')} style={{ position: 'absolute', left: 960, top: 260, transform: 'translateX(-50%)', fontSize: 58, fontWeight: 900 }}>near an end = few splits</Fx>
      </Vis>
      <Chime at={lineEnd(scene, 7)} />
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const cur = f < l(1, 0) ? 0 : f < l(2, 0) ? 1 : f < l(3, 0) ? 2 : f < l(4, 0) ? 3 : 4;
  const active = [0, 1, 3, 4, 4][cur];
  const dimG = cur === 0 ? 0.3 : 1;
  const dimP = cur === 1 ? 0.3 : 1;
  const side = cur >= 3 ? 0 : 1;
  const z = ease(f, l(4, 0.0), 18);
  return (
    <Bg>
      {['3', '11', '14', '22', '28'].map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: 110, top: 200 + i * 112, width: 250, background: active === i ? 'rgba(239,67,67,0.10)' : C.card, outline: active === i ? `4px solid ${ERR}` : undefined, borderRadius: 18, padding: '8px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 2 ? 0.45 : 1, display: 'flex', alignItems: 'center', boxSizing: 'border-box' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {v}
          {i === 2 && <span style={{ marginLeft: 'auto', color: OK, fontSize: 48 }}>✓</span>}
        </div>
      ))}
      <div style={{ opacity: side }}>
        <div style={{ opacity: dimG }}>
          <Fx start={wf(scene, 0, 'choice a')} style={{ position: 'absolute', left: 520, top: 215, background: GRN, color: '#fff', borderRadius: 24, padding: '8px 34px', fontSize: 54, fontWeight: 900 }}>sum 18</Fx>
          <Fx start={wf(scene, 1, 'eleven')} style={{ position: 'absolute', left: 560, top: 310, fontSize: 70, fontWeight: 900, color: GRN }}>11 sets</Fx>
        </div>
        <div style={{ opacity: dimP }}>
          <Fx start={wf(scene, 0, 'choice a')} style={{ position: 'absolute', left: 1180, top: 215, background: VIO, color: '#fff', borderRadius: 24, padding: '8px 34px', fontSize: 54, fontWeight: 900 }}>sum 27</Fx>
          <Fx start={wf(scene, 0, 'three')} style={{ position: 'absolute', left: 1230, top: 310, fontSize: 70, fontWeight: 900, color: VIO }}>3 sets</Fx>
          {PUR.map((d, k) => (
            <SetChip key={k} x={1180} y={565 + k * 90} d={d} color={VIO} start={wf(scene, 0, 'three', 6 + k * 6)} size={48} />
          ))}
        </div>
        <Tag x={680} y={415} c start={wf(scene, 0, 'eighteen')} end={l(1, 0)} color={ERR} size={48}>forgot 18</Tag>
        <Tag x={1319} y={415} c start={wf(scene, 1, 'no twenty seven')} end={l(2, 0)} color={ERR} size={48}>forgot 27</Tag>
        <Vis a={l(2, 0)}>
          <Rw x={760} y={540} c gap={26}>
            <X tex={g(11)} size={76} start={wf(scene, 2, 'eleven plus')} />
            <X tex="+" size={76} start={wf(scene, 2, 'eleven plus')} />
            <Strike at={wf(scene, 2, 'but')}>
              <X tex={g(11)} size={76} start={wf(scene, 2, 'eleven', 0, 1)} />
            </Strike>
            <X tex="= 22" size={76} start={wf(scene, 2, 'twenty two')} />
          </Rw>
          <Tag x={760} y={650} c start={wf(scene, 2, 'twenty seven')} color={VIO} size={48}>27 has only 3</Tag>
        </Vis>
      </div>
      <Vis a={l(3, 0)}>
        {['0', '1', '2', '6', '9'].map((t, i) => (
          <DT key={i} x={1000 + i * 124} y={i === 0 ? 330 + z * 140 : 330} w={108} h={124} size={80} t={t} start={wf(scene, 3, 'zero go') + i * 8} color={i === 0 ? ERR : BLUE} border={i === 0 ? ERR : undefined} o={i === 0 ? 1 - z : 1} />
        ))}
        <Tag x={1124} y={440} c start={wf(scene, 3, 'front')} end={l(4, 0)} color={ERR} size={48}>0 in front</Tag>
        <Tag x={1310} y={430} c start={wf(scene, 4, 'only four digits')} color={BLUE} size={48}>only 4 digits</Tag>
        <Rw x={1310} y={640} c gap={16}>
          <X tex={tc(ERR, 14)} size={84} start={wf(scene, 4, 'fourteen')} />
          <X tex={`{}+ ${g(14)}`} size={84} start={wf(scene, 4, 'plus')} />
          <X tex="= 28" size={84} start={wf(scene, 4, 'make')} />
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const st = sq(scene, 0, 'one two three four eight nine');
  return (
    <Bg>
      <Card x={260} y={130} w={1400} start={-99} style={{ padding: '18px 36px', textAlign: 'center', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
        <Prompt six />
      </Card>
      <Stair cx={960} base={680} d={['1', '2', '3', '4', '8', '9']} start={st} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt six />
    </Card>
    <Stair cx={700} base={710} d={['1', '2', '3', '4', '8', '9']} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const BLUE_SETS = [['1', '2', '6'], ['1', '3', '5'], ['2', '3', '4']];
const SETS18 = [['1', '8', '9'], ['2', '7', '9'], ['3', '6', '9'], ['3', '7', '8'], ['4', '5', '9'], ['4', '6', '8'], ['5', '6', '7']];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const ans = wf(scene, 4, 'ten');
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <NineStrip y={330} out={[5, 6, 7]} start={wf(scene, 0, 'six digits')} />
        <Tag x={960} y={425} c start={wf(scene, 0, 'three left out')} color={GREY} size={48}>3 left out</Tag>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Rw x={960} y={310} c><X tex="1 + 2 + 3 = 6" size={76} start={wf(scene, 1, 'one plus')} /></Rw>
        <Rw x={960} y={470} c><X tex="7 + 8 + 9 = 24" size={76} start={wf(scene, 1, 'seven plus')} /></Rw>
      </Vis>
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <NumLine lo={6} hi={24} y={700} start={l(2, 0.02)} x0={300} x1={1620} />
        <Fx start={l(2, 0.05)} style={{ position: 'absolute', left: 300, top: 735, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800 }}>6</Fx>
        <Fx start={l(2, 0.05)} style={{ position: 'absolute', left: 1620, top: 735, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800 }}>24</Fx>
        <Marker x={300 + (3 / 18) * 1320} y={615} v="9" at={wf(scene, 2, 'nine or')} color={GRN} />
        <Marker x={300 + (12 / 18) * 1320} y={615} v="18" at={wf(scene, 2, 'eighteen')} color={VIO} />
      </Vis>
      <Vis a={l(2, 0.1)}>
        <Fx start={wf(scene, 2, 'for nine')} style={{ position: 'absolute', left: 110, top: 252, fontSize: 56, fontWeight: 900, color: GRN }}>9</Fx>
        {BLUE_SETS.map((s, k) => (
          <SetChip key={k} x={210 + k * 330} y={290} d={s} color={GRN} start={wf(scene, 2, ['one two six', 'one three five', 'two three four'][k])} size={48} />
        ))}
        <Fx start={wf(scene, 2, 'three sets')} style={{ position: 'absolute', left: 1230, top: 252, fontSize: 56, fontWeight: 900, color: GRN }}>3 sets</Fx>
      </Vis>
      <Vis a={l(3, 0)}>
        <Fx start={l(3, 0.02)} style={{ position: 'absolute', left: 90, top: 382, fontSize: 56, fontWeight: 900, color: VIO }}>18</Fx>
        {SETS18.map((s, k) => (
          <SetChip key={k} x={210 + (k % 4) * 330} y={k < 4 ? 420 : 530} d={s} color={VIO} start={k === 0 ? wf(scene, 3, 'one eight nine') : k === 1 ? wf(scene, 3, 'two seven nine') : k === 6 ? wf(scene, 3, 'five six seven') : wf(scene, 3, 'and so on', (k - 2) * 12)} size={48} />
        ))}
        <Fx start={wf(scene, 3, 'seven sets')} style={{ position: 'absolute', left: 1230, top: 492, fontSize: 56, fontWeight: 900, color: VIO }}>7 sets</Fx>
      </Vis>
      <Vis a={l(4, 0)}>
        {f >= ans && <Confetti x={1450} y={680} start={ans} seed={9} />}
        <Rw x={960} y={700} c gap={18}>
          <X tex={`${g(3)} + ${vi(7)}`} size={84} start={wf(scene, 4, 'three plus')} />
          <Reveal q="= ?" a={`= ${tc(OK, 10)}`} s0={wf(scene, 4, 'three plus')} at={ans} size={84} />
        </Rw>
      </Vis>
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const lift = ease(f, wf(scene, 1, 'left out'), 24);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <SetChip x={230} y={470} d={['6', '3', '9', '1', '8']} color={BLUE} start={wf(scene, 0, 'each set')} size={64} plain={BLUE} />
        <Fx start={wf(scene, 0, 'exactly one')} style={{ position: 'absolute', left: 700, top: 394, fontSize: 90, fontWeight: 900, color: GRN }}>→</Fx>
        <Stair cx={1330} base={540} d={['1', '3', '6', '8', '9']} w={100} h={116} size={70} gap={14} step={30} start={wf(scene, 0, 'exactly one')} />
        <Tag x={960} y={700} c start={wf(scene, 0, 'count the sets')} color={GRN} size={52}>1 set → 1 number</Tag>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
          const o = [2, 4, 5, 7].includes(d);
          return <DT key={d} x={sx9(d)} y={330 + (o ? 150 * lift : 0)} w={110} h={110} size={76} t={String(d)} start={l(1, 0) + d * 3} color={o ? GREY : BLUE} dashed={o && lift > 0.9} border={o && lift > 0.9 ? GREY : undefined} bg={o && lift > 0.9 ? 'rgba(255,255,255,0.4)' : '#fff'} />;
        })}
        <Tag x={960} y={560} c start={wf(scene, 1, 'left out')} color={GREY} size={48}>count the left out</Tag>
        <Fx start={wf(scene, 1, 'shorter')} style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>4 left out: a shorter list</Fx>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sets: Sets,
  list18: List18,
  list27: List27,
  bottom: Bottom,
  top: Top,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Count the</span>, <span key="b" style={{ color: ERR }}>Staircases</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      {[-1, 1].map((s) =>
        ['', '', '', '', ''].map((t, i) => (
          <DT key={`${s}${i}`} x={330 + (i - 2) * 124 + s * 24} y={400 - i * 30 + s * 130} w={108} h={130} size={84} t={t} color={BLUE} border={BLUE} dashed o={0.3} />
        )),
      )}
      {['1', '2', '3', '4', '8'].map((t, i) => (
        <DT key={i} x={330 + (i - 2) * 124} y={400 - i * 30} w={108} h={130} size={84} t={t} color={BLUE} />
      ))}
    </div>
  </ThumbFrame>
);
