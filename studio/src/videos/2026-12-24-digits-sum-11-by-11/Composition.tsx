import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-digits-sum-11-by-11';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary; // odd places
const VIO = C.violet; // even places
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const MUT = '#8d9ab3';
const FAINT = '#c8cddb';
const GF = 'rgba(12, 194, 129, 0.16)';
const VF = 'rgba(123, 97, 255, 0.16)';
const RF = 'rgba(239, 67, 67, 0.12)';
const AF = 'rgba(245, 159, 10, 0.18)';
const T = String.raw;

const CX4 = [690, 870, 1050, 1230]; // four tile centres
const bump = (f: number, s: number) => {
  const p = f - s;
  return p < 0 || p > 20 ? 0 : Math.sin((p / 20) * Math.PI);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- building blocks ----------
/** Positioned block that fades (and rises a little) in at `start` and out at `end`. */
const Show: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  x, y, start, end = INF, center = false, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - p) * 14}px)`, opacity: p * (1 - ease(f, end - 8, 8)), ...style }}>
      {children}
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => (
  <Show x={x} y={y} start={start} end={end} center={center}>
    <span style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</span>
  </Show>
);

const TexS: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center = true }) => (
  <Show x={x} y={y} start={start} end={end} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

/** Pieces on one baseline, each fading in at its own frame. */
const Parts: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; end?: number; center?: boolean; gap?: number }> = ({ x, y, parts, end = INF, center = true, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([n, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>{n}</span>
      ))}
    </div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, soft = false, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.08, p)})`, opacity: ease(f, start, 6) * (end === undefined ? 1 : 1 - ease(f, end - 8, 8)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A white card (rectangle) in frame coordinates. */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; bg?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color = C.line, bg = '#fff', dim = 1, children }) => (
  <Show x={x} y={y} start={start} end={end} style={{ width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: dim }}>
    {children}
  </Show>
);

const StrikeLine: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit strip ----------
type TileSpec = { t?: string; c?: 'g' | 'v' | 'r'; at?: number };
const STY = {
  g: { b: GRN, bg: GF, fg: GRN },
  v: { b: VIO, bg: VF, fg: VIO },
  r: { b: RED, bg: RF, fg: RED },
};

