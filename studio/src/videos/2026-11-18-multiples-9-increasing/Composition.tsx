import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { interpolate } from 'remotion';
import {
  AMB, BLUE, Card, Chime, ChoiceRow, DT, ERR, Fx, GREY, GRN, MarkIcon, OK, Rw, SLUG, Strike, TICK, Tag, VIO, Vis, W, X,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Frame (scene-relative) where `phrase` starts in line i's spoken text (position estimated from its character offset). */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const txt = l.text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = txt.toLowerCase().indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * (0.05 + 0.88 * (k / txt.length))) + off;
};

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const g = (s: string | number) => tc(GRN, s);
const am = (s: string | number) => tc(AMB, s);
const vi = (s: string | number) => tc(VIO, s);

// ---------- shared figure: the staircase ----------
type StairProps = {
  cx: number; base: number; d: string[]; w?: number; h?: number; size?: number; gap?: number; step?: number; down?: boolean;
  color?: string | string[]; start?: number | number[]; end?: number; border?: string; glow?: [number, number, string]; o?: number; dashed?: boolean; bg?: string;
};
const stairX = (cx: number, n: number, i: number, w: number, gap: number) => cx + (i - (n - 1) / 2) * (w + gap);
const Stair: React.FC<StairProps> = ({ cx, base, d, w = 130, h = 150, size = 96, gap = 20, step = 40, down, color = BLUE, start, end, border, glow, o = 1, dashed, bg }) => {
  const f = useCurrentFrame();
  const n = d.length;
  const gl = glow && f >= glow[0] && f < glow[1] ? glow[2] : undefined;
  return (
    <>
      {d.map((t, i) => (
        <DT key={i} x={stairX(cx, n, i, w, gap)} y={down ? base + i * step : base - i * step} w={w} h={h} size={size} t={t}
          color={Array.isArray(color) ? color[i] : color} start={Array.isArray(start) ? start[i] : start} end={end} border={border} glow={gl} o={o} dashed={dashed} bg={bg} />
      ))}
    </>
  );
};

/** A set of digits in a coloured rounded box: left edge x, centre y. */
const SetChip: React.FC<{ x: number; y: number; d: string[]; color: string; start?: number; end?: number; o?: number; strike?: number; tail?: string; size?: number; dashed?: boolean }> = ({ x, y, d, color, start, end, o = 1, strike, tail, size = 44, dashed }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  const s = strike === undefined ? 0 : ease(f, strike, 12);
  if (a < 0.002) return null;
  const tw = size + 12;
  const th = size + 20;
  const width = d.length * (tw + 6) - 6 + 20 + (tail ? tw + 14 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y - th / 2 - 10, width, height: th + 20, boxSizing: 'border-box', padding: 10, display: 'flex', gap: 6, alignItems: 'center', borderRadius: 18, background: dashed ? 'rgba(239,67,67,0.06)' : `${color}26`, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: a, whiteSpace: 'nowrap' }}>
      {d.map((t, i) => (
        <div key={i} style={{ width: tw, height: th, borderRadius: 12, background: '#fff', color: BLUE, fontSize: size, fontWeight: 900, lineHeight: `${th}px`, textAlign: 'center' }}>{t}</div>
      ))}
      {tail && <div style={{ marginLeft: 8, width: tw, height: th, borderRadius: 12, background: '#fff', color: BLUE, fontSize: size, fontWeight: 900, lineHeight: `${th}px`, textAlign: 'center', border: `3px dashed ${AMB}`, boxSizing: 'border-box' }}>{tail}</div>}
      {s > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 6, marginTop: -3, width: `calc(${s * 100}% + 16px)`, background: ERR, borderRadius: 3 }} />}
    </div>
  );
};

const Blur: React.FC<{ px?: number; children: React.ReactNode }> = ({ px = 3, children }) => <div style={{ position: 'absolute', inset: 0, filter: `blur(${px}px)` }}>{children}</div>;

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number; br?: boolean; falling?: boolean }> = ({ a = 1e9, b: bb = 1e9, c = 1e9, br, falling }) =>
  falling ? (
    <>
      How many four-digit multiples of 9 have digits that fall from left to right, like 9640?
    </>
  ) : (
    <>
      How many <Mark on={a}>four-digit</Mark> <Mark on={bb}>multiples of 9</Mark> have digits that <Mark on={c}>increase from left to right</Mark>, like 1357?
    </>
  );

const QCard: React.FC<{ marks?: { a?: number; b?: number; c?: number } }> = ({ marks = {} }) => (
  <Card x={120} y={130} w={1680} start={-99} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt {...marks} />
  </Card>
);
const QStrip: React.FC = () => (
  <Card x={260} y={130} w={1400} start={-99} style={{ padding: '14px 36px', textAlign: 'center', fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt />
  </Card>
);

// ---------- intro ----------
const MultTag: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start }) => (
  <Tag x={x} y={y} c start={start ?? -99} color={GRN} size={40}>multiple of 9</Tag>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = wf(scene, 0, 'four digits');
  const l5 = wf(scene, 0, 'five');
  const hot4 = f >= l4 && f < l5;
  const hot5 = f >= l5;
  return (
    <Bg>
      <Card x={100} y={140} w={640} start={-99} style={{ padding: '14px 30px', fontSize: 56, fontWeight: 900, height: 104 }}>Rising digits</Card>
      <Stair cx={600} base={218} d={['', '', '', '']} w={46} h={52} gap={6} step={11} size={30} dashed border="#c4cad6" />
      <Stair cx={560} base={640} d={['?', '?', '?', '?']} w={110} h={130} gap={14} step={36} size={84} glow={[l4, l5, 'rgba(60,131,246,0.35)']} border={BLUE} dashed />
      <Stair cx={1360} base={640} d={['?', '?', '?', '?', '?']} w={110} h={130} gap={14} step={36} size={84} glow={[l5, 1e9, 'rgba(60,131,246,0.35)']} border={BLUE} dashed />
      <MultTag x={560} y={742} start={wf(scene, 0, 'multiples')} />
      <MultTag x={1360} y={742} start={wf(scene, 0, 'multiples')} />
      <Tag x={560} y={380} c start={l4} color={BLUE} size={48}>4 digits</Tag>
      <Tag x={1360} y={340} c start={l5} color={BLUE} size={48}>5 digits</Tag>
      <Fx start={4} style={{ position: 'absolute', left: 960, top: 520, transform: 'translate(-50%,-50%)', fontSize: 190, fontWeight: 900, color: VIO }}>?</Fx>
    </Bg>
  );
};

