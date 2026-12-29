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

export const SLUG = '2026-12-24-juice-tub-two-refills';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const STIR = 'stirred: every row is the same';
const NOW = -99; // "already there when the scene starts"
const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const INK = C.ink;
const JUICE = '#f59f0a';
const JTXT = '#b86e00';
const WATER = '#8fcbf7';
const WTXT = '#2272b4';
const MIX = '#f3d3a0'; // one flat colour: nothing to measure before the pause

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
const W = (t: string, color?: string) => <span style={{ color }}>{t}</span>;
type Part = [string | React.ReactNode, number, string?];
/** Parts on one line, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 64, center, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c = INK], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.86), fontWeight: 800, color: c }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.3 }}>
      {children}
    </div>
  );
};

/** A pill under the bar whose value changes: the last [text, frame] reached is shown. */
const Counter: React.FC<{ x: number; y: number; name: string; vals: [string, number][]; color: string }> = ({ x, y, name, vals, color }) => {
  const f = useCurrentFrame();
  const act = vals.filter(([, a]) => f >= a);
  if (!act.length) return null;
  const [v, a] = act[act.length - 1];
  const bump = a < 0 ? 0 : Math.sin(Math.PI * Math.min(1, (f - a) / 18));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${1 + 0.08 * bump})`, opacity: ease(f, vals[0][1], 8), whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${color}`, color, borderRadius: 999, padding: '6px 34px', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
      {name}: {v}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>
);