const Tile: React.FC<{ x: number; y: number; s: number; spec: TileSpec; f: number; empty?: boolean }> = ({ x, y, s, spec, f }) => {
  const col = spec.c && f >= (spec.at ?? 0) ? STY[spec.c] : null;
  const txt = spec.t ?? '?';
  const shown = spec.t === undefined || f >= (spec.at ?? 0);
  return (
    <div style={{ position: 'absolute', left: x - 75 * s, top: y - 75 * s, width: 150 * s, height: 150 * s, boxSizing: 'border-box', borderRadius: 24 * s, border: `${Math.max(4, 6 * s)}px solid ${col ? col.b : '#cfd4e2'}`, background: col ? col.bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 * s, fontWeight: 900, color: col ? col.fg : FAINT, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {shown ? txt : '?'}
    </div>
  );
};

const Strip: React.FC<{ cx?: number[]; y: number; s?: number; specs: TileSpec[]; labelAt?: number[]; opacity?: number }> = ({ cx = CX4, y, s = 1, specs, labelAt, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {cx.map((c, i) => {
        const x = 960 + (c - 960) * s;
        return (
          <div key={i}>
            <Tile x={x} y={y} s={s} spec={specs[i] ?? {}} f={f} />
            {labelAt && (
              <div style={{ position: 'absolute', left: x - 40, width: 80, textAlign: 'center', top: y - 75 * s - 62, fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, labelAt[i], 8) }}>{i + 1}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const BadgeChip: React.FC<{ x: number; y: number; text: string; pulse?: number }> = ({ x, y, text, pulse = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.14 * pulse})`, background: '#fff', border: `5px solid ${BLU}`, color: BLU, borderRadius: 999, padding: '6px 28px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
);
/** `sum = 11` and `× of 11` badges. p=0: beside the big strip (stacked on the right); p=1: beside the 0.6-scale strip. */
const Badges: React.FC<{ y: number; p?: number; sum?: number; pulse1?: number; pulse2?: number; opacity?: number }> = ({ y, p = 1, sum = 11, pulse1, pulse2, opacity = 1 }) => {
  const f = useCurrentFrame();
  const big = { a: [1600, y - 55], b: [1600, y + 55] };
  const small = { a: [1360, y], b: [1650, y] };
  const m = (u: number[], v: number[]) => [u[0] + (v[0] - u[0]) * p, u[1] + (v[1] - u[1]) * p];
  const a = m(big.a, small.a), b = m(big.b, small.b);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <BadgeChip x={a[0]} y={a[1]} text={`sum = ${sum}`} pulse={pulse1 === undefined ? 0 : bump(f, pulse1)} />
      <BadgeChip x={b[0]} y={b[1]} text="× of 11" pulse={pulse2 === undefined ? 0 : bump(f, pulse2)} />
    </div>
  );
};

/** Top-parked strip (scale 0.6) with its badges. */
const TopStrip: React.FC<{ specs?: TileSpec[]; sum?: number }> = ({ specs, sum }) => (
  <>
    <Strip y={165} s={0.6} specs={specs ?? []} />
    <Badges y={165} p={1} sum={sum} />
  </>
);

// ---------- cards: question, choices ----------
const CHOICES = ['7', '8', '9', '10', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: { i: number; at: number }; size?: number; center?: boolean; say?: number[] }> = ({ x, y, start, hi, size = 48, center = false, say }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: center ? 'translateX(-50%)' : undefined }}>
      {CHOICES.map((c, i) => {
        const s = start ? start(i) : 0;
        const on = hi && hi.i === i && f >= hi.at;
        const p = ease(f, s, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${(on ? 1 + 0.12 * pop(f, hi!.at) - 0.12 : 1) + (say ? 0.18 * bump(f, say[i]) : 0)})`, background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            {c}
            {on && (
              <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={27} fill="#fff" />
                <path d="M15 28 L24 37 L40 19" stroke={OK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, size = 60, children }) => (
  <Show x={x} y={y} start={start} style={{ width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'normal', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
    {children}
  </Show>
);
const Prompt: React.FC<{ sum: number; m1: number; m2: number; m3: number }> = ({ sum, m1, m2, m3 }) => (
  <>
    How many <Mark on={m1}>four-digit</Mark> <Mark on={m2}>multiples of 11</Mark> have digits that <Mark on={m3}>add up to {sum}</Mark>?
  </>
);

/** A row of small chips centred on x=960 (or cx). Each pops at its own frame. */
const Chips: React.FC<{ y: number; items: string[]; at: (i: number) => number; color: string; soft: string; w?: number; gap?: number; size?: number; cx?: number; strike?: (i: number) => number | undefined; lit?: (i: number) => boolean; dim?: (i: number) => boolean; end?: number }> = ({ y, items, at: a, color, soft, w = 150, gap = 18, size = 50, cx = 960, strike, lit, dim, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const x0 = cx - (items.length * (w + gap) - gap) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {items.map((t, i) => {
        const s = a(i);
        if (f < s) return null;
        const st = strike?.(i);
        const red = st !== undefined && f >= st;
        const on = lit?.(i);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 5) * (dim?.(i) ? 0.35 : 1), background: on ? color : red ? RF : soft, color: on ? '#fff' : C.ink, border: `4px solid ${red ? RED : color}`, borderRadius: 18, padding: '6px 0', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>
            {t}
            {red && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-10deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

const EIGHT = ['2090', '3080', '4070', '5060', '6050', '7040', '8030', '9020'];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const div = wf(scene, 0, 'divides');
  const add = wf(scene, 0, 'add');
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.04 * bump(f, wf(scene, 0, 'how'))})`, transformOrigin: '960px 420px' }}>
        <Strip y={420} specs={[]} />
      </div>
      <Badges y={420} p={0} pulse1={add} pulse2={div} />
      <Lbl x={960} y={240} start={0} size={56} color={MUT} weight={900}>4 digits</Lbl>
      <Pillx x={960} y={620} start={wf(scene, 0, 'how')} color={AMB} size={56}>How many numbers?</Pillx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 6, 24);
  const y = 420 + (165 - 420) * p;
  const s = 1 + (0.6 - 1) * p;
  const say = ['seven', 'eight', 'nine', 'ten', 'sixteen'].map((w) => wf(scene, 2, w));
  return (
    <>
      <Strip y={y} s={s} specs={[]} />
      <Badges y={y} p={p} />
      <QCard x={210} y={290} w={1500} start={18} size={60}>
        <Prompt sum={11} m1={wf(scene, 1, 'four-digit')} m2={wf(scene, 1, 'multiples')} m3={wf(scene, 1, 'add')} />
      </QCard>
      <ChoiceRow x={960} y={580} center start={(i) => 24 + i * 3} say={say} size={56} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wf(scene, 0, 'zero');
  return (
    <>
      <TopStrip specs={[{ t: '0', c: 'r', at: zero }]} />
      <StrikeLine x={752} y={163} w={76} start={zero + 8} />
      <Lbl x={790} y={232} start={zero} size={52} color={RED}>not 0</Lbl>
      <Card x={260} y={350} w={1400} h={340} start={wf(scene, 0, 'four')}>
        <div style={{ padding: '14px 30px', fontSize: 48, fontWeight: 800, color: MUT }}>What we know</div>
      </Card>
      <TexS x={960} y={445} start={wf(scene, 0, 'four') + 6} tex={T`\square + \square + \square + \square = 11`} size={80} />
      <Pillx x={960} y={575} start={wf(scene, 0, 'first')} color={BLU} size={56}>multiple of 11</Pillx>
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <TopStrip />
    <QCard x={100} y={270} w={1200} start={0} size={54}><Prompt sum={11} m1={0} m2={0} m3={0} /></QCard>
    <ChoiceRow x={100} y={540} size={50} />
    <Pillx x={700} y={700} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const oddAt = [wf(scene, 1, 'one'), wf(scene, 1, 'three')];
  const evenAt = [wf(scene, 1, 'two'), wf(scene, 1, 'four')];
  const ex = scene.lines[4].from;
  const dig = wf(scene, 4, 'four');
  const exT = ['4', '7', '1', '9'];
  const specs: TileSpec[] = [0, 1, 2, 3].map((k) => {
    const c = k % 2 === 0 ? 'g' : 'v';
    if (f >= dig) return { t: exT[k], c, at: dig + k * 4 } as TileSpec;
    return { c, at: k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2] };
  });
  // once the example fills in, keep the tile colours while each digit lands
  const specsEx = specs.map((sp, k) => (f >= dig && f < dig + k * 4 ? { c: sp.c, at: 0 } : sp));
  const labelAt = range(4).map((k) => wf(scene, 0, 'number') + k * 10);
  const odd5 = wf(scene, 4, 'five');
  const even16 = wf(scene, 4, 'sixteen');
  const diff = wf(scene, 4, 'eleven');
  const box = (color: string, t: string, ex_: string, exAt: number) => (
    <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 56, fontWeight: 900, color }}>{f >= exAt ? ex_ : t}</div>
  );
  return (
    <>
      <Strip y={260} specs={specsEx} labelAt={labelAt} />
      <Badges y={260} p={0} opacity={1 - ease(f, ex - 8, 8)} />
      <Pillx x={1500} y={225} start={dig} color={MUT} soft size={50}>example</Pillx>
      {[0, 1, 2, 3].map((k) => (
        <Show key={k} x={CX4[k] - 75} y={347} start={k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2]}>
          <div style={{ width: 150, height: 14, borderRadius: 7, background: k % 2 === 0 ? GRN : VIO }} />
        </Show>
      ))}
      <Card x={450} y={398} w={440} h={110} start={wf(scene, 1, 'odd')} color={GRN} bg={GF}>{box(GRN, 'odd sum', '4 + 1 = 5', odd5)}</Card>
      <Card x={1030} y={398} w={440} h={110} start={wf(scene, 1, 'even')} color={VIO} bg={VF}>{box(VIO, 'even sum', '7 + 9 = 16', even16)}</Card>
      <Card x={310} y={560} w={1300} h={250} start={wf(scene, 2, 'number')} end={scene.lines[3].from} color={BLU} />
      <TexS x={960} y={590} start={wf(scene, 2, 'two')} end={scene.lines[3].from} tex={T`\textcolor{#0cc281}{\text{odd sum}} - \textcolor{#7b61ff}{\text{even sum}}`} size={60} />
      <TexS x={960} y={690} start={wf(scene, 2, 'zero')} end={scene.lines[3].from} tex={T`=\ 0,\ \pm 11,\ \pm 22,\ \dots`} size={66} color={BLU} />
      {([[T`10 = 11 - 1`, 660, wf(scene, 3, 'ten')], [T`100 = 99 + 1`, 1260, wf(scene, 3, 'hundred')]] as [string, number, number][]).map(([tex, x, st], i) => (
        <Show key={i} x={x} y={580} start={st} end={ex} center>
          <div style={{ background: '#fff', borderRadius: 22, padding: '18px 40px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <Tex tex={tex} size={60} />
          </div>
        </Show>
      ))}
      <Lbl x={960} y={735} start={wf(scene, 3, 'so')} end={ex} size={52} color={MUT}>and so on</Lbl>
      <TexS x={960} y={610} start={wf(scene, 4, 'differ')} tex={T`16 - 5 = 11`} size={96} />
      <Pillx x={960} y={740} start={diff} color={OK} size={54}>✓ divisible by 11</Pillx>
    </>
  );
};

// ---------- solution 1: odd + even = 11 -> 11 and 0 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const eleven = wf(scene, 3, 'eleven', 2);
  const zero = wf(scene, 3, 'zero');
  const specs: TileSpec[] = [0, 1, 2, 3].map((k) => ({ c: k % 2 === 0 ? 'g' : 'v', at: 0 }));
  return (
    <>
      <TopStrip specs={specs} />
      <TexS x={960} y={260} start={wf(scene, 0, 'odd')} end={L(4)} tex={T`\textcolor{#0cc281}{\text{odd}} + \textcolor{#7b61ff}{\text{even}} = 11`} size={70} />
      <Card x={450} y={370} w={420} h={110} start={wf(scene, 0, 'odd')} end={L(4)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 56, fontWeight: 900, color: GRN }}>odd sum{f >= eleven && <span style={{ color: C.ink, opacity: ease(f, eleven, 8) }}> = 11</span>}</div>
      </Card>
      <Card x={1050} y={370} w={420} h={110} start={wf(scene, 0, 'even')} end={L(4)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 56, fontWeight: 900, color: VIO }}>even sum{f >= zero && <span style={{ color: C.ink, opacity: ease(f, zero, 8) }}> = 0</span>}</div>
      </Card>
      <TexS x={960} y={378} start={wf(scene, 1, 'equal')} end={L(3)} tex={T`\neq`} size={84} color={RED} />
      <TexS x={430} y={535} start={wf(scene, 1, 'difference')} end={L(3)} tex={T`\text{difference} = 0`} size={58} center={false} />
      <StrikeLine x={425} y={582} w={440} start={wf(scene, 1, 'zero')} end={L(3)} />
      <TexS x={1070} y={535} start={wf(scene, 2, 'twenty-two')} end={L(3)} tex={T`\text{difference} = 22`} size={58} center={false} />
      <StrikeLine x={1065} y={582} w={470} start={wf(scene, 2, 'since')} end={L(3)} />
      <Pillx x={960} y={680} start={wf(scene, 2, 'eleven', 1)} end={L(4)} color={OK} size={60}>difference = 11</Pillx>
      <TexS x={960} y={570} start={eleven} end={L(4)} tex={T`11 + 0 = 11 \qquad 11 - 0 = 11`} size={66} />
      <Card x={130} y={430} w={780} h={150} start={wf(scene, 4, 'one')} color={GRN}>
        <div style={{ textAlign: 'center', lineHeight: '138px', fontSize: 56, fontWeight: 900 }}>Case 1: <span style={{ color: GRN }}>odd 11</span>, <span style={{ color: VIO }}>even 0</span></div>
      </Card>
      <Card x={1010} y={430} w={780} h={150} start={wf(scene, 4, 'other')} color={VIO}>
        <div style={{ textAlign: 'center', lineHeight: '138px', fontSize: 56, fontWeight: 900 }}>Case 2: <span style={{ color: GRN }}>odd 0</span>, <span style={{ color: VIO }}>even 11</span></div>
      </Card>
      <Lbl x={960} y={660} start={wf(scene, 4, 'two')} size={66} color={AMB} weight={900}>Two cases!</Lbl>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const z2 = wf(scene, 0, 'zero');
  const z4 = wf(scene, 0, 'zero', 1);
  const specs1: TileSpec[] = [
    { c: 'g', at: 0 },
    f >= z2 ? { t: '0', c: 'v', at: z2 } : { c: 'v', at: 0 },
    { c: 'g', at: 0 },
    f >= z4 ? { t: '0', c: 'v', at: z4 } : { c: 'v', at: 0 },
  ];
  const pairA = [wf(scene, 2, 'two'), wf(scene, 2, 'three'), wf(scene, 2, 'four'), wf(scene, 2, 'five')];
  const swap = wf(scene, 2, 'same');
  const zeroAt = wf(scene, 3, 'zero');
  const no = wf(scene, 3, 'not');
  const rev = L(5);
  return (
    <>
      <Show x={0} y={0} start={0} end={L(3)} style={{ width: 1920, height: 1080 }}><TopStrip specs={specs1} /></Show>
      <Lbl x={960} y={235} start={wf(scene, 0, 'case')} end={L(3)} size={58} weight={900}>Case 1: <span style={{ color: VIO }}>even places 0</span></Lbl>
      <TexS x={960} y={340} start={wf(scene, 1, 'first')} end={L(3)} tex={T`\textcolor{#0cc281}{\square} + \textcolor{#0cc281}{\square} = 11`} size={80} />
      <Chips y={450} end={L(3)} items={range(10).map(String)} at={(i) => wf(scene, 1, 'no') + i * 2} color={GRN} soft={GF} w={96} gap={14} size={56} dim={(i) => i < 2 && f >= wf(scene, 1, 'below')} />
      <Chips y={580} end={L(3)} items={['2+9', '3+8', '4+7', '5+6']} at={(i) => pairA[i]} color={GRN} soft={GF} w={190} size={56} />
      <Chips y={700} end={L(3)} items={['9+2', '8+3', '7+4', '6+5']} at={(i) => swap + i * 6} color={GRN} soft={GF} w={190} size={56} />
      {/* case 2 */}
      <Show x={0} y={0} start={L(3)} end={L(4)} style={{ width: 1920, height: 1080 }}>
        <Strip y={430} specs={[f >= zeroAt ? { t: '0', c: 'r', at: zeroAt } : { c: 'g', at: 0 }, { c: 'v', at: 0 }, f >= wf(scene, 3, 'odd') ? { t: '0', c: 'g', at: 0 } : { c: 'g', at: 0 }, { c: 'v', at: 0 }]} />
      </Show>
      <Lbl x={960} y={220} start={wf(scene, 3, 'case')} end={L(4)} size={58} weight={900}>Case 2: <span style={{ color: GRN }}>odd places 0</span></Lbl>
      <Pillx x={960} y={590} start={no} end={L(4)} color={RED} size={60}>first digit 0: not allowed</Pillx>
      <StrikeLine x={620} y={430} w={680} start={no} end={L(4)} />
      {/* count */}
      <Lbl x={960} y={200} start={wf(scene, 4, 'only')} end={rev} size={60} weight={900} color={GRN}>only case 1 counts</Lbl>
      <Chips y={330} end={rev} items={['2+9', '3+8', '4+7', '5+6']} at={(i) => wf(scene, 4, 'four') + i * 4} color={GRN} soft={GF} w={190} size={56} />
      <Chips y={440} end={rev} items={['9+2', '8+3', '7+4', '6+5']} at={(i) => wf(scene, 4, 'two') + i * 4} color={GRN} soft={GF} w={190} size={56} />
      <TexS x={960} y={552} start={wf(scene, 4, 'orders')} end={rev} tex={T`4 \times 2 = \,?`} size={96} />
      <TexS x={960} y={140} start={rev} tex="8" size={200} color={OK} />
      <Chips y={430} items={EIGHT.slice(0, 4)} at={(i) => rev + 8 + i * 3} color={OK} soft="#fff" w={230} gap={30} size={64} />
      <Chips y={550} items={EIGHT.slice(4)} at={(i) => rev + 20 + i * 3} color={OK} soft="#fff" w={230} gap={30} size={64} />
      <ChoiceRow x={960} y={710} center size={56} start={() => L(4)} hi={{ i: 1, at: rev }} />
      <Confetti x={960} y={240} start={rev} seed={11} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: cut it in half ----------
const Box: React.FC<{ x: number; y: number; start: number; end: number; color: string; soft: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end, color, soft, w = 260, children }) => (
  <Show x={x - w / 2} y={y} start={start} end={end} style={{ width: w, boxSizing: 'border-box', border: `6px solid ${color}`, background: soft, borderRadius: 24, textAlign: 'center', fontSize: 100, fontWeight: 900, lineHeight: 1.25 }}>
    {children}
  </Show>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cutAt = wf(scene, 0, 'fifty');
  const split = ease(f, cutAt, 16);
  const g99 = wf(scene, 2, 'eleven');
  const gen = f >= L(2);
  const tensAt = wf(scene, 4, 'first');
  const gone = wf(scene, 7, 'already');
  const nines = range(11).map((k) => String(9 * (k + 1)));
  const nineAt = [wf(scene, 8, 'nine'), wf(scene, 8, 'eighteen'), wf(scene, 8, 'twenty-seven')];
  const only = wf(scene, 9, 'ninety-nine');
  return (
    <>
      {/* lines 1-3 */}
      <Show x={0} y={0} start={0} end={wf(scene, 0, 'five')} style={{ width: 1920, height: 1080 }}>
        <Strip y={300} specs={[]} />
      </Show>
      <Show x={956} y={190} start={wf(scene, 0, 'cut')} end={wf(scene, 0, 'five')}>
        <div style={{ width: 8, height: 220, borderRadius: 4, background: BLU }} />
      </Show>
      <Lbl x={960} y={170} start={wf(scene, 0, 'five')} end={cutAt} size={150} weight={900}>5060</Lbl>
      {[['50', 'front', -1], ['60', 'back', 1]].map(([v, t, d]) => (
        <div key={t}>
          <Box x={960 + (d as number) * (120 + 90 * split)} y={180} start={cutAt} end={L(3)} color={BLU} soft="#fff" w={240}>{v}</Box>
          <Lbl x={960 + (d as number) * 210} y={325} start={t === 'front' ? cutAt : wf(scene, 0, 'sixty', 1)} end={L(3)} size={52} color={BLU}>{t}</Lbl>
        </div>
      ))}
      <TexS x={960} y={440} start={wf(scene, 1, 'hundred')} end={L(2)} tex={T`100 = 99 + 1`} size={72} />
      <TexS x={960} y={440} start={wf(scene, 2, 'ninety-nine')} end={L(3)} tex={T`99 = 9 \times 11`} size={72} color={BLU} />
      <Parts x={960} y={590} end={L(3)} parts={[
        [<Tex key="a" tex={T`\text{number} =`} size={66} />, wf(scene, 1, 'number')],
        [<span key="b" style={{ opacity: f >= g99 ? 0.3 : 1 }}><Tex tex={T`99 \times \text{front}`} size={66} /></span>, wf(scene, 1, 'ninety-nine', 1)],
        [<Tex key="c" tex="+" size={66} />, wf(scene, 1, 'plus', 1)],
        [<span key="d" style={{ display: 'inline-block', border: `6px solid ${gen && f >= wf(scene, 2, 'front') ? OK : 'transparent'}`, borderRadius: 20, padding: '4px 18px' }}><Tex tex={T`\text{front} + \text{back}`} size={66} /></span>, wf(scene, 1, 'plus', 1)],
      ]} />
      <Pillx x={1240} y={720} start={wf(scene, 2, 'multiple', 1)} end={L(3)} color={OK} size={52}>multiple of 11</Pillx>
      {/* lines 4-6 */}
      {[0, 1, 2, 3].map((k) => {
        const tens = k % 2 === 0;
        const on = tens && f >= tensAt;
        return (
          <Box key={k} x={[600, 780, 1140, 1320][k]} y={190} start={L(3) + k * 3} end={L(6)} color={on ? GRN : '#cfd4e2'} soft={on ? '#d9f6ec' : '#fff'} w={160}>
            <span style={{ color: on ? GRN : FAINT }}>?</span>
          </Box>
        );
      })}
      <Lbl x={960} y={200} start={L(3)} end={L(6)} size={90} color={MUT}>+</Lbl>
      <TexS x={960} y={385} start={wf(scene, 3, 'just')} end={L(6)} tex={T`\square + \square + \square + \square = 11`} size={72} />
      <Lbl x={600} y={318} start={tensAt} end={L(6)} size={52} color={GRN}>tens</Lbl>
      <Lbl x={1140} y={318} start={tensAt} end={L(6)} size={52} color={GRN}>tens</Lbl>
      <Pillx x={960} y={500} start={wf(scene, 4, 'nine')} end={L(6)} color={GRN} size={50}>each ten = 1 + 9</Pillx>
      <Parts x={960} y={650} end={L(6)} parts={[
        [<Tex key="a" tex={T`\text{front} + \text{back} =`} size={66} />, wf(scene, 5, 'front')],
        [<Tex key="b" tex="11" size={72} color={BLU} />, wf(scene, 5, 'eleven')],
        [<Tex key="c" tex={T`+\ 9 \times (\text{number of tens})`} size={66} color={GRN} />, wf(scene, 5, 'nine')],
      ]} />
      {/* line 7: example */}
      <Pillx x={960} y={150} start={L(6)} end={L(7)} color={MUT} soft size={50}>example</Pillx>
      <Parts x={960} y={270} end={L(7)} parts={[
        [<Tex key="a" tex={T`32 + 15`} size={92} />, wf(scene, 6, 'thirty-two')],
        [<Tex key="b" tex={T`= 47`} size={92} />, wf(scene, 6, 'forty-seven')],
      ]} />
      <TexS x={960} y={420} start={wf(scene, 6, 'digits')} end={L(7)} tex={T`\text{digits: } 3 + 2 + 1 + 5 = 11`} size={66} />
      <TexS x={960} y={540} start={wf(scene, 6, 'four')} end={L(7)} tex={T`\text{tens: } \textcolor{#0cc281}{3 + 1 = 4}`} size={66} />
      <Parts x={960} y={680} end={L(7)} parts={[
        [<Tex key="a" tex={T`11 + 4 \times 9`} size={72} />, wf(scene, 6, 'eleven', 1)],
        [<Tex key="b" tex={T`= 11 + 36`} size={72} />, wf(scene, 6, 'thirty-six')],
        [<Tex key="c" tex={T`= 47`} size={80} />, wf(scene, 6, 'forty-seven')],
        [<span key="d" style={{ fontSize: 80, fontWeight: 900, color: OK }}>✓</span>, wf(scene, 6, 'yes')],
      ]} />
      {/* lines 8-10 */}
      <Parts x={960} y={180} end={L(10)} parts={[
        [<Tex key="a" tex={T`\text{front} + \text{back} =`} size={66} />, L(7)],
        [<span key="b" style={{ opacity: f >= gone ? 0.25 : 1 }}><Tex tex="11" size={72} color={BLU} /></span>, L(7)],
        [<Tex key="c" tex="+" size={66} />, L(7)],
        [<span key="d" style={{ display: 'inline-block', border: `6px solid ${f >= wf(scene, 7, 'nines') ? OK : 'transparent'}`, borderRadius: 20, padding: '4px 18px' }}><Tex tex={T`9 \times (\text{number of tens})`} size={66} color={GRN} /></span>, L(7)],
      ]} />
      <Pillx x={960} y={330} start={wf(scene, 7, 'multiple', 1)} end={L(10)} color={OK} size={52}>the nines: a multiple of 11</Pillx>
      <Lbl x={960} y={460} start={wf(scene, 8, 'ten')} end={L(10)} size={52} color={MUT}>1 to 11 tens</Lbl>
      <Chips y={550} end={L(10)} items={nines} at={(i) => (i < 3 ? nineAt[i] : i === 10 ? wf(scene, 8, 'ninety-nine') : wf(scene, 8, 'up') + (i - 3) * 2)} color={GRN} soft={GF} w={128} gap={14} size={56} lit={(i) => i === 10 && f >= only} dim={(i) => i < 10 && f >= only} />
      <TexS x={960} y={690} start={wf(scene, 9, 'takes')} end={L(10)} tex={T`99 = 9 \times 11 \text{ tens}`} size={76} />
      {/* lines 11-12 */}
      <Show x={0} y={0} start={L(10)} style={{ width: 1920, height: 1080 }}>
        <Strip y={250} specs={[{ c: 'g', at: 0 }, f >= wf(scene, 10, 'zero') ? { t: '0', c: 'v', at: 0 } : { c: 'v', at: 0 }, { c: 'g', at: 0 }, f >= wf(scene, 10, 'zero') ? { t: '0', c: 'v', at: 0 } : { c: 'v', at: 0 }]} />
      </Show>
      <TexS x={960} y={360} start={wf(scene, 10, 'add')} tex={T`\textcolor{#0cc281}{\text{first}} + \textcolor{#0cc281}{\text{third}} = 11`} size={66} />
      <Chips y={480} items={EIGHT.slice(0, 4)} at={(i) => wf(scene, 10, 'same') + i * 3} color={OK} soft="#fff" w={230} gap={30} size={64} />
      <Chips y={600} items={EIGHT.slice(4)} at={(i) => wf(scene, 10, 'eight') + i * 3} color={OK} soft="#fff" w={230} gap={30} size={64} />
      <Pillx x={960} y={728} start={wf(scene, 11, 'forget')} color={BLU} size={56}>forgot the rule for 11? use 99</Pillx>
    </>
  );
};

// ---------- common traps ----------
const TrapCard: React.FC<{ s: number; e: number; letter: string; val: string; children?: React.ReactNode }> = ({ s, e, letter, val, children }) => (
  <>
    <Card x={210} y={150} w={1500} h={660} start={s} end={e} color={RED} />
    <Show x={250} y={178} start={s + 4} end={e}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 30px', fontSize: 72, fontWeight: 900 }}>{letter}</div>
        <div style={{ fontSize: 80, fontWeight: 900, color: RED }}>{val}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: RED }}>✗ tempting, but wrong</div>
      </div>
    </Show>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const e = (i: number) => L(i + 1);
  const drop = wf(scene, 0, 'nine', 1);
  const dy = (1 - ease(f, drop, 14)) * -110;
  const third = wf(scene, 1, 'third');
  const tens1 = wf(scene, 2, 'ten', 1);
  const tens2 = wf(scene, 2, 'both');
  const no10 = wf(scene, 2, 'one');
  const bad = wf(scene, 3, 'count');
  const out = wf(scene, 4, 'two', 2);
  return (
    <>
      <TrapCard s={L(0)} e={e(0)} letter="A" val="7">
        <Chips y={360} end={e(0)} items={EIGHT.slice(0, 4)} at={(i) => L(0) + 10 + i * 4} color={MUT} soft="#fff" w={230} gap={30} size={64} />
        <Chips y={480} end={e(0)} cx={830} items={EIGHT.slice(4, 7)} at={(i) => L(0) + 26 + i * 4} color={MUT} soft="#fff" w={230} gap={30} size={64} />
        <div style={{ position: 'absolute', inset: 0, transform: `translateY(${dy}px)` }}>
          <Chips y={480} end={e(0)} cx={1350} items={['9020']} at={() => drop} color={OK} soft="#fff" w={230} size={64} />
        </div>
        <TexS x={960} y={640} start={wf(scene, 0, 'plus')} end={e(0)} tex={T`9 + 2 = 11`} size={92} />
      </TrapCard>
      <TrapCard s={L(1)} e={e(1)} letter="C" val="9">
        <Lbl x={960} y={310} start={wf(scene, 1, 'first')} end={e(1)} size={56} color={MUT}>first digit 1, 2, …, 9</Lbl>
        <Chips y={400} end={e(1)} items={range(9).map((k) => String(k + 1))} at={(i) => wf(scene, 1, 'lets') + i * 2} color={GRN} soft={GF} w={110} size={64} lit={(i) => i === 0 && f >= wf(scene, 1, 'one') && f < third + 10} strike={(i) => (i === 0 ? third + 10 : undefined)} />
        <Chips y={580} end={e(1)} items={['1', '0', '10', '0']} at={(i) => (i === 2 ? third : wf(scene, 1, 'but') + i * 4)} color={MUT} soft="#fff" w={150} size={90} strike={(i) => (i === 2 ? third + 10 : undefined)} />
        <Lbl x={960} y={725} start={third + 10} end={e(1)} size={52} color={RED}>10 is not a digit</Lbl>
      </TrapCard>
      <TrapCard s={L(2)} e={e(2)} letter="D" val="10">
        <Chips y={340} end={e(2)} items={['2+9', '3+8', '4+7', '5+6']} at={(i) => L(2) + 8 + i * 3} color={GRN} soft={GF} w={190} size={56} />
        <Chips y={450} end={e(2)} items={['9+2', '8+3', '7+4', '6+5']} at={(i) => L(2) + 20 + i * 3} color={GRN} soft={GF} w={190} size={56} />
        <Chips y={580} end={e(2)} items={['1+10', '10+1']} at={(i) => (i === 0 ? tens1 : tens2)} color={AMB} soft={AF} w={220} gap={40} size={60} strike={() => no10} />
        <Lbl x={960} y={720} start={no10} end={e(2)} size={52} color={RED}>10 is not a digit</Lbl>
      </TrapCard>
      <TrapCard s={L(3)} e={INF} letter="E" val="16">
        <Lbl x={960} y={470} start={L(3) + 8} end={wf(scene, 3, 'case')} size={60} color={MUT}>case 1: 8 numbers</Lbl>
        <TexS x={960} y={310} start={wf(scene, 3, 'doubled')} end={L(4)} tex={T`8 \times 2 = 16`} size={100} />
        <Card x={520} y={520} w={880} h={150} start={wf(scene, 3, 'case')} end={L(4)} color={MUT}>
          <div style={{ textAlign: 'center', lineHeight: '138px', fontSize: 56, fontWeight: 900 }}>Case 2: <span style={{ color: GRN }}>odd 0</span>, <span style={{ color: VIO }}>even 11</span></div>
        </Card>
        <StrikeLine x={540} y={606} w={840} start={bad + 20} end={L(4)} />
        <Lbl x={960} y={300} start={wf(scene, 4, 'starts')} size={60} color={RED} weight={900}>case 2 starts with 0</Lbl>
        <Chips y={400} items={['0', '2', '0', '9']} at={(i) => [wf(scene, 4, 'zero', 1), wf(scene, 4, 'two', 1), wf(scene, 4, 'zero', 2), wf(scene, 4, 'nine')][i]} color={MUT} soft="#fff" w={140} size={90} strike={(i) => (i === 0 ? out : undefined)} />
        <TexS x={960} y={552} start={out} tex={T`= 209`} size={100} color={RED} />
        <Pillx x={960} y={696} start={wf(scene, 4, 'only')} color={RED} size={54}>only three digits</Pillx>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Strip y={290} specs={[]} />
    <Badges y={290} p={0} sum={15} />
    <QCard x={210} y={480} w={1500} start={wf(scene, 0, 'how')} size={60}>
      <Prompt sum={15} m1={wf(scene, 0, 'four-digit')} m2={wf(scene, 0, 'multiples')} m3={wf(scene, 0, 'add')} />
    </QCard>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <TopStrip sum={15} />
    <QCard x={100} y={300} w={1200} start={0} size={54}><Prompt sum={15} m1={0} m2={0} m3={0} /></QCard>
    <Pillx x={700} y={600} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const colored: TileSpec[] = [0, 1, 2, 3].map((k) => ({ c: k % 2 === 0 ? 'g' : 'v', at: 0 }));
  const odd13 = range(6).map((k) => `${4 + k}+${9 - k}`);
  const p13 = wf(scene, 0, 'thirteen');
  const p2 = wf(scene, 0, 'two', 1);
  const nine = wf(scene, 1, 'nine', 1);
  return (
    <>
      <TopStrip specs={colored} sum={15} />
      <TexS x={960} y={260} start={wf(scene, 0, 'differ')} end={L(1)} tex={T`\text{difference} = 11`} size={72} />
      <Box x={750} y={420} start={p13} end={L(1)} color={BLU} soft="#fff">13</Box>
      <Box x={1170} y={420} start={p2} end={L(1)} color={BLU} soft="#fff">2</Box>
      <Lbl x={960} y={240} start={L(1)} end={L(3)} size={58} weight={900}><span style={{ color: GRN }}>odd 13</span>, <span style={{ color: VIO }}>even 2</span></Lbl>
      <Chips y={335} end={L(3)} items={odd13} at={(i) => wf(scene, 1, 'four') + (i < 3 ? i * 8 : nine - wf(scene, 1, 'four') + (i - 3) * 6)} color={GRN} soft={GF} w={170} size={54} />
      <Lbl x={960} y={434} start={wf(scene, 1, 'six')} end={L(3)} size={56} color={GRN} weight={900}>6 ways</Lbl>
      <Chips y={520} end={L(3)} items={['0+2', '1+1', '2+0']} at={(i) => [wf(scene, 2, 'zero'), wf(scene, 2, 'one'), wf(scene, 2, 'two', 2)][i]} color={VIO} soft={VF} w={170} size={54} />
      <Lbl x={960} y={619} start={wf(scene, 2, 'three')} end={L(3)} size={56} color={VIO} weight={900}>3 ways</Lbl>
      <Lbl x={960} y={715} start={L(3)} end={L(4)} size={56} color={MUT}>first split: 6 × 3 = 18</Lbl>
      <Parts x={960} y={705} end={L(3)} parts={[
        [<Tex key="a" tex={T`6 \times 3 =`} size={76} />, wf(scene, 2, 'six')],
        [<Tex key="b" tex="18" size={76} />, wf(scene, 2, 'eighteen')],
      ]} />
      <Lbl x={960} y={240} start={L(3)} end={L(5)} size={58} weight={900}><span style={{ color: GRN }}>odd 2</span>, <span style={{ color: VIO }}>even 13</span></Lbl>
      <Chips y={335} end={L(5)} items={['0+2', '1+1', '2+0']} at={(i) => (i === 0 ? wf(scene, 3, 'first') : [0, wf(scene, 3, 'one'), wf(scene, 3, 'two', 1)][i])} color={GRN} soft={GF} w={170} size={54} strike={(i) => (i === 0 ? wf(scene, 3, 'zero') : undefined)} />
      <Lbl x={960} y={434} start={wf(scene, 3, 'two', 2)} end={L(5)} size={56} color={GRN} weight={900}>2 ways</Lbl>
      <Chips y={520} end={L(5)} items={odd13} at={(i) => wf(scene, 4, 'even') + i * 5} color={VIO} soft={VF} w={170} size={54} />
      <Lbl x={960} y={619} start={wf(scene, 4, 'six')} end={L(5)} size={56} color={VIO} weight={900}>6 ways</Lbl>
      <TexS x={960} y={705} start={wf(scene, 4, 'two')} end={wf(scene, 4, 'twelve')} tex={T`2 \times 6 =\, ?`} size={76} />
      <TexS x={960} y={705} start={wf(scene, 4, 'twelve')} end={L(5)} tex={T`2 \times 6 = 12`} size={76} />
      <TexS x={960} y={420} start={L(5)} end={L(6)} tex={T`18 + 12 = \,?`} size={120} />
      <TexS x={960} y={360} start={L(6)} tex={T`18 + 12 = 30`} size={120} />
      <Pillx x={960} y={600} start={L(6)} color={OK} size={80}>30 numbers</Pillx>
      <Confetti x={1200} y={420} start={L(6)} seed={21} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={260} y={200} w={1400} h={480} start={L(0, 0.1)} end={L(1, 0)} color={BLU} />
      <Parts x={960} y={250} end={L(1, 0)} parts={[
        [<span key="a" style={{ fontSize: 64, fontWeight: 900, color: GRN }}>odd places</span>, L(0, 0.35)],
        [<span key="b" style={{ fontSize: 64, fontWeight: 900 }}>+</span>, L(0, 0.45)],
        [<span key="c" style={{ fontSize: 64, fontWeight: 900, color: VIO }}>even places</span>, L(0, 0.55)],
        [<span key="d" style={{ fontSize: 64, fontWeight: 900 }}>= digit sum</span>, L(0, 0.65)],
      ]} gap={24} />
      <TexS x={960} y={410} start={L(0, 0.72)} end={L(1, 0)} tex={String.raw`\text{rule for } 11:\ \text{difference } 0,\ \pm 11,\ \pm 22,\ \dots`} size={58} color={BLU} />
      <Pillx x={960} y={560} start={L(0, 0.82)} end={L(1, 0)} color={OK} size={54}>find the splits that fit the rule</Pillx>
      <Card x={260} y={300} w={1400} h={300} start={L(1, 0.05)} end={L(2, 0)} color={GRN} />
      <Lbl x={960} y={350} start={L(1, 0.2)} end={L(2, 0)} size={70} weight={900} color={GRN}>count each split</Lbl>
      <Lbl x={960} y={460} start={L(1, 0.5)} end={L(2, 0)} size={70} weight={900} color={RED}>first digit ≠ 0</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the digit sum 15 puzzle again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': SolRule,
  'sol1-split': SolSplit,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four "?" tiles in one colour with the two badges. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Fit?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {range(4).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 100 + (k % 2) * 230, top: Math.floor(k / 2) * 230 + 10, width: 210, height: 210, boxSizing: 'border-box', borderRadius: 32, border: `10px solid ${BLU}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: BLU, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 30, top: 480, background: BLU, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>= 11</div>
      <div style={{ position: 'absolute', left: 310, top: 490, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(3deg)' }}>× of 11</div>
    </div>
  </ThumbFrame>
);