// ---------- question ----------
const QStair: React.FC<{ start?: number; stagger?: number }> = ({ start = -99, stagger = 8 }) => (
  <Stair cx={960} base={650} d={['1', '3', '5', '7']} start={[start, start + stagger, start + 2 * stagger, start + 3 * stagger]} />
);
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard marks={{ a: wf(scene, 1, 'four-digit'), b: wf(scene, 1, 'multiples'), c: wf(scene, 1, 'increase') }} />
      <ChoiceRow cx={960} y={345} size={52} pulse={[wf(scene, 2, 'three'), wf(scene, 2, 'eleven'), wf(scene, 2, 'twelve'), wf(scene, 2, 'fourteen'), wf(scene, 2, 'fifteen')]} />
      <QStair start={wf(scene, 1, 'like one')} stagger={18} />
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
  const BASE = 530;
  const x = (i: number) => stairX(960, 4, i, 130, 20);
  const grey = p > 0.5;
  return (
    <Bg>
      <QStrip />
      {[0, 1, 3].map((i) => (
        <DT key={i} x={x(i)} y={BASE - i * 40} w={130} h={150} size={96} t={['1', '3', '5', '7'][i]} />
      ))}
      {/* repeat: the 5 drops to the 3's step and greys */}
      <DT x={x(2)} y={interpolate(p, [0, 1], [BASE - 80, BASE - 40])} w={130} h={150} size={96} t={grey ? '3' : '5'} color={grey ? GREY : BLUE} bg={grey ? '#eceef3' : '#fff'} />
      <MarkIcon ok={false} x={x(2) - 32} y={BASE + 48} start={rep + 28} size={64} />
      <Tag x={x(2)} y={BASE + 124} c start={rep + 20} color={ERR} size={40}>no repeats</Tag>
      <DT x={x(0) - 190} y={interpolate(z, [0, 1], [BASE + 140, BASE + 40])} w={130} h={150} size={96} t="0" color={GREY} bg="#eceef3" o={z} />
      <div style={{ position: 'absolute', left: x(0) - 190 - 80, top: BASE + 37, width: 160 * ease(f, zero + 30, 12), height: 6, background: ERR, borderRadius: 3 }} />
      <Tag x={x(0) - 190} y={BASE + 130} c start={zero + 40} color={ERR} size={40}>no zero</Tag>
      <Card x={160} y={742} w={1600} start={wf(scene, 1, 'A number')} color={GRN} style={{ textAlign: 'center', fontSize: 42, fontWeight: 800, padding: '12px 20px' }}>
        multiple of 9 when its digits add to a multiple of 9
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt />
    </Card>
    <ChoiceRow cx={700} y={470} size={46} starts={4} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: sets ----------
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
  // L0: four loose tiles (spoken order six, one, nine, two)
  const t0 = wf(scene, 0, 'six, one, nine, two');
  const loose: [string, number, number][] = [['6', 640, 450], ['1', 830, 520], ['9', 1050, 440], ['2', 1250, 520]];
  const target = (d: string) => ({ '1': 0, '2': 1, '6': 2, '9': 3 } as Record<string, number>)[d];
  const slide = ease(f, wf(scene, 1, 'Only one order'), 26);
  const SB = 500;
  const lit = slide > 0.99;
  return (
    <Bg>
      <Vis b={l(2, 0)}>
        {loose.map(([d, x, y], k) => {
          const i = target(d);
          const tx = stairX(960, 4, i, 130, 20);
          const ty = SB - i * 40;
          return <DT key={d} x={x + (tx - x) * slide} y={y + (ty - y) * slide} t={d} start={t0 + k * 11} glow={lit ? 'rgba(12,194,129,0.45)' : undefined} border={lit ? GRN : undefined} />;
        })}
        <Fx start={wf(scene, 1, 'one two six nine')} style={{ position: 'absolute', left: 960, top: 620, transform: 'translate(-50%,0)', fontSize: 92, fontWeight: 900, color: GRN }}>1269</Fx>
        <Tag x={960} y={735} c start={wf(scene, 1, 'So each set')} color={GRN} size={40}>1 set → exactly 1 number</Tag>
        <Blur>
          {[0, 1, 2].map((r) => (
            <SetChip key={r} x={1440} y={340 + r * 100} d={['', '', '', '']} color={GREY} start={wf(scene, 1, 'Only one order', 12 + r * 8)} o={0.55} />
          ))}
        </Blur>
      </Vis>
      <Vis a={l(2, 0.0)} b={l(3, 0)}>
        <Stair cx={400} base={400} d={['1', '2', '3', '4']} w={70} h={80} size={50} gap={8} step={20} start={wf(scene, 2, 'smallest')} />
        <Rw x={680} y={380} gap={24}>
          <X tex={`${b(1)} + ${b(2)} + ${b(3)} + ${b(4)}`} size={72} start={wf(scene, 2, 'one plus')} />
          <X tex="= 10" size={72} start={wf(scene, 2, 'ten.')} />
        </Rw>
        <Stair cx={400} base={640} d={['6', '7', '8', '9']} w={70} h={80} size={50} gap={8} step={20} start={wf(scene, 2, 'biggest')} />
        <Rw x={680} y={620} gap={24}>
          <X tex={`${b(6)} + ${b(7)} + ${b(8)} + ${b(9)}`} size={72} start={wf(scene, 2, 'six plus')} />
          <X tex="= 30" size={72} start={wf(scene, 2, 'thirty')} />
        </Rw>
      </Vis>
      <Vis a={l(3, 0)}>
        <NumLine lo={10} hi={30} y={540} start={l(3, 0.05)} />
        <Fx start={wf(scene, 3, 'from ten')} style={{ position: 'absolute', left: 260, top: 575, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 800 }}>10</Fx>
        <Fx start={wf(scene, 3, 'to thirty')} style={{ position: 'absolute', left: 1660, top: 575, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 800 }}>30</Fx>
        <Marker x={260 + (8 / 20) * 1400} y={430} v="18" at={wf(scene, 3, 'eighteen')} color={GRN} />
        <Marker x={260 + (17 / 20) * 1400} y={430} v="27" at={wf(scene, 3, 'twenty-seven')} color={VIO} />
      </Vis>
    </Bg>
  );
};