/** The tub: one flat mixed colour, no split, no level marks. */
const TubShape: React.FC<{ cx: number; y: number; w: number; h: number }> = ({ cx, y, w, h }) => {
  const a = w / 2, b = w * 0.42, r = 34;
  const body = (t: number) => {
    const k = a - (a - b) * t;
    return `M ${cx - k} ${y + h * t} L ${cx - b} ${y + h - r} Q ${cx - b} ${y + h} ${cx - b + r} ${y + h} L ${cx + b - r} ${y + h} Q ${cx + b} ${y + h} ${cx + b} ${y + h - r} L ${cx + k} ${y + h * t}`;
  };
  return (
    <g>
      <path d={body(0) + ' Z'} fill="#fff" />
      <path d={body(0.1) + ' Z'} fill={MIX} />
      <path d={body(0)} fill="none" stroke="#7d879c" strokeWidth={10} strokeLinejoin="round" />
      <line x1={cx - a - 18} y1={y} x2={cx + a + 18} y2={y} stroke="#7d879c" strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};
const CoolerShape: React.FC<{ cx: number; y: number; w: number; h: number }> = ({ cx, y, w, h }) => (
  <g>
    <path d={`M ${cx - w * 0.28} ${y} Q ${cx - w * 0.28} ${y - 46} ${cx} ${y - 46} Q ${cx + w * 0.28} ${y - 46} ${cx + w * 0.28} ${y}`} fill="none" stroke="#7d879c" strokeWidth={14} />
    <rect x={cx - w / 2 + 14} y={y + 20} width={w - 28} height={h - 20} rx={30} fill={MIX} stroke={VIO} strokeWidth={14} />
    <rect x={cx - w / 2} y={y - 6} width={w} height={44} rx={18} fill={VIO} />
  </g>
);

const Arrow: React.FC<{ d: string; tip: [number, number, number]; p: number; color: string }> = ({ d, tip, p, color }) => (
  <g>
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
    <path d="M -24 -14 L 0 16 L 24 -14" fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${tip[0]} ${tip[1]}) rotate(${tip[2]})`} opacity={p > 0.9 ? 1 : 0} />
  </g>
);

// ---------- the bar of cells (1 square = 1 cup) ----------
type Mixed = { cols: number; rows: number; j: number }; // every row of a mixed bar holds the same juice: j cells
type Times = { show?: number; out1?: number; in1?: number; mix?: number; out2?: number; in2?: number };
type Cell = { k: 'j' | 'w'; a?: [number, number]; b?: [number, number]; born: number; dies: number };
const TUB: [Mixed, Mixed] = [{ cols: 8, rows: 5, j: 3 }, { cols: 10, rows: 4, j: 3 }];
const COOL: [Mixed, Mixed] = [{ cols: 8, rows: 3, j: 2 }, { cols: 6, rows: 4, j: 1 }];

const cellsOf = ([A, B]: [Mixed, Mixed], t: Times, in2Row: number): Cell[] => {
  const { show = NOW, out1 = INF, in1 = INF, mix = INF, out2 = INF, in2 = INF } = t;
  const out: Cell[] = [];
  range(A.rows).forEach((r) => range(A.cols).forEach((c) => out.push({ k: c < A.j ? 'j' : 'w', a: [c, r], born: show, dies: r === A.rows - 1 ? out1 : INF })));
  range(A.cols).forEach((c) => out.push({ k: 'w', a: [c, A.rows - 1], born: in1, dies: INF }));
  if (mix >= INF) return out;
  // stirred: the cups that are left are dealt out again so that every row is the same mix
  let j = 0, w = 0;
  const wr = B.cols - B.j;
  out.filter((c) => c.dies >= INF).forEach((c) => {
    if (c.k === 'j') { c.b = [j % B.j, Math.floor(j / B.j)]; j++; } else { c.b = [B.j + (w % wr), Math.floor(w / wr)]; w++; }
    if (c.b[1] === B.rows - 1) c.dies = out2;
  });
  if (j !== B.j * B.rows || w !== wr * B.rows) throw new Error('the bar does not split into equal rows');
  range(B.cols).forEach((c) => out.push({ k: 'j', b: [c, in2Row], born: in2, dies: INF }));
  return out;
};

type Ring = { g: 0 | 1; c?: number; r: number; w?: number; h?: number; from: number; to?: number; color?: string; dash?: boolean };
const Bar: React.FC<{ v?: [Mixed, Mixed]; t?: Times; cx?: number; y?: number; s?: number; rings?: Ring[]; in2Row?: number }> = ({ v = TUB, t = {}, cx = 450, y = 180, s = 76, rings = [], in2Row = v[1].rows - 1 }) => {
  const f = useCurrentFrame();
  const m = ease(f, t.mix ?? INF, 24);
  const px = (g: 0 | 1, c: number) => cx - (v[g].cols * s) / 2 + c * s;
  return (
    <Svg>
      {cellsOf(v, t, in2Row).map((c, i) => {
        const p = c.a ?? c.b!, q = c.b ?? c.a!;
        const g0: 0 | 1 = c.a ? 0 : 1, g1: 0 | 1 = c.b ? 1 : 0;
        const col = q[0];
        const inn = c.born < 0 ? 1 : ease(f, c.born + col * 1.5, 12);
        const gone = ease(f, c.dies + col, 16);
        const o = inn * (1 - gone);
        if (o <= 0.001) return null;
        const x = px(g0, p[0]) * (1 - m) + px(g1, q[0]) * m;
        const yy = y + (p[1] * (1 - m) + q[1] * m) * s + (1 - inn) * -26 + gone * 90;
        return <rect key={i} x={x + 4} y={yy + 4} width={s - 8} height={s - 8} rx={12} fill={c.k === 'j' ? JUICE : WATER} stroke={c.k === 'j' ? '#d98500' : '#5fa9de'} strokeWidth={3} opacity={o} />;
      })}
      {rings.map((r, i) => f >= r.from && f < (r.to ?? INF) && (
        <rect key={`r${i}`} x={px(r.g, r.c ?? 0) - 3} y={y + r.r * s - 3} width={(r.w ?? v[r.g].cols) * s + 6} height={(r.h ?? 1) * s + 6} rx={16} fill="none" stroke={r.color ?? INK} strokeWidth={8} strokeDasharray={r.dash ? '18 14' : undefined} opacity={ease(f, r.from, 8) * (1 - ease(f, (r.to ?? INF) - 6, 6))} />
      ))}
    </Svg>
  );
};

// ---------- question card, step cards, choices ----------
const QCard: React.FC<{ y?: number; w?: number; ask?: number; cooler?: boolean }> = ({ y = 122, w = 1800, ask = INF, cooler }) => {
  const f = useCurrentFrame();
  const q = 'What fraction of the tub is now juice?';
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.34, ...fadeUp(f, NOW, 8) }}>
      {cooler ? (
        <>A cooler holds 24 cups of juice and water in the ratio <Tex tex="1:3" size={48} />. Ava pours out 8 cups of the mix and adds 8 cups of water. Then she pours out 6 cups of the mix and adds 6 cups of juice. <Mark on={ask}>What fraction is juice now?</Mark></>
      ) : (
        <>A tub holds 40 cups of juice and water in the ratio <Tex tex="3:5" size={48} />. Kai pours out 8 cups of the mix and adds 8 cups of water. Then he pours out 10 cups of the mix and adds 10 cups of juice. {ask < INF ? <Mark on={ask}>{q}</Mark> : q}</>
      )}
    </div>
  );
};

const Step: React.FC<{ x?: number; y: number; n: number; start: number; out: [number, number]; add: [number, number]; juice?: boolean }> = ({ x = 860, y, n, start, out, add, juice }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1000, height: 88, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 30, background: '#fff', borderRadius: 24, padding: '0 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 8) }}>
      <span style={{ width: 64, height: 64, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{n}</span>
      <span style={{ opacity: ease(f, out[1], 8), width: 400 }}>out: {out[0]} cups mix</span>
      <span style={{ opacity: ease(f, add[1], 8), color: juice ? JTXT : WTXT }}>in: {add[0]} cups {juice ? 'juice' : 'water'}</span>
    </div>
  );
};

const CH: [string, string][] = [['9', '40'], ['3', '10'], ['19', '40'], ['1', '2'], ['11', '20']];
const ChoiceRow: React.FC<{ x?: number; y: number; w?: number; gap?: number; pulses?: number[]; red?: [number, number, number][]; greenAt?: number }> = ({ x = 60, y, w = 320, gap = 50, pulses = [], red = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map(([a, b], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const isR = red.some(([k, s, e]) => k === i && f >= s && f < e);
        const isG = i === 2 && f >= greenAt;
        const bg = isG ? OK : isR ? RED : C.card;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 144, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, background: bg, color: isG || isR ? '#fff' : INK, border: `5px solid ${p > 0.01 ? VIO : bg}`, borderRadius: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 900, transform: `scale(${1 + 0.07 * p + (isG && greenAt > 0 ? 0.1 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 16)) : 0)})` }}>
            <span style={{ color: isG || isR ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${a}}{${b}}`} size={48} />
            {isG && w > 260 && <span>✓</span>}
          </div>
        );
      })}
    </>
  );
};

