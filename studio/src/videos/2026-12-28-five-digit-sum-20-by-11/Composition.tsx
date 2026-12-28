import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import WORDS from './words.json';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-28-five-digit-sum-20-by-11';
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

const CX = [600, 780, 960, 1140, 1320]; // five tile centres at scale 1
const bump = (f: number, s: number) => {
  const p = f - s;
  return p < 0 || p > 20 ? 0 : Math.sin((p / 20) * Math.PI);
};
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

const StrikeLine: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number }> = ({ x, y, w, h = 10, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit strip ----------
type TileSpec = { t?: string; c?: 'g' | 'v' | 'r'; at?: number; o?: number };
const STY = {
  g: { b: GRN, bg: GF, fg: GRN },
  v: { b: VIO, bg: VF, fg: VIO },
  r: { b: RED, bg: RF, fg: RED },
};
const OE: ('g' | 'v')[] = ['g', 'v', 'g', 'v', 'g'];
const oddEven = OE.map((c): TileSpec => ({ c }));

const Tile: React.FC<{ x: number; y: number; s: number; spec: TileSpec; f: number }> = ({ x, y, s, spec, f }) => {
  const col = spec.c && f >= (spec.at ?? 0) ? STY[spec.c] : null;
  const txt = spec.t ?? '?';
  const shown = spec.t === undefined || f >= (spec.at ?? 0);
  return (
    <div style={{ position: 'absolute', left: x - 75 * s, top: y - 75 * s, width: 150 * s, height: 150 * s, boxSizing: 'border-box', borderRadius: 24 * s, border: `${Math.max(4, 6 * s)}px solid ${col ? col.b : '#cfd4e2'}`, background: col ? col.bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 * s, fontWeight: 900, color: col ? col.fg : FAINT, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: spec.o ?? 1 }}>
      {shown ? txt : '?'}
    </div>
  );
};

const Strip: React.FC<{ cx?: number[]; y: number; s?: number; specs: TileSpec[]; labelAt?: number[]; opacity?: number }> = ({ cx = CX, y, s = 1, specs, labelAt, opacity = 1 }) => {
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

/** `digit sum = N` and `÷ 11` badges. p=0: stacked right of the big strip; p=1: parked beside the small strip. */
const BadgeChip: React.FC<{ x: number; y: number; text: string; pulse?: number }> = ({ x, y, text, pulse = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.14 * pulse})`, background: '#fff', border: `5px solid ${BLU}`, color: BLU, borderRadius: 999, padding: '4px 20px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
);
const Badges: React.FC<{ y: number; p?: number; sum?: number; pulse1?: number; pulse2?: number; opacity?: number }> = ({ y, p = 1, sum = 20, pulse1, pulse2, opacity = 1 }) => {
  const f = useCurrentFrame();
  const big = { a: [1625, y - 50], b: [1625, y + 50] };
  const small = { a: [1450, y], b: [1760, y] };
  const m = (u: number[], v: number[]) => [u[0] + (v[0] - u[0]) * p, u[1] + (v[1] - u[1]) * p];
  const a = m(big.a, small.a), b = m(big.b, small.b);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <BadgeChip x={a[0]} y={a[1]} text={`digit sum = ${sum}`} pulse={pulse1 === undefined ? 0 : bump(f, pulse1)} />
      <BadgeChip x={b[0]} y={b[1]} text="÷ 11" pulse={pulse2 === undefined ? 0 : bump(f, pulse2)} />
    </div>
  );
};

/** Top-parked strip (tiles x 742-1178, y 122-198: clear of the longest chapter pill) with its badges. */
const PARK_S = 0.5;
const PARK_Y = 160;
const TopStrip: React.FC<{ specs?: TileSpec[]; labelAt?: number[]; sum?: number }> = ({ specs, labelAt, sum }) => (
  <>
    <Strip y={PARK_Y} s={PARK_S} specs={specs ?? []} labelAt={labelAt} />
    <Badges y={PARK_Y} p={1} sum={sum} />
  </>
);

// ---------- cards: question, choices ----------
const CHOICES = ['405', '450', '486', '495', '540'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; read?: number[]; hi?: { i: number; at: number }; size?: number; center?: boolean }> = ({ x, y, start, read, hi, size = 48, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: center ? 'translateX(-50%)' : undefined }}>
      {CHOICES.map((c, i) => {
        const s = start ? start(i) : 0;
        const on = hi && hi.i === i && f >= hi.at;
        const p = ease(f, s, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${on ? 1 + 0.12 * pop(f, hi!.at) - 0.12 : 1 + 0.14 * (read ? bump(f, read[i]) : 0)})`, background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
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
  <Show x={x} y={y} start={start} style={{ width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.35, whiteSpace: 'normal', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
    {children}
  </Show>
);
const ON = -100; // key words already highlighted
const Q5 = (sum: number, m1: number, m2: number, m3: number) => (
  <>
    How many <Mark on={m1}>five-digit</Mark> numbers have <Mark on={m2}>digit sum {sum}</Mark> and are <Mark on={m3}>divisible by 11</Mark>?
  </>
);

// ---------- pair chips and the table ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; color: string; soft: string; children: React.ReactNode }> = ({ x, y, start, end, w = 144, color, soft, children }) => (
  <Show x={x} y={y - 29} start={start} end={end} center>
    <div style={{ width: w, height: 58, boxSizing: 'border-box', textAlign: 'center', background: soft, border: `4px solid ${color}`, borderRadius: 16, fontSize: 48, fontWeight: 800, lineHeight: '50px', color: C.ink }}>{children}</div>
  </Show>
);

/** Pairs a + b = sum (both digits), centred on cx, each chip appearing at times[i]. */
const Pairs: React.FC<{ y: number; sum: number; times: number[]; end?: number; color: string; soft: string; cx?: number }> = ({ y, sum, times, end, color, soft, cx = 960 }) => {
  const ps = range(10).map((a) => [a, sum - a]).filter(([, b]) => b >= 0 && b <= 9);
  const pitch = 158;
  const x0 = cx - (ps.length * pitch) / 2 + pitch / 2;
  return (
    <>
      {ps.map(([a, b], i) => (
        <Chip key={i} x={x0 + i * pitch} y={y} start={times[i]} end={end} color={color} soft={soft}>{a}+{b}</Chip>
      ))}
    </>
  );
};

type TRow = { d: number; dAt: number; aAt: number; wAt: number };
/** The counting table: first digit | other two add to | ways. Row d has `sum - d` for the other two and `sum - d + 1` ways. */
const Tbl: React.FC<{ cols: [number, number, number]; hdrY: number; y0: number; pitch: number; sum: number; hdrAt: number; rows: TRow[]; end?: number; glow?: { d: number; at: number } }> = ({ cols, hdrY, y0, pitch, sum, hdrAt, rows, end, glow }) => (
  <>
    {['first digit', 'other two add to', 'ways'].map((t, k) => (
      <Lbl key={t} x={cols[k]} y={hdrY - 29} start={hdrAt} end={end} size={48} color={k === 2 ? GRN : C.ink}>{t}</Lbl>
    ))}
    {rows.map((r) => {
      const y = y0 + pitch * (r.d - 1);
      const g = glow && glow.d === r.d;
      return (
        <div key={r.d}>
          <Chip x={cols[0]} y={y} w={84} start={r.dAt} end={end} color={GRN} soft={GF}>{r.d}</Chip>
          <Lbl x={cols[1]} y={y - 29} start={r.aAt} end={end} size={52}>{sum - r.d}</Lbl>
          <Lbl x={cols[2]} y={y - 31} start={r.wAt} end={end} size={g ? 60 : 54} weight={900} color={GRN} style={g ? { textShadow: `0 0 22px ${GRN}` } : undefined}>{sum - r.d + 1}</Lbl>
        </div>
      );
    })}
  </>
);

// ---------- intro ----------
const CARD0 = 475; // question card and choices under the big strip; the question scene slides them up
const ROW0 = 710;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nin = wf(scene, 0, 'ninety');
  const two = wf(scene, 1, 'both');
  const sc = 1 + 0.04 * bump(f, nin);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${sc})`, transformOrigin: '960px 360px' }}>
        <Strip y={360} specs={[{}, {}, {}, {}, {}]} />
      </div>
      <Badges y={360} p={0} pulse1={two} pulse2={two + 22} />
      <Lbl x={960} y={185} start={nin} size={64} color={MUT} weight={900}>90,000 five-digit numbers</Lbl>
      <QCard x={210} y={CARD0} w={1500} start={at(scene, 1, 0)} size={60}>{Q5(20, INF, INF, INF)}</QCard>
      <ChoiceRow x={960} y={ROW0} center start={(i) => at(scene, 1, 0) + 14 + 4 * i} size={52} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 6, 24);
  const y = 360 + (PARK_Y - 360) * p;
  const s = 1 + (PARK_S - 1) * p;
  const ch = sq(scene, 3, 'four hundred five four hundred fifty four hundred eighty six four hundred ninety five five hundred forty');
  const cs = [0, 3, 6, 10, 14].map((k) => ch[k]);
  return (
    <>
      <Strip y={y} s={s} specs={[]} />
      <Badges y={y} p={p} />
      <QCard x={210} y={CARD0 + (265 - CARD0) * p} w={1500} start={-20} size={60}>
        {Q5(20, wf(scene, 1, 'five digit'), wf(scene, 1, 'digit sum'), wf(scene, 2, 'divisible'))}
      </QCard>
      <ChoiceRow x={960} y={ROW0 + (560 - ROW0) * p} center read={cs} size={52} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const eq = wf(scene, 0, 'all five');
  return (
    <>
      <TopStrip />
      <Lbl x={780} y={208} start={wf(scene, 1, 'first digit')} size={48} color={RED}>not 0</Lbl>
      <QCard x={210} y={285} w={1500} start={0} size={52}>{Q5(20, ON, ON, ON)}</QCard>
      <ChoiceRow x={960} y={505} center size={48} />
      <Parts x={960} y={610} parts={[
        [<Tex key="a" tex={String.raw`\square + \square + \square + \square + \square`} size={68} />, eq],
        [<Tex key="b" tex="= 20" size={68} color={BLU} />, wf(scene, 0, 'exactly')],
      ]} gap={14} />
      <Pillx x={960} y={735} start={wf(scene, 1, 'multiple')} color={BLU} size={56}>multiple of 11</Pillx>
    </>
  );
};

// ---------- pause scenes ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <TopStrip />
    <QCard x={100} y={260} w={1200} start={0} size={52}>{Q5(20, ON, ON, ON)}</QCard>
    <ChoiceRow x={100} y={520} size={48} />
    <Pillx x={700} y={680} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const [one, , five] = sq(scene, 0, 'one to five');
  const labelAt = range(5).map((k) => Math.round(one + ((five - one) * k) / 4));
  const [a1, a3, a5] = sq(scene, 1, 'one three five');
  const oddAt = [a1, a3, a5];
  const ev = wf(scene, 1, 'even places');
  const evenAt = [ev, ev + 8];
  const at5 = (k: number) => (k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2]);
  const specs: TileSpec[] = range(5).map((k) => ({ c: OE[k], at: at5(k) }));
  const dif = wf(scene, 2, 'differ');
  const [zero, ele, tt] = [wf(scene, 2, 'zero'), wf(scene, 2, 'eleven', 0, 0, 1), wf(scene, 2, 'twenty two')];
  const so = wf(scene, 2, 'and so on');
  return (
    <>
      <Strip y={260} specs={specs} labelAt={labelAt} />
      <Badges y={260} p={0} />
      {range(5).map((k) => (
        <Show key={k} x={CX[k] - 75} y={347} start={at5(k)}>
          <div style={{ width: 150, height: 14, borderRadius: 7, background: OE[k] === 'g' ? GRN : VIO }} />
        </Show>
      ))}
      <Card x={450} y={398} w={440} h={110} start={wf(scene, 1, 'odd places')} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 54, fontWeight: 900, color: GRN }}>odd sum</div>
      </Card>
      <Card x={1030} y={398} w={440} h={110} start={ev} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 54, fontWeight: 900, color: VIO }}>even sum</div>
      </Card>
      <Card x={210} y={570} w={1500} h={250} start={wf(scene, 2, 'two sums')} end={at(scene, 3, 0)} color={BLU} />
      <Parts x={960} y={600} end={at(scene, 3, 0)} gap={24} parts={[
        [<span key="a" style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: GRN }}>odd sum</span> and <span style={{ color: VIO }}>even sum</span> differ by</span>, dif],
        [<Tex key="b" tex="0," size={58} />, zero],
        [<Tex key="c" tex="11," size={58} />, ele],
        [<Tex key="d" tex="22," size={58} />, tt],
        [<Tex key="e" tex={String.raw`\dots`} size={58} />, so],
      ]} />
      <TexS x={960} y={710} start={wf(scene, 2, 'divides')} end={at(scene, 3, 0)} tex={String.raw`\Leftrightarrow\ \text{divisible by } 11`} size={64} color={BLU} />
      {[
        [String.raw`10 = 11 - 1`, 540, wf(scene, 3, 'ten')],
        [String.raw`100 = 99 + 1`, 1230, wf(scene, 3, 'hundred')],
      ].map(([tex, x, st], i) => (
        <Show key={i} x={Number(x)} y={600} start={Number(st)} center>
          <div style={{ background: '#fff', borderRadius: 22, padding: '14px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <Tex tex={String(tex)} size={52} />
          </div>
        </Show>
      ))}
      <Lbl x={1640} y={600} start={wf(scene, 3, 'and so on')} size={64} color={MUT}>…</Lbl>
    </>
  );
};

// ---------- solution 1: odd + even = 20 -> 10 and 10 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ax = (u: number) => 410 + 50 * u;
  const digs = ['1', '4', '2', '6', '7'];
  const fourteen = wf(scene, 5, 'fourteen');
  const specs: TileSpec[] = digs.map((t, k) => ({ t, c: OE[k], at: fourteen + k * 8 }));
  const [od, ev, od2] = sq(scene, 1, 'odd even odd');
  const tw = sq(scene, 3, 'twenty two since at most twenty so');
  return (
    <>
      <Strip y={PARK_Y} s={PARK_S} specs={specs.map((sp) => (f < fourteen - 1 ? { c: sp.c, at: 0 } : sp))} />
      <Badges y={PARK_Y} p={1} />
      <TexS x={960} y={228} start={wf(scene, 0, 'make')} end={L(4, 0)} tex={String.raw`\textcolor{#0cc281}{\text{odd sum}} + \textcolor{#7b61ff}{\text{even sum}} = 20`} size={62} />
      {/* the two sum boxes */}
      <Card x={450} y={410} w={420} h={100} start={wf(scene, 0, 'odd sum')} end={L(5, 0)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 50, fontWeight: 900, color: GRN }}>
          odd sum{' '}
          <span style={{ color: C.ink, opacity: ease(f, wf(scene, 4, 'ten'), 8) }}>= 10</span>
        </div>
      </Card>
      <Card x={1050} y={410} w={420} h={100} start={wf(scene, 0, 'even sum')} end={L(5, 0)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 50, fontWeight: 900, color: VIO }}>
          even sum{' '}
          <span style={{ color: C.ink, opacity: ease(f, wf(scene, 4, 'ten', 0, 0, 1), 8) }}>= 10</span>
        </div>
      </Card>
      {/* line 1: differ by 11 means one odd sum and one even sum */}
      <Pillx x={960} y={540} start={wf(scene, 1, 'differed')} end={L(3, 0)} color={BLU} size={54}>differ by 11</Pillx>
      <StrikeLine x={790} y={584} w={340} start={wf(scene, 2, "can't")} end={L(3, 0)} />
      <Parts x={960} y={640} end={L(3, 0)} gap={18} parts={[
        [<span key="a" style={{ fontSize: 54, fontWeight: 800 }}>odd number</span>, od],
        [<span key="b" style={{ fontSize: 54, fontWeight: 800 }}>+</span>, od],
        [<span key="c" style={{ fontSize: 54, fontWeight: 800 }}>even number</span>, ev],
        [<span key="d" style={{ fontSize: 54, fontWeight: 800 }}>= odd total</span>, od2],
      ]} />
      <TexS x={960} y={740} start={wf(scene, 2, 'twenty')} end={L(3, 0)} tex={String.raw`20 \text{ is even}`} size={64} color={BLU} />
      {/* line 3: the bar 0 to 20, 22 off its end */}
      <Show x={ax(0)} y={640} start={wf(scene, 3, 'reach')} end={L(4, 0)}>
        <div style={{ width: 50 * 20, height: 26, borderRadius: 13, background: BLU }} />
      </Show>
      <Lbl x={ax(0)} y={672} start={wf(scene, 3, 'reach')} end={L(4, 0)} size={48}>0</Lbl>
      <Lbl x={ax(22)} y={672} start={tw[0]} end={L(4, 0)} size={48} color={RED}>22</Lbl>
      <Show x={ax(20) + 6} y={640} start={tw[0]} end={L(4, 0)}>
        <div style={{ width: 50 * 2 - 6, height: 26, borderRadius: 13, background: RF, border: `4px dashed ${RED}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={ax(20)} y={672} start={tw[5]} end={L(4, 0)} size={48} color={BLU}>20</Lbl>
      <StrikeLine x={ax(20) - 10} y={645} w={130} start={tw[6]} end={L(4, 0)} />
      <Pillx x={960} y={560} start={wf(scene, 3, 'zero')} end={L(4, 0)} color={OK} size={54}>differ by 0</Pillx>
      {/* line 5: the example */}
      <Pillx x={960} y={500} start={fourteen} color={BLU} size={90}>14,267</Pillx>
      <Parts x={640} y={310} parts={[
        [<span key="a" style={{ fontSize: 62, fontWeight: 900, color: GRN }}>1 + 2 + 7 = 10</span>, wf(scene, 5, 'odd places')],
      ]} />
      <Parts x={1280} y={310} parts={[
        [<span key="a" style={{ fontSize: 62, fontWeight: 900, color: VIO }}>4 + 6 = 10</span>, wf(scene, 5, 'even places')],
      ]} />
    </>
  );
};

// ---------- solution 1: odd places (table) ----------
const OCOLS: [number, number, number] = [230, 640, 1000];
const SolOdd: SceneComponent = ({ scene }) => {
  const tableAt = wf(scene, 0, 'table');
  const r1 = wf(scene, 1, 'ten', 0, 0, 0);
  const r2 = wf(scene, 2, 'nine');
  const a = wf(scene, 4, 'and so on');
  const two = wf(scene, 4, 'two');
  const timeFor = (d: number) => {
    if (d === 1) return [wf(scene, 1, 'nine'), r1];
    if (d === 2) return [wf(scene, 2, 'eight'), r2];
    if (d === 3) return [wf(scene, 4, 'eight'), wf(scene, 4, 'eight')];
    if (d === 4) return [wf(scene, 4, 'seven'), wf(scene, 4, 'seven')];
    if (d === 9) return [two, two];
    const t = Math.round(a + ((two - a) * (d - 5)) / 4);
    return [t, t];
  };
  const rows: TRow[] = range(9).map((k) => {
    const d = k + 1;
    const [ta, tw] = timeFor(d);
    return { d, dAt: tableAt + 3 * d, aAt: ta, wAt: tw };
  });
  const c1 = wf(scene, 1, 'zero and nine');
  const c2 = wf(scene, 2, 'zero and eight');
  const tot = wf(scene, 5, 'ten plus');
  return (
    <>
      <TopStrip specs={OE.map((c, k): TileSpec => (k % 2 === 0 ? { c } : { c, o: 0.25 }))} />
      <TexS x={330} y={118} start={wf(scene, 0, 'ten')} tex={String.raw`\square + \square + \square = 10`} size={56} />
      <Tbl cols={OCOLS} hdrY={235} y0={295} pitch={60} sum={10} hdrAt={tableAt} rows={rows} glow={{ d: 9, at: two + 20 }} />
      {/* row 1 and row 2 pair chips, label the first and the last */}
      <Chip x={1330} y={295} start={c1} w={130} color={GRN} soft={GF}>0+9</Chip>
      <Lbl x={1480} y={266} start={wf(scene, 1, 'up to')} size={52} color={MUT}>…</Lbl>
      <Chip x={1630} y={295} start={wf(scene, 1, 'nine and zero')} w={130} color={GRN} soft={GF}>9+0</Chip>
      <Chip x={1330} y={355} start={c2} w={130} color={GRN} soft={GF}>0+8</Chip>
      <Lbl x={1480} y={326} start={wf(scene, 2, 'up to')} size={52} color={MUT}>…</Lbl>
      <Chip x={1630} y={355} start={wf(scene, 2, 'eight and zero')} w={130} color={GRN} soft={GF}>8+0</Chip>
      {/* line 3: each row loses one way */}
      <Show x={1060} y={298} start={wf(scene, 3, 'goes up')}>
        <svg width={50} height={64} viewBox="0 0 50 64"><path d="M25 4 L25 50 M10 36 L25 54 L40 36" stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Show>
      <Lbl x={1112} y={304} start={wf(scene, 3, 'loses')} size={52} color={RED} center={false}>−1</Lbl>
      <Parts x={1450} y={470} gap={24} parts={[
        [<Tex key="a" tex={String.raw`10 + 9 + 8 + 7 + 6`} size={62} />, tot],
      ]} />
      <Parts x={1450} y={570} gap={24} parts={[
        [<Tex key="a" tex={String.raw`{}+ 5 + 4 + 3 + 2 =`} size={62} />, tot + 12],
        [<Tex key="b" tex="54" size={80} color={GRN} />, wf(scene, 5, 'fifty')],
      ]} />
    </>
  );
};

// ---------- solution 1: even places ----------
const SolEven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = wf(scene, 2, 'one');
  const rest = wf(scene, 2, 'all the way');
  const last = wf(scene, 2, 'nine and one');
  const times = range(9).map((k) => (k === 0 ? one : k === 1 ? wf(scene, 2, 'two') : Math.round(rest + ((last - rest) * (k - 2)) / 6)));
  return (
    <>
      <TopStrip specs={OE.map((c, k): TileSpec => (k % 2 === 1 ? { c } : { c, o: 0.25 }))} />
      <TexS x={960} y={290} start={wf(scene, 0, 'two digits')} tex={String.raw`\square + \square = 10`} size={90} />
      <Strip cx={[870, 1050]} y={540} opacity={f < at(scene, 2, 0) ? 1 : 0} specs={[{ t: '0', c: 'v', at: wf(scene, 1, 'zero') }, { t: '10', c: 'v', at: wf(scene, 1, 'ten') }]} />
      <StrikeLine x={975} y={535} w={150} start={wf(scene, 1, "isn't")} end={at(scene, 2, 0)} />
      <Pairs y={470} sum={10} times={times} color={VIO} soft={VF} />
      <Lbl x={960} y={600} start={wf(scene, 2, 'nine ways', 0, -8)} size={72} color={VIO} weight={900}>9 ways</Lbl>
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const rev = wf(scene, 1, 'four hundred');
  return (
    <>
      <Card x={330} y={160} w={520} h={270} start={wf(scene, 0, 'odd place')} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', paddingTop: 12, fontSize: 48, fontWeight: 800, color: GRN }}>odd places</div>
        <div style={{ textAlign: 'center', fontSize: 120, fontWeight: 900, color: GRN, lineHeight: 1.15 }}>54</div>
      </Card>
      <Card x={1070} y={160} w={520} h={270} start={wf(scene, 0, 'even place')} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', paddingTop: 12, fontSize: 48, fontWeight: 800, color: VIO }}>even places</div>
        <div style={{ textAlign: 'center', fontSize: 120, fontWeight: 900, color: VIO, lineHeight: 1.15 }}>9</div>
      </Card>
      <TexS x={960} y={205} start={wf(scene, 0, 'multiply')} tex={String.raw`\times`} size={110} />
      <TexS x={800} y={470} start={wf(scene, 0, 'fifty four')} tex={String.raw`54 \times 9 =`} size={110} />
      <TexS x={1180} y={470} start={wf(scene, 0, 'makes')} end={rev} tex="?" size={120} color={MUT} />
      <TexS x={1220} y={440} start={rev} tex="486" size={140} color={OK} />
      <ChoiceRow x={960} y={680} center size={56} hi={{ i: 2, at: rev }} />
      <Confetti x={1220} y={540} start={rev} seed={11} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: dots and dividers ----------
const SX = (i: number) => 510 + 90 * i; // spot i centre x (11 spots)
const SY = 420;
const SLOT3 = [0, 1, 2, 3, 5, 6, 8, 9, 10]; // slot of each of the nine dots when dots and dividers fill the 11 spots
const BAR3 = [4, 7];
const BARA = [1005, 1185]; // where the dividers drop in (between the 9 dots, pitch 90)
const dotA = (k: number) => 690 + 90 * k;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tenAt = wf(scene, 1, 'ten');
  const slideAt = wf(scene, 1, 'give');
  const barAt = [wf(scene, 2, 'dividers'), wf(scene, 2, 'dividers') + 10];
  const grpAt = sq(scene, 2, 'share three digits');
  const spotsAt = wf(scene, 3, 'eleven');
  const mv3 = ease(f, spotsAt + 20, 24);
  const mv5 = ease(f, wf(scene, 5, 'all nine'), 24);
  const gone = L(6, 0);
  const dotX = (k: number) => {
    const x3 = SX(SLOT3[k]);
    const x5 = SX(k);
    return dotA(k) + (x3 - dotA(k)) * mv3 + (x5 - x3) * mv5;
  };
  const barX = (j: number) => {
    const x3 = SX(BAR3[j]);
    const x5 = SX(9 + j);
    return BARA[j] + (x3 - BARA[j]) * mv3 + (x5 - x3) * mv5;
  };
  const slide = ease(f, slideAt, 22);
  const sh = f < gone;
  const hot = f < wf(scene, 5, 'all nine') ? BAR3 : [9, 10];
  const grp: [number, number][] = [[0, 3], [4, 5], [6, 8]];
  const eq = sq(scene, 4, 'eleven ten halve fifty five');
  const bad = wf(scene, 5, 'all nine');
  return (
    <>
      <Lbl x={960} y={135} start={wf(scene, 0, 'odd places')} end={gone} size={64} color={GRN} weight={900}>odd places add to 10</Lbl>
      {/* line 1: ten dots, one goes into the first digit's box */}
      <Show x={200} y={360} start={wf(scene, 1, 'first digit')} end={gone} style={{ width: 200, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${GRN}`, background: GF }} />
      <Lbl x={300} y={290} start={wf(scene, 1, 'first digit')} end={gone} size={50} color={GRN}>1st digit</Lbl>
      {sh && f >= tenAt && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', left: 600 + (300 - 600) * slide - 21, top: SY - 21, width: 42, height: 42, borderRadius: 21, background: GRN, opacity: ease(f, tenAt, 6) }} />
          {range(9).map((k) => (
            <div key={k} style={{ position: 'absolute', left: dotX(k) - 21, top: SY - 21, width: 42, height: 42, borderRadius: 21, background: GRN, opacity: ease(f, tenAt + 3 * (k + 1), 6), boxShadow: '0 3px 8px rgba(12,194,129,0.35)' }} />
          ))}
          {range(2).map((j) => {
            const p = ease(f, barAt[j], 14);
            return <div key={j} style={{ position: 'absolute', left: barX(j) - 7, top: SY - 70 - (1 - p) * 90, width: 14, height: 140, borderRadius: 7, background: VIO, opacity: p }} />;
          })}
        </div>
      )}
      {/* line 2: three groups */}
      {grp.map(([a, b], k) => (
        <Show key={k} x={(dotA(a) + dotA(b)) / 2} y={470} start={grpAt[k]} end={L(3, 0)} center>
          <div style={{ width: (b - a) * 90 + 50, height: 22, borderLeft: `6px solid ${MUT}`, borderRight: `6px solid ${MUT}`, borderBottom: `6px solid ${MUT}`, borderRadius: '0 0 14px 14px', boxSizing: 'border-box' }} />
          <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, color: MUT, marginTop: 6 }}>{['1st', '2nd', '3rd'][k]}</div>
        </Show>
      ))}
      {/* line 3: eleven spots */}
      {range(11).map((i) => (
        <Show key={i} x={SX(i) - 36} y={SY - 36} start={spotsAt + i * 2} end={gone}>
          <div style={{ width: 72, height: 72, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${hot.includes(i) ? VIO : '#cfd4e2'}`, background: hot.includes(i) ? VF : 'transparent' }} />
        </Show>
      ))}
      <TexS x={960} y={235} start={spotsAt} end={L(4, 0)} tex={String.raw`9 + 2 = 11`} size={84} />
      {/* line 4 */}
      <Parts x={960} y={560} end={L(5, 0)} gap={0} parts={[
        [<Tex key="a" tex="11" size={84} color={BLU} />, eq[0]],
        [<Tex key="b" tex={String.raw`{}\times 10`} size={84} color={BLU} />, eq[1]],
        [<Tex key="c" tex={String.raw`{}\div 2`} size={84} color={BLU} />, eq[2]],
        [<Tex key="d" tex="{}= 55" size={84} color={BLU} />, eq[3]],
      ]} />
      {/* line 5: the one bad split */}
      <Parts x={960} y={580} end={gone} gap={24} parts={[
        [<Tex key="a" tex={String.raw`1 + 9 = 10`} size={84} color={RED} />, bad],
      ]} />
      <Pillx x={960} y={700} start={wf(scene, 5, 'becomes')} end={gone} color={RED} size={56}>not a digit</Pillx>
      {/* line 6 */}
      <Parts x={960} y={250} gap={24} parts={[
        [<Tex key="a" tex={String.raw`55 - 1 =`} size={96} />, wf(scene, 6, 'fifty five')],
        [<Tex key="b" tex="54" size={104} color={OK} />, wf(scene, 6, 'fifty four')],
      ]} />
      <Show x={1330} y={270} start={wf(scene, 6, 'same')}>
        <span style={{ fontSize: 84, fontWeight: 900, color: OK }}>✓</span>
      </Show>
      <Parts x={960} y={420} gap={24} parts={[
        [<Tex key="a" tex={String.raw`54 \times 9 =`} size={96} />, wf(scene, 6, 'times')],
        [<Tex key="b" tex="486" size={110} color={OK} />, wf(scene, 6, 'four hundred')],
      ]} />
      {/* line 7 */}
      <Pillx x={960} y={620} start={wf(scene, 7, 'totals')} color={AMB} size={60}>big totals, long tables</Pillx>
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
const TileBox: React.FC<{ x: number; y: number; start: number; end?: number; t: string; c: 'g' | 'v' | 'r'; solid?: boolean }> = ({ x, y, start, end, t, c, solid = false }) => (
  <Show x={x - 75} y={y - 75} start={start} end={end}>
    <div style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${STY[c].b}`, background: solid ? STY[c].b : STY[c].bg, color: solid ? '#fff' : STY[c].fg, fontSize: t.length > 1 ? 84 : 100, fontWeight: 900, textAlign: 'center', lineHeight: '138px' }}>{t}</div>
  </Show>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => L(i + 1, 0);
  const zeros = range(9).map((k) => 9 - k);
  const skip = wf(scene, 0, 'skipped');
  const nums = sq(scene, 1, 'nine eight one forty five forty five four hundred five');
  return (
    <>
      {/* A */}
      <TrapCard s={L(0, 0)} e={e(1)} letter="A" val="405">
        <Lbl x={960} y={300} start={wf(scene, 0, 'every row')} end={e(1)} size={56} color={RED} weight={900}>every row loses its pair starting with 0</Lbl>
        {zeros.map((z, k) => {
          const x = 960 + (k - 4) * 158;
          return (
            <div key={k}>
              <Chip x={x} y={410} start={wf(scene, 0, 'every row') + k * 3} end={e(1)} color={RED} soft={RF}>0+{z}</Chip>
              <StrikeLine x={x - 62} y={409} w={124} h={5} start={skip + k * 4} end={e(1)} />
            </div>
          );
        })}
        <Parts x={960} y={510} end={e(1)} gap={24} parts={[
          [<Tex key="a" tex={String.raw`9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 =`} size={62} />, nums[0]],
          [<Tex key="b" tex="45" size={72} color={RED} />, nums[3]],
        ]} />
        <Parts x={960} y={650} end={e(1)} gap={24} parts={[
          [<Tex key="a" tex={String.raw`45 \times 9 =`} size={84} />, nums[5]],
          [<Tex key="b" tex="405" size={92} color={RED} />, nums[7]],
        ]} />
      </TrapCard>
      {/* B */}
      <TrapCard s={L(2, 0)} e={e(2)} letter="B" val="450">
        <Lbl x={960} y={290} start={wf(scene, 2, 'lost')} end={e(2)} size={56} color={RED} weight={900}>the row of 4 is lost</Lbl>
        <Chip x={670} y={410} w={270} start={wf(scene, 2, "that's what")} end={e(2)} color={GRN} soft={GF}>digit 7</Chip>
        <Chip x={960} y={410} w={270} start={wf(scene, 2, "that's what")} end={e(2)} color={GRN} soft={GF}>adds to 3</Chip>
        <Chip x={1250} y={410} w={270} start={wf(scene, 2, "that's what")} end={e(2)} color={GRN} soft={GF}>4 ways</Chip>
        <StrikeLine x={520} y={423} w={880} h={6} start={wf(scene, 2, 'lost')} end={e(2)} />
        <Parts x={960} y={520} end={e(2)} gap={24} parts={[
          [<Tex key="a" tex={String.raw`54 - 4 =`} size={88} />, wf(scene, 2, 'lost')],
          [<Tex key="b" tex="50" size={96} color={RED} />, wf(scene, 2, 'lost', 0, 14)],
        ]} />
        <Parts x={960} y={650} end={e(2)} gap={24} parts={[
          [<Tex key="a" tex={String.raw`50 \times 9 =`} size={88} />, wf(scene, 2, 'fifty times')],
          [<Tex key="b" tex="450" size={96} color={RED} />, wf(scene, 2, 'fifty times') + 14],
        ]} />
      </TrapCard>
      {/* D */}
      <TrapCard s={L(3, 0)} e={e(3)} letter="D" val="495">
        <Lbl x={960} y={276} start={wf(scene, 3, 'it lets')} end={e(3)} size={56} color={AMB} weight={900}>first digit 10 is allowed</Lbl>
        <TileBox x={780} y={436} start={wf(scene, 3, 'it lets')} end={e(3)} t="10" c="r" solid />
        <TileBox x={960} y={436} start={wf(scene, 3, 'it lets')} end={e(3)} t="0" c="g" />
        <TileBox x={1140} y={436} start={wf(scene, 3, 'it lets')} end={e(3)} t="0" c="g" />
        <Lbl x={960} y={540} start={wf(scene, 3, 'first digit')} end={e(3)} size={52} color={RED}>10 is not a digit</Lbl>
        <Parts x={960} y={640} end={e(3)} gap={24} parts={[
          [<Tex key="a" tex={String.raw`55 \times 9 =`} size={92} />, wf(scene, 3, 'fifty five')],
          [<Tex key="b" tex="495" size={100} color={RED} />, wf(scene, 3, 'times')],
        ]} />
      </TrapCard>
      {/* E */}
      <TrapCard s={L(4, 0)} e={L(6, 0)} letter="E" val="540">
        <Parts x={960} y={290} end={L(6, 0)} gap={24} parts={[
          [<Tex key="a" tex={String.raw`54 \times 10 =`} size={92} />, wf(scene, 4, 'fifty four')],
          [<Tex key="b" tex="540" size={100} color={RED} />, wf(scene, 4, 'ten', 0, 0, 0)],
        ]} />
        <Lbl x={960} y={430} start={wf(scene, 4, 'ten ways')} end={L(6, 0)} size={52} color={VIO} weight={900}>10 ways for the even places?</Lbl>
        <TileBox x={870} y={620} start={wf(scene, 5, 'zero')} end={L(6, 0)} t="0" c="v" />
        <TileBox x={1050} y={620} start={wf(scene, 5, 'ten')} end={L(6, 0)} t="10" c="r" />
        <StrikeLine x={975} y={615} w={150} start={wf(scene, 5, "isn't")} end={L(6, 0)} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip y={250} specs={[]} />
      <Badges y={250} p={0} sum={8} />
      <QCard x={210} y={450} w={1500} start={L(0, 0.05)} size={58}>
        {Q5(8, wf(scene, 0, 'five digit'), wf(scene, 0, 'digit sum'), wf(scene, 0, 'divisible'))}
      </QCard>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <TopStrip sum={8} />
    <QCard x={100} y={300} w={1200} start={0} size={52}>{Q5(8, ON, ON, ON)}</QCard>
    <Pillx x={700} y={600} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VCOLS: [number, number, number] = [200, 660, 1000];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end4 = L(4, 0);
  const fifty = useCurrentFrame() >= wf(scene, 5, 'fifty');
  const [f1, f2] = [wf(scene, 0, 'four'), wf(scene, 0, 'four', 0, 0, 1)];
  const row1 = wf(scene, 1, 'with first digit');
  const w2 = sq(scene, 2, 'three two one ten');
  const rows: TRow[] = [
    { d: 1, dAt: row1, aAt: wf(scene, 1, 'three'), wAt: wf(scene, 1, 'four ways', 0, 0) },
    { d: 2, dAt: w2[0] - 4, aAt: w2[0], wAt: w2[0] },
    { d: 3, dAt: w2[1] - 4, aAt: w2[1], wAt: w2[1] },
    { d: 4, dAt: w2[2] - 4, aAt: w2[2], wAt: w2[2] },
  ];
  const ps = sq(scene, 3, 'zero four four zero');
  const pt = range(5).map((k) => (k === 0 ? ps[0] : k === 4 ? ps[3] : Math.round(ps[0] + ((ps[3] - ps[0]) * k) / 4)));
  return (
    <>
      <TopStrip sum={8} specs={oddEven} />
      <Card x={230} y={250} w={440} h={100} start={f1 - 10} end={end4} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>odd sum = 4</div>
      </Card>
      <Card x={1250} y={250} w={440} h={100} start={f2 - 10} end={end4} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: VIO }}>even sum = 4</div>
      </Card>
      <Tbl cols={VCOLS} hdrY={410} y0={475} pitch={60} sum={4} hdrAt={row1 - 10} rows={rows} end={end4} />
      <Parts x={600} y={706} end={end4} gap={24} parts={[
        [<Tex key="a" tex={String.raw`4 + 3 + 2 + 1 =`} size={58} />, wf(scene, 2, 'ten')],
        [<Tex key="b" tex="10" size={66} color={GRN} />, wf(scene, 2, 'ten')],
      ]} />
      <Lbl x={1480} y={384} start={wf(scene, 3, 'even places')} end={end4} size={52} color={VIO}>even places: □ + □ = 4</Lbl>
      <Pairs y={490} sum={4} times={pt} end={end4} color={VIO} soft={VF} cx={1480} />
      <Lbl x={1480} y={590} start={wf(scene, 3, 'five ways')} end={end4} size={64} color={VIO} weight={900}>5 ways</Lbl>
      <Pillx x={1480} y={700} start={wf(scene, 3, 'fine')} end={end4} color={AMB} size={50}>zero is fine here</Pillx>
      <Parts x={960} y={420} gap={24} parts={[
        [<Tex key="a" tex={String.raw`10 \times 5 =`} size={120} />, wf(scene, 4, 'ten')],
        [<span key="b" style={{ display: 'inline-block', width: 150 }}><Tex tex={fifty ? '50' : '?'} size={140} color={fifty ? OK : MUT} /></span>, wf(scene, 4, 'makes')],
      ]} />
      <Pillx x={960} y={620} start={wf(scene, 5, 'fifty')} color={OK} size={64}>50 numbers</Pillx>
      <Confetti x={1150} y={470} start={wf(scene, 5, 'fifty')} seed={21} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={210} y={190} w={1500} h={500} start={wf(scene, 0, 'big idea')} end={L(1, 0)} color={BLU} />
      <Pillx x={960} y={225} start={wf(scene, 0, 'digit total')} end={L(1, 0)} color={BLU} size={56}>digit total</Pillx>
      <Card x={310} y={350} w={560} h={150} start={wf(scene, 0, 'odd')} end={L(1, 0)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '138px', fontSize: 60, fontWeight: 900, color: GRN }}>odd places</div>
      </Card>
      <Card x={1050} y={350} w={560} h={150} start={wf(scene, 0, 'even')} end={L(1, 0)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '138px', fontSize: 60, fontWeight: 900, color: VIO }}>even places</div>
      </Card>
      <Pillx x={960} y={570} start={wf(scene, 0, 'rule')} end={L(1, 0)} color={OK} size={56}>rule for 11</Pillx>
      <Card x={210} y={260} w={1500} h={400} start={wf(scene, 1, 'count')} end={L(2, 0)} color={GRN} />
      <Parts x={960} y={310} end={L(2, 0)} gap={30} parts={[
        [<span key="a" style={{ fontSize: 72, fontWeight: 900, color: GRN }}>odd-place ways</span>, wf(scene, 1, 'count')],
        [<span key="b" style={{ fontSize: 72, fontWeight: 900 }}>×</span>, wf(scene, 1, 'multiply')],
        [<span key="c" style={{ fontSize: 72, fontWeight: 900, color: VIO }}>even-place ways</span>, wf(scene, 1, 'each set')],
      ]} />
      <Lbl x={960} y={480} start={wf(scene, 1, 'first digit')} end={L(2, 0)} size={64} weight={900} color={RED}>first digit not 0</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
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
  'sol1-odd': SolOdd,
  'sol1-even': SolEven,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five neutral "?" tiles with the two badges. No answer, no choices, no split.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which Ones', <span key="u" style={{ color: RED }}>Pass?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {range(5).map((k) => (
        <div key={k} style={{ position: 'absolute', left: k < 3 ? k * 205 : 102 + (k - 3) * 205, top: k < 3 ? 20 : 225, width: 190, height: 190, boxSizing: 'border-box', borderRadius: 30, border: `9px solid ${MUT}`, background: '#eef0f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: MUT, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 470, background: BLU, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 58, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)', whiteSpace: 'nowrap' }}>digit sum = 20</div>
      <div style={{ position: 'absolute', left: 470, top: 480, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 58, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(3deg)', whiteSpace: 'nowrap' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