// ---------- list18 ----------
const RY = (i: number) => 265 + 100 * i;
const SX0 = 600;
const SPITCH = 290;
const GROUPS: { big: string; add: string; sets: string[][]; phrases: string[] }[] = [
  { big: '9', add: '9', sets: [['1', '2', '6'], ['1', '3', '5'], ['2', '3', '4']], phrases: ['One, two, six', 'One, three, five', 'Two, three, four'] },
  { big: '8', add: '10', sets: [['1', '2', '7'], ['1', '3', '6'], ['1', '4', '5'], ['2', '3', '5']], phrases: ['One, two, seven', 'One, three, six', 'One, four, five', 'Two, three, five'] },
  { big: '7', add: '11', sets: [['1', '4', '6'], ['2', '3', '6'], ['2', '4', '5']], phrases: ['One, four, six', 'Two, three, six', 'Two, four, five'] },
  { big: '6', add: '12', sets: [['3', '4', '5']], phrases: ['Only three'] },
];
const List18: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const counts = ['3', '4', '3', '1'];
  const cAt = [wf(scene, 6, 'Three plus'), wf(scene, 6, 'four plus'), wf(scene, 6, 'three plus one'), wf(scene, 6, 'one:')];
  return (
    <Bg>
      <Fx start={wf(scene, 0, 'Sum eighteen')} style={{ position: 'absolute', left: 110, top: 160, fontSize: 48, fontWeight: 800 }}>
        Sum <span style={{ color: GRN }}>18</span>, biggest digit first
      </Fx>
      {GROUPS.map((gp, r) => {
        const li = r + 1;
        return (
          <div key={r}>
            <DT x={150} y={RY(r)} w={84} h={90} size={58} t={gp.big} start={wf(scene, li, 'Biggest digit')} glow="rgba(60,131,246,0.3)" />
            <Fx start={wf(scene, li, r === 0 ? 'the other' : 'the others')} style={{ position: 'absolute', left: 215, top: RY(r) - 28, fontSize: 40, fontWeight: 800, color: C.ink }}>
              others add to {gp.add}
            </Fx>
            {gp.sets.map((s, k) => (
              <SetChip key={k} x={SX0 + k * SPITCH} y={RY(r)} d={[...s, gp.big]} color={GRN} start={wf(scene, li, gp.phrases[k])} />
            ))}
            <Fx start={cAt[r]} style={{ position: 'absolute', left: 1790, top: RY(r) - 40, fontSize: 64, fontWeight: 900, color: GRN }}>{counts[r]}</Fx>
          </div>
        );
      })}
      {/* biggest digit 5: too small */}
      <DT x={150} y={RY(4)} w={84} h={90} size={58} t="5" start={wf(scene, 5, 'Biggest digit five')} color={GREY} />
      <Rw x={SX0} y={RY(4)}>
        <X tex={`5 + 4 + 3 + 2 = 14`} size={60} color={GREY} start={wf(scene, 5, 'Five plus four')} />
      </Rw>
      <Tag x={1250} y={RY(4) - 32} start={wf(scene, 5, 'Too small')} color={ERR} size={40}>too small</Tag>
      <Rw x={960} y={775} c gap={22}>
        <X tex={`${g(3)} + ${g(4)} + ${g(3)} + ${g(1)}`} size={68} start={l6(scene)} />
        <X tex={`= ${g(11)}`} size={68} start={wf(scene, 6, 'eleven')} />
      </Rw>
      <Chime at={wf(scene, 6, 'eleven') + 12} />
    </Bg>
  );
};
const l6 = (s: Scene) => wf(s, 6, 'Three plus');