/** The figure starts in the centre and slides left just before the first step card. */
const useSlide = (step: number) => 960 - 530 * ease(useCurrentFrame(), step - 22, 20);

/** The tub in the question area, with its two facts written inside. */
const TubFig: React.FC<{ cx?: number; y?: number; w?: number; h?: number; t1?: number; t2?: number; cooler?: boolean; solo?: boolean }> = ({ cx = 430, y = 456, w = 660, h = 190, t1 = NOW, t2 = NOW, cooler, solo }) => {
  const f = useCurrentFrame();
  const line = (s: number): React.CSSProperties => ({ opacity: ease(f, s, 8) });
  return (
    <>
      <Svg>{cooler ? <CoolerShape cx={cx} y={y} w={w} h={h} /> : <TubShape cx={cx} y={y} w={w} h={h} />}</Svg>
      <div style={{ position: 'absolute', left: cx - w / 2, top: y + (cooler ? 38 : h * 0.1), width: w, height: h * (cooler ? 0.98 : 0.9) - (cooler ? 38 : 0), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap' }}>
        <div style={line(t1)}>{cooler ? 24 : 40} cups</div>
        {!solo && <div style={line(t2)}>juice : water = {cooler ? '1 : 3' : '3 : 5'}</div>}
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // words.json bunches "pour, refill": the refills start at 26 and 91 in the audio
  const P = [wf(scene, 0, 'pour'), wf(scene, 0, 'pour', 0, 0, 1)], R = [26, 91];
  const tQ = wf(scene, 0, "what's");
  const swing = (a: number[]) => (f >= a[1] ? ease(f, a[1], 16) : ease(f, a[0], 16));
  const lab = (x: number, y: number, a: number[], t: string, c: string) => (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 72, fontWeight: 900, color: c, opacity: ease(f, a[0], 6), transform: `translateX(-50%) scale(${1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a[1]) / 20)))})` }}>{t}</div>
  );
  const bob = Math.sin(f / 9) * 8;
  return (
    <>
      <Svg>
        <Arrow d="M 1290 560 Q 1450 540 1480 720" tip={[1482, 730, -6]} p={swing(P)} color={VIO} />
        <TubShape cx={960} y={390} w={720} h={360} />
        <Arrow d="M 960 180 L 960 330" tip={[960, 336, 0]} p={swing(R)} color={C.primary} />
      </Svg>
      {lab(1610, 560, P, 'pour', VIO)}
      {lab(790, 210, R, 'refill', C.primary)}
      <div style={{ position: 'absolute', left: 960, top: 445 + bob, transform: `translateX(-50%) scale(${1 + 0.25 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tQ) / 24)))})`, fontSize: 200, lineHeight: 1.1, fontWeight: 900, color: '#8a5a12' }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const cx = useSlide(wf(scene, 2, 'pours'));
  return (
  <>
    <QCard ask={wf(scene, 4, 'what fraction')} />
    <TubFig cx={cx} t1={wf(scene, 1, 'forty')} t2={wf(scene, 1, 'three to five')} />
    <Step y={456} n={1} start={wf(scene, 2, 'pours')} out={[8, wf(scene, 2, 'eight')]} add={[8, wf(scene, 2, 'adds eight', 1)]} />
    <Step y={562} n={2} start={wf(scene, 3, 'pours')} out={[10, wf(scene, 3, 'ten')]} add={[10, wf(scene, 3, 'adds ten', 1)]} juice />
    {/* choice cues from the waveform: words.json is off by up to 0.5 s here */}
    <ChoiceRow y={682} pulses={[0, 61, 102, 161, 203].map((o) => at(scene, 5) + o)} />
  </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <QCard />
      <TubFig />
      <Step y={456} n={1} start={NOW} out={[8, NOW]} add={[8, NOW]} />
      <Step y={562} n={2} start={NOW} out={[10, NOW]} add={[10, NOW]} juice />
      <ChoiceRow y={682} />
      <AskedNote a={wf(scene, 0, 'back to forty')} b={L1} c={wf(scene, 1, 'count')} />
    </>
  );
};
/** Over the step cards: the tub is back at 40 after each step, then the job. */
const AskedNote: React.FC<{ a: number; b: number; c: number }> = ({ a, b, c }) => {
  const f = useCurrentFrame();
  const o = ease(f, a - 60, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 850, top: 446, width: 1020, height: 214, background: C.bg, opacity: o }}>
      <Eq x={510} y={6} center size={60} parts={[[T`40 - 8 + 8 = 40`, a - 54]]} />
      <Eq x={510} y={100} center size={60} parts={[[T`40 - 10 + 10 = 40`, a]]} end={c} />
      <Chip x={510} y={104} center start={Math.max(b, c)} color={JTXT} size={54}>juice at the end = ? cups</Chip>
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} />
    <ChoiceRow x={60} y={640} w={228} gap={25} />
    <Countdown scene={scene} seconds={5} x={1600} y={370} tick={TICK} />
    <TubFig cx={1600} y={650} w={460} h={170} solo />
  </>
);

const RX = 960; // left edge of the working on the right
const Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tJ = wf(scene, 0, 'three parts'), tW = wf(scene, 0, 'five parts');
  const tCut = wf(scene, 1, 'five cups each');
  const t15 = wf(scene, 1, 'fifteen');
  const s = 76, x0 = 450 - 4 * s;
  const o = 1 - ease(f, tCut + 6, 12);
  return (
    <>
      <Svg>
        {range(8).map((c) => {
          const j = c < 3, st = j ? tJ + c * 5 : tW + (c - 3) * 3;
          return (
            <g key={c}>
              <rect x={x0 + c * s + 4} y={184} width={s - 8} height={5 * s - 8} rx={14} fill="#fff" stroke="#cfd4e2" strokeWidth={4} strokeDasharray="12 10" opacity={o} />
              <rect x={x0 + c * s + 4} y={184} width={s - 8} height={5 * s - 8} rx={14} fill={j ? JUICE : WATER} stroke={j ? '#d98500' : '#5fa9de'} strokeWidth={3} opacity={ease(f, st, 8) * o} />
            </g>
          );
        })}
      </Svg>
      <Bar t={{ show: tCut }} rings={[{ g: 0, c: 0, r: 0, w: 1, h: 5, from: tCut + 8, to: wf(scene, 1, 'three times') }, { g: 0, c: 0, r: 0, w: 3, h: 5, from: wf(scene, 1, 'three times') }]} />
      <Eq x={RX} y={170} parts={[[W('juice : water ='), NOW], ['3 : 5', wf(scene, 0, 'three to five')]]} size={66} />
      <Eq x={RX} y={270} parts={[[W('3 parts juice', JTXT), tJ], [W('+ 5 parts water', WTXT), tW]]} size={62} />
      <Eq x={RX} y={360} parts={[[W('8 parts in all'), wf(scene, 0, 'eight parts')]]} size={62} />
      <Eq x={RX} y={470} parts={[[T`40 \div 8 =`, wf(scene, 1, 'forty')], [T`5`, tCut], [W('cups in each part'), tCut]]} size={66} />
      <Eq x={RX} y={570} parts={[[T`3 \times 5 =`, wf(scene, 1, 'three times')], [T`15`, t15, JTXT]]} size={66} />
      <Counter x={450} y={590} name="Juice" vals={[['15 cups', t15]]} color={JTXT} />
      <Chip x={450} y={700} center start={tCut + 10} color={INK} soft size={48}>1 square = 1 cup</Chip>
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const out = wf(scene, 2, 'minus');
  const tw = wf(scene, 2, 'twelve');
  const still = wf(scene, 3, 'still twelve');
  return (
    <>
      <Bar t={{ out1: out, in1: wf(scene, 3, 'adds eight', 1) }} rings={[{ g: 0, r: 4, from: wf(scene, 0, 'eight cups'), to: wf(scene, 1, 'one fifth') }, { g: 0, r: 4, w: 3, from: wf(scene, 1, 'one fifth'), to: out }]} />
      <Counter x={450} y={590} name="Juice" vals={[['15 cups', NOW], ['12 cups', tw]]} color={JTXT} />
      <Eq x={RX} y={138} parts={[[W('pour out'), wf(scene, 0, 'eight cups')], [T`\dfrac{8}{40}`, wf(scene, 0, 'eight out')], [T`= \dfrac{1}{5}`, wf(scene, 0, 'one fifth')], [W('of the tub'), wf(scene, 0, 'of the tub')]]} size={56} />
      <Eq x={RX} y={300} parts={[[W('so'), wf(scene, 1, 'so')], [T`\dfrac{1}{5}`, wf(scene, 1, 'one fifth'), JTXT], [W('of the juice goes too', JTXT), wf(scene, 1, 'of the juice')]]} size={56} />
      <Eq x={RX} y={462} parts={[[T`\dfrac{1}{5} \times 15 =`, wf(scene, 2, 'one fifth')], [T`3`, wf(scene, 2, 'is three', 1)]]} size={56} />
      <Eq x={RX} y={632} parts={[[T`15 - 3 =`, wf(scene, 2, 'fifteen minus')], [T`12`, tw, JTXT]]} size={64} />
      <Eq x={RX} y={724} parts={[[W('+ 8 water:', WTXT), wf(scene, 3, 'eight')], [W('no new juice'), wf(scene, 3, 'no new')]]} size={60} />
      <Chip x={450} y={712} center start={still} color={JTXT} size={52}>still 12</Chip>
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = wf(scene, 2, 'minus');
  const add = wf(scene, 3, 'go in');
  const L4 = at(scene, 4);
  const tF = wf(scene, 5, 'nineteen');
  const r = wf(scene, 0, 'ten cups');
  return (
    <>
      {f >= L4 && <Confetti x={1400} y={330} start={L4} seed={19} />}
      <Bar t={{ out1: NOW * 2, in1: NOW, mix: 2, out2: out, in2: add }} rings={[{ g: 1, r: 3, from: Math.max(r, 30), to: wf(scene, 1, 'one quarter') }, { g: 1, r: 3, w: 3, from: wf(scene, 1, 'one quarter'), to: out }]} />
      <Counter x={450} y={590} name="Juice" vals={[['12 cups', NOW], ['9 cups', wf(scene, 2, 'nine')], ['19 cups', L4]]} color={JTXT} />
      <Chip x={450} y={704} center start={6} end={wf(scene, 1, 'so', 0, 40)} color={INK} soft size={48}>{STIR}</Chip>
      <Eq x={RX} y={142} end={L4} parts={[[W('pour out'), wf(scene, 0, 'pours')], [T`\dfrac{10}{40}`, wf(scene, 0, 'ten out')], [T`= \dfrac{1}{4}`, wf(scene, 0, 'one quarter')], [W('of the tub'), wf(scene, 0, 'of the tub')]]} size={58} />
      <Eq x={RX} y={318} end={L4} parts={[[T`\dfrac{1}{4} \times 12 =`, wf(scene, 1, 'one quarter', 0, 0, 1)], [T`3`, wf(scene, 1, 'is three', 1)]]} size={58} />
      <Eq x={RX} y={495} end={L4} parts={[[T`12 - 3 =`, wf(scene, 2, 'twelve')], [T`9`, wf(scene, 2, 'nine'), JTXT]]} size={66} />
      <Eq x={RX} y={595} end={L4} parts={[[T`9 + 10 =`, wf(scene, 3, 'nine')], [T`\,?`, wf(scene, 3, 'puts'), JTXT]]} size={66} />
      <Eq x={1400} y={150} center parts={[[T`9 + 10 = 19`, L4]]} size={70} />
      <Chip x={1400} y={260} center start={L4} color={OK} size={92}>19 of 40 cups</Chip>
      <Eq x={1400} y={430} center parts={[[W('juice ='), at(scene, 5)], [T`\dfrac{19}{40}`, tF, OK]]} size={84} />
      {f >= L4 && <div style={{ opacity: ease(f, L4, 10) }}><ChoiceRow y={700} greenAt={tF + 4} /></div>}
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const out1 = wf(scene, 2, 'twenty plus', 0, -14), mix = at(scene, 3) - 6;
  const five = wf(scene, 2, 'five cups'), seven = wf(scene, 3, 'seven');
  const t21 = wf(scene, 3, 'twenty one'), all = wf(scene, 3, 'all juice');
  const y = (i: number) => 160 + i * 90;
  return (
    <>
      <Bar t={{ out1, in1: wf(scene, 2, 'eight new'), mix, out2: t21 - 6, in2: wf(scene, 3, 'refill') }} rings={[
        { g: 0, c: 3, r: 0, w: 5, h: 5, from: wf(scene, 0, 'water'), to: at(scene, 2) },
        { g: 0, c: 3, r: 4, w: 5, from: wf(scene, 2, 'one fifth'), to: out1 },
        { g: 1, c: 3, r: 3, w: 7, from: Math.max(mix + 26, wf(scene, 3, 'one quarter')), to: t21 - 6 }]} />
      <Counter x={450} y={590} name="Water" vals={[['? cups', NOW], ['25 cups', wf(scene, 1, 'twenty five')], ['20 cups', wf(scene, 2, 'twenty plus')], ['28 cups', wf(scene, 2, 'twenty eight')], ['21 cups', t21]]} color={WTXT} />
      <Chip x={450} y={704} center start={mix + 6} end={t21 + 20} color={INK} soft size={48}>{STIR}</Chip>
      <Eq x={RX} y={y(0)} end={at(scene, 1)} parts={[[W('Check: count the water', WTXT), NOW]]} size={66} />
      <Eq x={RX} y={y(0)} parts={[[T`40 - 15 =`, wf(scene, 1, 'forty')], [T`25`, wf(scene, 1, 'twenty five'), WTXT]]} />
      <Eq x={RX} y={y(1)} parts={[[T`25 - 5 =`, five], [T`20`, wf(scene, 2, 'twenty plus'), WTXT]]} />
      <Eq x={RX} y={y(2)} parts={[[T`20 + 8 =`, wf(scene, 2, 'plus')], [T`28`, wf(scene, 2, 'twenty eight'), WTXT]]} />
      <Eq x={RX} y={y(3)} parts={[[T`28 - 7 =`, seven], [T`21`, t21, WTXT], [W('no new water'), all]]} />
      <Eq x={RX} y={y(4) + 14} parts={[[T`21`, at(scene, 4), WTXT], [T`+\;19`, wf(scene, 4, 'nineteen'), JTXT], [T`= 40`, wf(scene, 4, 'forty')], [W('✓ it fits', OK), wf(scene, 4, 'it fits')]]} size={72} />
      <Chip x={RX} y={y(5) + 60} start={wf(scene, 5, 'whenever')} color={VIO} size={52}>use it to check a mix</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'nine', 0, -5), b = wf(scene, 1, 'three tenths'), e = wf(scene, 2, 'eleven'), d = wf(scene, 4, 'one half');
  const G = { cx: 400, y: 320, s: 62 };
  const done: Times = { out1: NOW * 3, in1: NOW * 2, mix: NOW, out2: NOW * 3, in2: NOW * 2 };
  const X = 860, CY = 660;
  const took = wf(scene, 3, 'took three');
  const tenNew = wf(scene, 4, 'ten are new');
  return (
    <>
      <ChoiceRow y={132} greenAt={NOW} red={[[0, a, b], [1, b, e], [4, e, d], [3, d, INF]]} />
      {f < a && <><Bar {...G} t={done} /><Counter x={400} y={CY} name="Juice" vals={[['19 cups', NOW]]} color={JTXT} /><Eq x={X} y={350} parts={[[W('Right answer:'), NOW], [T`\dfrac{19}{40}`, NOW, OK]]} size={66} /></>}
      {f >= a && f < b && (
        <>
          <Bar {...G} t={{ ...done, in2: INF }} rings={[{ g: 1, r: 3, from: NOW, color: RED, dash: true }]} />
          <Counter x={400} y={CY} name="Juice" vals={[['9 cups', NOW]]} color={JTXT} />
          <Eq x={X} y={350} parts={[[W('9 cups of juice', JTXT), a], [W('after pour 2'), wf(scene, 0, 'second')]]} size={62} />
          <Eq x={X} y={470} parts={[[W('the 10 new cups are missing', RED), wf(scene, 0, 'ten new')]]} size={62} />
        </>
      )}
      {f >= b && f < e && (
        <>
          <Bar {...G} t={{ out1: NOW * 3, in1: NOW * 2 }} />
          <Counter x={400} y={CY} name="Juice" vals={[['12 cups', NOW]]} color={JTXT} />
          <Eq x={X} y={340} parts={[[T`\dfrac{3}{10} =`, b], [T`\dfrac{12}{40}`, wf(scene, 1, 'twelve')]]} size={64} />
          <Eq x={X} y={520} parts={[[W('only pour 1 and refill 1', RED), wf(scene, 1, 'first')]]} size={62} />
        </>
      )}
      {f >= e && f < d && (
        <>
          <Bar {...G} in2Row={4} t={{ ...done, out2: took, in2: wf(scene, 2, 'added ten') }} rings={[{ g: 1, r: 3, w: 3, from: at(scene, 3) - 6, to: took, color: RED }]} />
          <Counter x={400} y={CY} name="Juice" vals={[['12 cups', NOW], ['22 cups', wf(scene, 2, 'added ten')], ['19 cups', took]]} color={JTXT} />
          <Eq x={X} y={320} parts={[[T`\dfrac{11}{20} =`, e], [T`\dfrac{22}{40}`, wf(scene, 2, 'twenty two')]]} size={64} />
          <Eq x={X} y={512} parts={[[T`12 + 10 = 22`, wf(scene, 2, 'added ten')]]} size={66} />
          <Eq x={X} y={620} parts={[[W('forgot:', RED), wf(scene, 3, 'forgot')], [W('pour 2 takes 3 cups of juice', RED), took]]} size={60} />
        </>
      )}
      {f >= d && (
        <>
          <Bar {...G} t={done} rings={[{ g: 1, r: 3, from: tenNew, to: at(scene, 5) }, { g: 1, r: 0, w: 3, h: 3, from: wf(scene, 5, 'nine') }]} />
          <Counter x={400} y={CY} name="Juice" vals={[['19 cups', NOW]]} color={JTXT} />
          <Eq x={X} y={316} parts={[[T`\dfrac{1}{2} =`, d], [T`\dfrac{20}{40}`, wf(scene, 4, 'twenty')]]} size={64} />
          <Eq x={X} y={504} parts={[[T`20 =`, tenNew - 12], [W('10 new'), tenNew], [W('+ 10 from before'), wf(scene, 4, 'ten more')]]} size={64} />
          <Eq x={X} y={600} parts={[[W('only 9 from before', JTXT), wf(scene, 5, 'nine')]]} size={62} />
          <Eq x={X} y={690} parts={[[W('1 cup too many', RED), wf(scene, 5, 'one cup')]]} size={62} />
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const cx = useSlide(wf(scene, 1, 'pours'));
  return (
  <>
    <QCard cooler ask={wf(scene, 2, 'what fraction')} />
    <TubFig cooler cx={cx} y={520} h={250} t1={wf(scene, 0, 'twenty four')} t2={wf(scene, 0, 'one to three')} />
    <Step y={530} n={1} start={wf(scene, 1, 'pours')} out={[8, wf(scene, 1, 'eight')]} add={[8, wf(scene, 1, 'adds eight', 1)]} />
    <Step y={660} n={2} start={wf(scene, 2, 'pours')} out={[6, wf(scene, 2, 'six')]} add={[6, wf(scene, 2, 'adds six', 1)]} juice />
  </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard cooler w={1240} />
    <TubFig cooler cx={680} y={620} w={700} h={210} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const six = wf(scene, 0, 'six cups each'), start = wf(scene, 0, 'six', 0, 0, 1);
  const out1 = wf(scene, 1, 'leaves'), in1 = wf(scene, 1, 'stay'), four = wf(scene, 1, 'four cups stay'); // plain 'four' would match 'twenty-four'
  const mix = at(scene, 2) - 8;
  const out2 = wf(scene, 2, 'leaves'), three = wf(scene, 2, 'three');
  const parts = wf(scene, 0, 'four parts');
  return (
    <>
      <Confetti x={1400} y={420} start={L4} seed={38} />
      <Bar v={COOL} s={88} t={{ out1, in1, mix, out2, in2: wf(scene, 3, 'six cups') }} rings={[
        ...range(4).map((k): Ring => ({ g: 0, c: 2 * k, r: 0, w: 2, h: 3, from: parts + k * 4, to: start })),
        { g: 0, c: 0, r: 0, w: 2, h: 3, from: start, to: at(scene, 1) },
        { g: 0, r: 2, from: wf(scene, 1, 'eight'), to: wf(scene, 1, 'one third', 0, 0, 1) },
        { g: 0, r: 2, w: 2, from: wf(scene, 1, 'one third', 0, 0, 1), to: out1 },
        { g: 1, r: 3, from: Math.max(mix + 26, wf(scene, 2, 'six')), to: wf(scene, 2, 'one quarter', 0, 0, 1) },
        { g: 1, r: 3, w: 1, from: wf(scene, 2, 'one quarter', 0, 0, 1), to: out2 }]} />
      <Counter x={450} y={565} name="Juice" vals={[['6 cups', start], ['4 cups', four], ['3 cups', three], ['9 cups', wf(scene, 3, 'nine')]]} color={JTXT} />
      <Chip x={450} y={680} center start={6} end={at(scene, 1)} color={INK} soft size={48}>1 square = 1 cup</Chip>
      <Chip x={450} y={680} center start={mix + 6} end={out2} color={INK} soft size={48}>{STIR}</Chip>
      <Eq x={RX} y={134} end={L4} parts={[[T`1 + 3 =`, wf(scene, 0, 'one')], [T`4`, parts], [W('parts,'), parts], [W('6 cups each'), six]]} size={60} />
      <Eq x={RX} y={242} end={L4} parts={[[T`\dfrac{8}{24} =`, wf(scene, 1, 'eight')], [T`\dfrac{1}{3}`, wf(scene, 1, 'one third')], [W('leaves:'), out1], [W('6 → 4', JTXT), four]]} size={56} />
      <Eq x={RX} y={400} end={L4} parts={[[T`\dfrac{6}{24} =`, wf(scene, 2, 'six')], [T`\dfrac{1}{4}`, wf(scene, 2, 'one quarter')], [W('leaves:'), out2], [W('4 → 3', JTXT), three]]} size={56} />
      <Eq x={RX} y={555} end={L4} parts={[[T`3 + 6 =`, wf(scene, 3, 'three')], [T`9`, wf(scene, 3, 'nine'), JTXT]]} size={64} />
      <Eq x={RX} y={652} end={L4} parts={[[T`\dfrac{9}{24} =`, wf(scene, 3, 'nine', 0, -10, 1)], [T`\,?`, wf(scene, 3, 'same')]]} size={56} />
      {f >= L4 && (
        <div style={{ position: 'absolute', left: 1400 - 170, top: 210, width: 340, height: 420, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L4)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}><Tex tex={T`\dfrac{3}{8}`} size={130} /></div>
      )}
      <Eq x={1400} y={680} center parts={[[T`\dfrac{9}{24} = \dfrac{3}{8}`, L4]]} size={64} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const fol = wf(scene, 1, 'follow');
  const same = wf(scene, 0, 'same');
  return (
    <>
      <Bar t={{ out1: wf(scene, 1, 'leaves') }} rings={[{ g: 0, r: 4, from: wf(scene, 0, 'part'), to: wf(scene, 1, 'leaves') }]} />
      <Eq x={RX} y={180} parts={[[W('pour out part of the mix'), NOW]]} size={66} />
      <Eq x={RX} y={280} parts={[[W('same part of the juice', JTXT), same]]} size={66} />
      <Eq x={RX} y={370} parts={[[W('same part of the water', WTXT), wf(scene, 0, 'everything')]]} size={66} />
      <Eq x={RX} y={510} parts={[[W('follow the juice:'), fol]]} size={66} />
      <Eq x={RX} y={600} parts={[[W('15 → 12 → 9 → 19', JTXT), wf(scene, 1, 'one ingredient')]]} size={90} />
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Start,
  'sol1-first': First,
  'sol1-second': Second,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How', 'Much', <span key="j" style={{ color: RED }}>Juice?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600" style={{ overflow: 'visible' }}>
      <TubShape cx={262} y={230} w={480} h={310} />
      <Arrow d="M 262 30 L 262 170" tip={[262, 176, 0]} p={1} color={C.primary} />
      <Arrow d="M 484 380 Q 590 370 606 500" tip={[607, 508, -4]} p={1} color={VIO} />
      <text x={302} y={120} fontSize={64} fontWeight={900} fill={C.primary}>in</text>
      <text x={542} y={345} fontSize={64} fontWeight={900} fill={VIO}>out</text>
      <text x={262} y={410} textAnchor="middle" fontSize={150} fontWeight={900} fill="#8a5a12">?</text>
      <text x={262} y={505} textAnchor="middle" fontSize={72} fontWeight={900} fill={INK}>40 cups</text>
    </svg>
  </ThumbFrame>
);