// ---------- list27 ----------
const GRP27 = [['8', '7', '3'], ['8', '6', '4'], ['7', '6', '5']];
const PUR = [['3', '7', '8', '9'], ['4', '6', '8', '9'], ['5', '6', '7', '9']];
const List27: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const ans = wf(scene, 3, 'fourteen');
  const sortAt = wf(scene, 2, 'Three sets');
  const ends = [wf(scene, 2, 'three seven'), wf(scene, 2, 'four six'), wf(scene, 2, 'five six')];
  const sx = [420, 960, 1500];
  const doneAt = l(3, 0.78);
  return (
    <Bg>
      <Fx start={2} style={{ position: 'absolute', left: 100, top: 150 }}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>11 sets</span>
      </Fx>
      <Fx start={wf(scene, 0, 'Now')} style={{ position: 'absolute', left: 460, top: 152, fontSize: 48, fontWeight: 800 }}>
        Sum <span style={{ color: VIO }}>27</span>
      </Fx>
      <Vis b={sortAt}>
        <Rw x={780} y={300} c>
          <X tex="8 + 7 + 6 + 5 = 26" size={68} color={GREY} start={wf(scene, 0, 'the best is')} />
        </Rw>
        <Tag x={1370} y={268} start={wf(scene, 0, 'Too small')} color={ERR} size={40}>too small</Tag>
      </Vis>
      <Vis a={l(1, 0)} b={sortAt}>
        <Fx start={wf(scene, 1, 'the other three')} style={{ position: 'absolute', left: 120, top: 380, fontSize: 44, fontWeight: 800 }}>
          others add to <span style={{ color: VIO }}>18</span>
        </Fx>
        <DT x={1500} y={500} w={96} h={110} size={72} t="9" start={wf(scene, 1, 'nine is in')} glow="rgba(139,92,246,0.35)" />
        {GRP27.map((s, k) => (
          <SetChip key={k} x={150 + k * 450} y={500} d={s} color={VIO} start={wf(scene, 1, ['Eight, seven', 'Eight, six', 'Seven, six'][k])} size={52} />
        ))}
      </Vis>
      {PUR.map((d, k) => (
        <div key={k}>
          <Stair cx={sx[k]} base={620} d={d} w={84} h={96} size={62} gap={8} step={24} color={BLUE} border={VIO} start={ends[k]} />
          <Fx start={ends[k] + 6} style={{ position: 'absolute', left: sx[k], top: 715, transform: 'translateX(-50%)', fontSize: 62, fontWeight: 900, color: VIO }}>{d.join('')}</Fx>
        </div>
      ))}
      <Vis a={l(3, 0)}>
        {f >= ans && <Confetti x={960} y={330} start={ans} seed={5} />}
        <Rw x={960} y={310} c gap={20}>
          <X tex={`${g(11)} + ${vi(3)}`} size={80} start={wf(scene, 3, 'Eleven plus')} />
          <X tex={`= ${tc(OK, 14)}`} size={80} start={ans} />
        </Rw>
        <ChoiceRow cx={960} y={395} size={46} lit={3} litAt={doneAt} />
      </Vis>
      <Chime at={doneAt} />
    </Bg>
  );
};

// ---------- Solution 2, top ----------
const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const stairOut = l(2, 0);
  const sx = [420, 960, 1500];
  const MD: { d: string[]; cuts: [number, string][]; phrase: string; split: string; sp: string }[] = [
    { d: ['3', '7', '8', '9'], cuts: [[0, '3']], phrase: 'Three from the six', split: '3', sp: 'Three from' },
    { d: ['4', '6', '8', '9'], cuts: [[0, '2'], [1, '1']], phrase: 'Two and one', split: '2 + 1', sp: 'Two and one' },
    { d: ['5', '6', '7', '9'], cuts: [[0, '1'], [1, '1'], [2, '1']], phrase: 'One, one, one', split: '1 + 1 + 1', sp: 'One, one, one' },
  ];
  return (
    <Bg>
      <Vis b={stairOut}>
        <Stair cx={560} base={560} d={['6', '7', '8', '9']} start={wf(scene, 0, 'six seven eight nine')} />
        <Tag x={560} y={680} c start={wf(scene, 0, 'thirty')} color={BLUE} size={48}>sum 30</Tag>
        <Rw x={1380} y={330} c><X tex={`${b(30)} - ${vi(27)} = ${am(3)}`} size={80} start={wf(scene, 1, 'For twenty-seven')} /></Rw>
        <Tag x={1380} y={430} c start={wf(scene, 1, 'take away')} color={AMB} size={50}>take 3</Tag>
        <Card x={1010} y={520} w={760} start={wf(scene, 1, 'Never take')} style={{ fontSize: 40, fontWeight: 800, textAlign: 'center' }}>
          never take more from a digit than from the one on its left
        </Card>
      </Vis>
      {MD.map((m, k) => (
        <div key={k}>
          <Stair cx={sx[k]} base={640} d={m.d} w={84} h={96} size={62} gap={8} step={24} color={BLUE} border={VIO} start={wf(scene, 2, m.phrase)} />
          {m.cuts.map(([i, n]) => (
            <Fx key={i} start={wf(scene, 2, m.phrase, 10 + i * 10)} style={{ position: 'absolute', left: stairX(sx[k], 4, i, 84, 8) - 42, top: 640 - i * 24 - 48 - 78, width: 84, height: 50, border: `4px dashed ${AMB}`, borderRadius: 12, boxSizing: 'border-box', color: AMB, fontSize: 38, fontWeight: 900, textAlign: 'center', lineHeight: '42px' }}>
              −{n}
            </Fx>
          ))}
          <Fx start={wf(scene, 2, m.phrase, 22)} style={{ position: 'absolute', left: sx[k], top: 715, transform: 'translateX(-50%)', fontSize: 62, fontWeight: 900, color: VIO }}>{m.d.join('')}</Fx>
          <Fx start={wf(scene, 3, 'Three ways') + k * 14} style={{ position: 'absolute', left: sx[k], top: 345, transform: 'translateX(-50%)', fontSize: 62, fontWeight: 900, color: AMB, background: '#fff', border: `5px solid ${AMB}`, borderRadius: 22, padding: '2px 28px' }}>{m.split}</Fx>
        </div>
      ))}
      <Fx start={wf(scene, 3, 'Three ways')} style={{ position: 'absolute', left: 960, top: 240, transform: 'translateX(-50%)', fontSize: 58, fontWeight: 900 }}>3 ways to split 3</Fx>
    </Bg>
  );
};

// ---------- Solution 2, bottom ----------
const BX = 560;
const BB = 700;
const Blocks: React.FC<{ n: number; i: number; start: number; end?: number; cx?: number }> = ({ n, i, start, end, cx = BX }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.002) return null;
  const x = stairX(cx, 4, i, 130, 20);
  const top = BB - i * 40 - 75;
  return (
    <>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: x - 50, top: top - 6 - (k + 1) * 38, width: 100, height: 32, borderRadius: 8, background: AMB, opacity: o * ease(f, start + k * 4, 8) }} />
      ))}
    </>
  );
};
const Chips: React.FC<{ y: number; items: string[]; starts: number[]; x0?: number }> = ({ y, items, starts, x0 = 200 }) => {
  let x = x0;
  return (
    <>
      {items.map((s, i) => {
        const w = s.length * 34 + 64;
        const left = x;
        x += w + 24;
        return (
          <Fx key={i} start={starts[i]} style={{ position: 'absolute', left, top: y - 36, width: w, textAlign: 'center', background: `${GRN}26`, border: `4px solid ${GRN}`, borderRadius: 20, fontSize: 54, fontWeight: 900, color: C.ink, lineHeight: '64px' }}>{s}</Fx>
        );
      })}
    </>
  );
};
const Bottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const cap = (BB - 3 * 40 - 75) - 6 - 5 * 38;
  const dig = (a: number, c: string, bb: string) => (f >= a ? bb : c);
  const swap = wf(scene, 3, 'turns');
  return (
    <Bg>
      <Vis b={l(6, 0)}>
        <Vis b={l(4, 0)}>
          <Stair cx={BX} base={BB} d={['1', '2', '3', '4'].map((d, i) => dig(swap, d, ['1', '4', '5', '8'][i]))} start={wf(scene, 0, 'one two three four')} border={f >= swap ? GRN : undefined} />
          <Fx start={wf(scene, 0, 'Its sum')} end={l(1, 0)} style={{ position: 'absolute', left: BX, top: 300, transform: 'translateX(-50%)' }}>
            <span style={{ background: BLUE, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>sum 10</span>
          </Fx>
          {/* L0: 18 - 10 = 8 and the 8 waiting blocks */}
          <Vis b={l(1, 0)}>
            <Rw x={1420} y={340} c><X tex={`${g(18)} - ${b(10)} = ${am(8)}`} size={76} start={wf(scene, 0, 'For eighteen')} /></Rw>
            <Fx start={wf(scene, 0, 'We add')} style={{ position: 'absolute', left: 1420, top: 410, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB, whiteSpace: 'nowrap' }}>8 extra steps</Fx>
            {Array.from({ length: 8 }, (_, k) => (
              <Fx key={k} start={wf(scene, 0, 'eight extra') + k * 3} style={{ position: 'absolute', left: 1220 + (k % 4) * 110, top: 500 + Math.floor(k / 4) * 46, width: 100, height: 32, borderRadius: 8, background: AMB }}>{null}</Fx>
            ))}
          </Vis>
          {/* L1: stacks never shrink left to right */}
          <Blocks i={1} n={1} start={wf(scene, 1, 'Each digit')} end={l(3, 0)} />
          <Blocks i={2} n={2} start={wf(scene, 1, 'Each digit', 8)} end={l(3, 0)} />
          <Blocks i={3} n={5} start={wf(scene, 1, 'Each digit', 16)} end={l(3, 0)} />
          <Vis a={l(1, 0.1)} b={l(2, 0)}>
            <Card x={1000} y={350} w={820} start={wf(scene, 1, 'a digit never')} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>never fewer extras than the digit to its left</Card>
          </Vis>
          {/* L2: cap at 9 */}
          <Vis a={l(2, 0)} b={l(3, 0)}>
            <Rw x={1420} y={350} c><X tex={`${b(4)} + ${am(5)} = 9`} size={84} start={wf(scene, 2, 'And four plus')} /></Rw>
            <Fx start={wf(scene, 2, 'so no digit')} style={{ position: 'absolute', left: 1420, top: 430, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB, whiteSpace: 'nowrap' }}>at most 5 extras</Fx>
          </Vis>
          <Fx start={wf(scene, 2, 'And four')} end={l(3, 0)} style={{ position: 'absolute', left: stairX(BX, 4, 3, 130, 20) + 90, top: cap - 26, fontSize: 48, fontWeight: 900, color: ERR }}>9</Fx>
          <Fx start={wf(scene, 2, 'And four')} end={l(3, 0)} style={{ position: 'absolute', left: 190, top: cap - 3, width: 840, height: 0, borderTop: `6px dashed ${ERR}` }}>{null}</Fx>
        </Vis>
        {/* L3: 4, 2, 2 -> 1458 */}
        <Vis a={l(3, 0)} b={l(4, 0)}>
          {[['4', 'Four, two, two', 0], ['2', 'Four, two, two', 1], ['2', 'Four, two, two', 2]].map(([n, ph, k], j) => (
            <Fx key={j} start={wf(scene, 3, ph as string, 8 + (k as number) * 14)} style={{ position: 'absolute', left: 1130 + (2 - (k as number)) * 150, top: 330, width: 120, textAlign: 'center', background: '#fff', border: `5px solid ${AMB}`, borderRadius: 20, fontSize: 68, fontWeight: 900, color: AMB }}>{n}</Fx>
          ))}
          <Blocks i={1} n={2} start={swap} />
          <Blocks i={2} n={2} start={swap} />
          <Blocks i={3} n={4} start={swap} />
          <Fx start={wf(scene, 3, 'one four five eight')} style={{ position: 'absolute', left: 1420, top: 470, transform: 'translateX(-50%)', fontSize: 100, fontWeight: 900, color: OK }}>1458</Fx>
        </Vis>
        {/* L4-L5: the 11 splits */}
        <Vis a={l(4, 0)}>
          <Fx start={wf(scene, 4, 'Splits of')} style={{ position: 'absolute', left: 200, top: 230, fontSize: 46, fontWeight: 800 }}>splits of <span style={{ color: AMB }}>8</span>, nothing over 5</Fx>
          <Chips y={360} items={['5+3', '4+4', '5+2+1', '4+3+1', '4+2+2', '3+3+2']} starts={['five three', 'four four', 'five two one', 'four three one', 'four two two', 'three three two'].map((p) => wf(scene, 4, p))} x0={170} />
          <Chips y={500} items={['5+1+1+1', '4+2+1+1', '3+3+1+1', '3+2+2+1', '2+2+2+2']} starts={['five one one one', 'four two one one', 'three three one one', 'three two two one', 'two two two two'].map((p) => wf(scene, 5, p))} x0={170} />
          <Fx start={wf(scene, 5, 'Eleven sets')} style={{ position: 'absolute', left: 960, top: 600, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>11 sets</Fx>
        </Vis>
      </Vis>
      {/* L6: near the ends */}
      <Vis a={l(6, 0)}>
        <Stair cx={480} base={600} d={['1', '2', '3', '4']} w={100} h={116} size={70} gap={14} step={30} start={l(6, 0.02)} glow={[wf(scene, 6, 'smallest'), wf(scene, 6, 'biggest'), 'rgba(245,159,10,0.45)']} />
        <Stair cx={1440} base={600} d={['6', '7', '8', '9']} w={100} h={116} size={70} gap={14} step={30} start={l(6, 0.02)} glow={[wf(scene, 6, 'biggest'), 1e9, 'rgba(245,159,10,0.45)']} />
        <Fx start={wf(scene, 6, 'smallest')} style={{ position: 'absolute', left: 480, top: 700, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB }}>smallest</Fx>
        <Fx start={wf(scene, 6, 'biggest')} style={{ position: 'absolute', left: 1440, top: 700, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, color: AMB }}>biggest</Fx>
        <Fx start={wf(scene, 6, 'When the sum')} style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', fontSize: 58, fontWeight: 900 }}>sum close to the smallest or the biggest</Fx>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const L0 = [l(0, 0), l(1, 0), l(2, 0), l(3, 0), 1e9];
  const hot = (i: number) => {
    const idx = [0, 1, 2, 4][i];
    return { idx, a: L0[i], e: i < 3 ? L0[i + 1] : 1e9 };
  };
  const cur = f < l(1, 0) ? 0 : f < l(2, 0) ? 1 : f < l(3, 0) ? 2 : 3;
  const vals = ['3', '11', '12', '14', '15'];
  const dimG = cur === 0 ? 0.3 : 1;
  const dimP = cur === 1 ? 0.3 : 1;
  const chipP = (k: number, ghost: boolean) => (
    <SetChip key={k} x={1520 - 120} y={450 + k * 80} d={PUR[k]} color={VIO} start={wf(scene, 0, 'Choice A') + 6} o={dimP} dashed={ghost} size={40} />
  );
  return (
    <Bg>
      {vals.map((v, i) => {
        const active = [0, 1, 2, 4][cur] === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 110, top: 200 + i * 112, width: 250, background: active ? 'rgba(239,67,67,0.10)' : C.card, outline: active ? `4px solid ${ERR}` : undefined, borderRadius: 18, padding: '8px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 3 ? 0.45 : 1, display: 'flex', alignItems: 'center' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
            {i === 3 && <span style={{ marginLeft: 'auto', color: OK, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
      {/* green and purple groups */}
      <div style={{ opacity: dimG }}>
        <Fx start={wf(scene, 0, 'Choice A')} style={{ position: 'absolute', left: 560, top: 215, background: GRN, color: '#fff', borderRadius: 24, padding: '8px 34px', fontSize: 54, fontWeight: 900 }}>sum 18</Fx>
        <Fx start={wf(scene, 1, 'eleven')} style={{ position: 'absolute', left: 580, top: 310, fontSize: 70, fontWeight: 900, color: GRN }}>11 sets</Fx>
      </div>
      <div style={{ opacity: dimP }}>
        <Fx start={wf(scene, 0, 'Choice A')} style={{ position: 'absolute', left: 1280, top: 215, background: VIO, color: '#fff', borderRadius: 24, padding: '8px 34px', fontSize: 54, fontWeight: 900 }}>sum 27</Fx>
        <Fx start={wf(scene, 0, 'Choice A, three')} style={{ position: 'absolute', left: 1320, top: 310, fontSize: 70, fontWeight: 900, color: VIO }}>3 sets</Fx>
      </div>
      {[0, 1, 2].map((k) => (
        <SetChip key={k} x={1290} y={525 + k * 78} d={PUR[k]} color={VIO} start={wf(scene, 0, 'three') + 4 + k * 4} o={dimP * (k > 0 && cur === 2 ? 0 : 1)} size={40} />
      ))}
      {[1, 2].map((k) => (
        <SetChip key={'g' + k} x={1290} y={525 + k * 78} d={PUR[k]} color={ERR} dashed start={wf(scene, 2, 'then stopped') - 40 + k * 10} end={l(3, 0)} size={40} />
      ))}
      {[1, 2].map((k) => (
        <SetChip key={'p' + k} x={1290} y={525 + k * 78} d={PUR[k]} color={VIO} start={l(3, 0)} size={40} />
      ))}
      <Tag x={700} y={400} start={wf(scene, 0, 'Eighteen is')} end={l(1, 0)} color={ERR} size={42}>forgot 18</Tag>
      <Tag x={1330} y={400} start={wf(scene, 1, 'The three big')} end={l(2, 0)} color={ERR} size={42}>forgot 27</Tag>
      <Fx start={wf(scene, 2, 'Choice C') + 20} end={l(3, 0)} style={{ position: 'absolute', left: 1030, top: 640, fontSize: 40, fontWeight: 800, color: ERR }}>missed</Fx>
      {/* C and E sums */}
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <Rw x={1000} y={770} c><X tex={`${g(11)} + 1`} size={76} start={wf(scene, 2, 'eleven plus')} /></Rw>
      </Vis>
      <Vis a={l(3, 0)}>
        <SetChip x={1290} y={525 + 3 * 78} d={['5', '5', '8', '9']} color={ERR} start={wf(scene, 3, 'five five eight')} strike={wf(scene, 3, "doesn't rise", -6)} size={40} />
        <Tag x={1570} y={525 + 3 * 78 - 28} start={wf(scene, 3, 'A repeated')} color={ERR} size={36}>5 repeats</Tag>
        <Rw x={1000} y={770} c><X tex={`${g(11)} + 4`} size={76} start={wf(scene, 3, 'eleven plus')} /></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const t = wf(scene, 0, 'nine, six, four, zero');
  return (
    <Bg>
      <Card x={260} y={130} w={1400} start={-99} style={{ padding: '18px 36px', textAlign: 'center', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
        <Prompt falling />
      </Card>
      <Stair cx={960} base={430} d={['9', '6', '4', '0']} down start={[t, t + 14, t + 28, t + 42]} />
      <Tag x={960} y={730} c start={l(0, 0.5)} color={VIO} size={46}>this time the digits fall</Tag>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt falling />
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const BLUE_SETS = [['1', '2', '6'], ['1', '3', '5'], ['2', '3', '4']];
const SETS18 = [['1', '8', '9'], ['2', '7', '9'], ['3', '6', '9'], ['3', '7', '8'], ['4', '5', '9'], ['4', '6', '8'], ['5', '6', '7']];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const flip = ease(f, wf(scene, 0, 'flip'), 22);
  const zAt = wf(scene, 0, 'sit at the end');
  const ans = wf(scene, 4, 'twenty-four');
  const x = (i: number) => stairX(660, 3, i, 130, 20);
  const doneAt = l(4, 0.8);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Stair cx={660} base={400} d={['9', '6', '2']} down start={4} />
        <DT x={stairX(660, 3, 2, 130, 20) + 150} y={400 + 3 * 40} t="0" start={zAt} end={wf(scene, 0, 'Without a')} glow="rgba(245,159,10,0.4)" />
        <DT x={stairX(660, 3, 2, 130, 20) + 150} y={400 + 3 * 40} t="1" start={wf(scene, 0, 'Without a') + 4} />
        <Fx start={wf(scene, 0, 'Without a')} style={{ position: 'absolute', left: 1260, top: 280, fontSize: 90, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>
          {flip < 0.5 ? '1269' : '9621'}
        </Fx>
        <Fx start={wf(scene, 0, 'Fourteen')} style={{ position: 'absolute', left: 1330, top: 410, background: OK, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 64, fontWeight: 900 }}>14</Fx>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Rw x={960} y={310} c><X tex={`0 + 1 + 2 + 3 = ${b(6)}`} size={76} start={wf(scene, 1, 'With a zero')} /></Rw>
        <Rw x={960} y={470} c><X tex={`9 + 8 + 7 = ${b(24)}`} size={76} start={wf(scene, 1, 'The biggest')} /></Rw>
      </Vis>
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <NumLine lo={6} hi={24} y={700} start={l(2, 0.02)} x0={300} x1={1620} />
        <Fx start={l(2, 0.05)} style={{ position: 'absolute', left: 300, top: 735, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800 }}>6</Fx>
        <Fx start={l(2, 0.05)} style={{ position: 'absolute', left: 1620, top: 735, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800 }}>24</Fx>
        <Marker x={300 + (3 / 18) * 1320} y={615} v="9" at={wf(scene, 2, 'nine or')} color={GRN} />
        <Marker x={300 + (12 / 18) * 1320} y={615} v="18" at={wf(scene, 2, 'eighteen.')} color={VIO} />
      </Vis>
      {/* sets that add to 9 */}
      <Vis a={l(2, 0.1)}>
        <Fx start={wf(scene, 2, 'Nine: one')} style={{ position: 'absolute', left: 110, top: 262, fontSize: 56, fontWeight: 900, color: GRN }}>9</Fx>
        {BLUE_SETS.map((s, k) => (
          <SetChip key={k} x={210 + k * 330} y={290} d={[...s].reverse()} tail="0" color={GRN} start={wf(scene, 2, ['one two six', 'one three five', 'two three four'][k])} size={44} />
        ))}
        <Fx start={wf(scene, 2, 'Three sets')} style={{ position: 'absolute', left: 1230, top: 262, fontSize: 56, fontWeight: 900, color: GRN }}>3 sets</Fx>
      </Vis>
      <Vis a={l(3, 0)}>
        <Fx start={l(3, 0.02)} style={{ position: 'absolute', left: 90, top: 395, fontSize: 56, fontWeight: 900, color: VIO }}>18</Fx>
        {SETS18.map((s, k) => (
          <SetChip key={k} x={210 + (k % 4) * 330} y={k < 4 ? 420 : 530} d={[...s].reverse()} tail="0" color={VIO} start={k === 0 ? wf(scene, 3, 'one eight nine') : k === 1 ? wf(scene, 3, 'two seven nine') : k === 6 ? wf(scene, 3, 'five six seven') : wf(scene, 3, 'and so on', (k - 2) * 12)} size={44} />
        ))}
        <Fx start={wf(scene, 3, 'Seven sets')} style={{ position: 'absolute', left: 1530, top: 500, fontSize: 56, fontWeight: 900, color: VIO }}>7 sets</Fx>
      </Vis>
      <Vis a={l(4, 0)}>
        {f >= ans && <Confetti x={960} y={650} start={ans} seed={9} />}
        <Rw x={900} y={680} c gap={18}>
          <X tex={`${g(14)} + ${b(3)} + ${vi(7)}`} size={84} start={wf(scene, 4, 'Fourteen plus')} />
          <X tex={`= ${tc(OK, 24)}`} size={84} start={ans} />
        </Rw>
      </Vis>
      <Chime at={doneAt} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const NINE = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const out = [0, 1, 5, 8]; // 1 2 6 9 lift out
  const lift = ease(f, wf(scene, 1, 'Leave out'), 24);
  const rx = (i: number) => 447 + 57 + 114 * i;
  const outIdx = (i: number) => out.indexOf(i);
  const leftOver = [2, 3, 4, 6, 7];
  const glow = ease(f, wf(scene, 1, 'The five'), 14);
  return (
    <Bg>
      <Vis b={l(2, 0)}>
      {NINE.map((d, i) => {
        const o = outIdx(i);
        const tx = 560 + o * 114;
        const x = o >= 0 ? rx(i) + (tx - rx(i)) * lift : rx(i);
        const y = o >= 0 ? 330 + 150 * lift : 330;
        return <DT key={d} x={x} y={y} w={100} h={110} size={70} t={d} start={wf(scene, 0, 'one to nine') + i * 6} border={o >= 0 && lift > 0.9 ? GRN : undefined} glow={leftOver.includes(i) && glow > 0.5 ? 'rgba(60,131,246,0.4)' : o >= 0 && lift > 0.9 ? 'rgba(12,194,129,0.4)' : undefined} />;
      })}
      <Fx start={wf(scene, 0, 'add up to')} style={{ position: 'absolute', left: 1500, top: 280, fontSize: 80, fontWeight: 900 }}>= 45</Fx>
      <Tag x={740} y={555} c start={wf(scene, 1, 'a multiple of nine.')} color={GRN} size={42}>multiple of 9</Tag>
      <Fx start={wf(scene, 1, 'The five')} style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>
        45 − <span style={{ color: GRN }}>multiple of 9</span> = multiple of 9
      </Fx>
      </Vis>
      {/* the two staircases return */}
      <Vis a={-1} b={l(1, 0)}>
        <Stair cx={560} base={640} d={['?', '?', '?', '?']} w={96} h={112} gap={12} step={30} size={70} border={BLUE} dashed start={l(0, 0.55)} />
        <Stair cx={1360} base={640} d={['?', '?', '?', '?', '?']} w={96} h={112} gap={12} step={30} size={70} border={BLUE} dashed start={l(0, 0.55)} />
        <Tag x={560} y={440} c start={wf(scene, 0, 'opening')} color={BLUE} size={44}>4 digits</Tag>
        <Tag x={1360} y={410} c start={wf(scene, 0, 'opening')} color={BLUE} size={44}>5 digits</Tag>
      </Vis>
      {/* pairs */}
      <Vis a={l(2, 0)} b={l(3, 0)}>
        <Tag x={560} y={230} c start={wf(scene, 2, 'So the sets')} color={BLUE} size={48}>4 digits</Tag>
        <Tag x={1360} y={230} c start={wf(scene, 2, 'So the sets')} color={BLUE} size={48}>5 digits</Tag>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1={760} x2={1130} y1={340 + k * 100} y2={340 + ((k + 1) % 4) * 100} stroke={VIO} strokeWidth={5} opacity={ease(f, wf(scene, 2, 'pair up') + k * 6, 10)} />
          ))}
        </svg>
        {[0, 1, 2, 3].map((k) => (
          <div key={k}>
            <SetChip x={340} y={340 + k * 100} d={['', '', '', '']} color={BLUE} start={wf(scene, 2, 'So the sets') + k * 4} size={40} />
            <SetChip x={1130} y={340 + k * 100} d={['', '', '', '', '']} color={BLUE} start={wf(scene, 2, 'So the sets') + k * 4} size={40} />
          </div>
        ))}
        <Fx start={wf(scene, 2, 'Fourteen with')} style={{ position: 'absolute', left: 960, top: 705, transform: 'translateX(-50%)', fontSize: 84, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>14 = 14</Fx>
        <Tag x={1450} y={720} start={wf(scene, 2, "It's a tie")} color={VIO} size={56}>It's a tie!</Tag>
      </Vis>
      <Vis a={l(3, 0)}>
        <Card x={200} y={290} w={1520} start={l(3, 0.05)} color={GRN} style={{ textAlign: 'center', fontSize: 62, fontWeight: 900, padding: '40px 40px', lineHeight: 1.35 }}>
          Digits must rise → each set makes one number. Count the sets.
        </Card>
      </Vis>
      <SignOff start={at(scene, 4, 0.1)} text="Happy counting!" />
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
  top: Top,
  bottom: Bottom,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">4 Digits</span>, <span key="b">or <span style={{ color: ERR }}>5</span>?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      {['?', '?', '?', '?'].map((t, i) => (
        <DT key={i} x={330 + (i - 1.5) * 128} y={210 - i * 30} w={112} h={130} size={84} t={t} color={BLUE} border={BLUE} dashed />
      ))}
      {['?', '?', '?', '?', '?'].map((t, i) => (
        <DT key={i} x={330 + (i - 2) * 124} y={460 - i * 30} w={108} h={130} size={84} t={t} color={BLUE} border={BLUE} dashed />
      ))}
      <div style={{ position: 'absolute', left: 330, top: 560, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '0 36px', fontSize: 44, fontWeight: 900, lineHeight: '66px', whiteSpace: 'nowrap' }}>multiples of 9</div>
    </div>
  </ThumbFrame>
);
