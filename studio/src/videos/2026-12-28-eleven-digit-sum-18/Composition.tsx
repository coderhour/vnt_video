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

export const SLUG = '2026-12-28-eleven-digit-sum-18';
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

const CX = [510, 690, 870, 1050, 1230, 1410]; // six tile centres at scale 1
const CX4 = [690, 870, 1050, 1230]; // four tile centres (variant)
const bump = (f: number, s: number) => {
  const p = f - s;
  return p < 0 || p > 20 ? 0 : Math.sin((p / 20) * Math.PI);
};
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of spoken words in order (other words in between are skipped). */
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
const oddEven = (n: number, from = INF, fromV = INF): ('g' | 'v')[] => range(n).map((k) => (k % 2 === 0 ? 'g' : 'v'));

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

/** `sum = 18` and `÷ 11` badges. p=0: big strip (stacked on the right); p=1: parked beside the 0.6-scale strip. */
const BadgeChip: React.FC<{ x: number; y: number; text: string; pulse?: number }> = ({ x, y, text, pulse = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.08 * pulse})`, background: '#fff', border: `5px solid ${BLU}`, color: BLU, borderRadius: 999, padding: '6px 28px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
);
const Badges: React.FC<{ y: number; p?: number; pulse1?: number; pulse2?: number; opacity?: number; sum?: number }> = ({ y, p = 1, pulse1, pulse2, opacity = 1, sum = 18 }) => {
  const f = useCurrentFrame();
  const big = { a: [1680, y - 58], b: [1680, y + 58] };
  const small = { a: [1480, y], b: [1745, y] };
  const m = (u: number[], v: number[]) => [u[0] + (v[0] - u[0]) * p, u[1] + (v[1] - u[1]) * p];
  const a = m(big.a, small.a), b = m(big.b, small.b);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <BadgeChip x={a[0]} y={a[1]} text={`sum = ${sum}`} pulse={pulse1 === undefined ? 0 : bump(f, pulse1)} />
      <BadgeChip x={b[0]} y={b[1]} text="÷ 11" pulse={pulse2 === undefined ? 0 : bump(f, pulse2)} />
    </div>
  );
};

/** Top-parked strip (scale 0.6) with its badges. */
const TopStrip: React.FC<{ specs?: TileSpec[]; cx?: number[]; labelAt?: number[] }> = ({ specs, cx = CX, labelAt }) => (
  <>
    <Strip cx={cx} y={172} s={0.6} specs={specs ?? []} labelAt={labelAt} />
    <Badges y={172} p={1} />
  </>
);

// ---------- cards: question, choices ----------
const CHOICES = ['495', '2025', '2475', '3025', '4950'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: { i: number; at: number }; pulse?: number[]; size?: number; center?: boolean }> = ({ x, y, start, hi, pulse, size = 48, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: center ? 'translateX(-50%)' : undefined }}>
      {CHOICES.map((c, i) => {
        const s = start ? start(i) : 0;
        const on = hi && hi.i === i && f >= hi.at;
        const p = ease(f, s, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${on ? 1 + 0.12 * pop(f, hi!.at) - 0.12 : 1 + 0.12 * (pulse ? bump(f, pulse[i]) : 0)})`, background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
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

const QCard: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, size = 60, children }) => (
  <Show x={x} y={y} start={start} end={end} style={{ width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.35, whiteSpace: 'normal', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
    {children}
  </Show>
);
const Q6 = (m1: number, m2: number, m3: number) => (
  <>
    How many <Mark on={m1}>six-digit</Mark> numbers are <Mark on={m2}>divisible by 11</Mark> and have digits that <Mark on={m3}>add up to 18</Mark>?
  </>
);

// ---------- pair chips and tables ----------
const pairsOf = (sum: number): [number, number][] => range(10).map((a) => [a, sum - a] as [number, number]).filter(([a, b]) => b >= 0 && b <= 9);
const Pairs: React.FC<{ y: number; sum: number; start: number; step?: number; end?: number; color: string; soft: string; cx?: number; list?: [number, number][]; strikeIdx?: number }> = ({ y, sum, start, step = 8, end, color, soft, cx = 960, list, strikeIdx }) => {
  const ps = list ?? pairsOf(sum);
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  const pitch = 158;
  const x0 = cx - (ps.length * pitch) / 2 + pitch / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: end === undefined ? 1 : 1 - ease(f, end - 8, 8) }}>
      {ps.map(([a, b], i) => {
        const p = pop(f, start + i * step);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch - 72, top: y, width: 144, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start + i * step, 5), background: soft, border: `4px solid ${i === strikeIdx ? RED : color}`, borderRadius: 18, padding: '6px 0', fontSize: 48, fontWeight: 800, color: i === strikeIdx ? RED : C.ink, textDecoration: i === strikeIdx ? 'line-through' : undefined }}>
            {a}+{b}
          </div>
        );
      })}
    </div>
  );
};

const waysOf = (d: number) => 10 - d; // the other two digits add to 9 - d (0..9), so 10 - d ways
const TCX = (d: number) => 640 + 125 * d;
const TY = { digit: 300, add: 380, ways: 460 };
/** The case table, laid out sideways: one column per first digit. */
const Table: React.FC<{ color: string; soft: string; labelAt: number; digitAt: (d: number) => number | null; colAt: (d: number) => number | null; wayAt?: (d: number) => number | undefined; glow?: { d: number; at: number }; end?: number; zeroTag?: number; labels?: [string, string, string] }> = ({
  color, soft, labelAt, digitAt, colAt, wayAt, glow, end, zeroTag, labels = ['first digit', 'other two add to', 'ways'],
}) => (
  <>
    {labels.map((t, k) => (
      <Lbl key={t} x={90} y={[TY.digit, TY.add, TY.ways][k] + 4} start={labelAt} end={end} center={false} size={48} color={k === 2 ? color : C.ink}>{t}</Lbl>
    ))}
    {range(10).map((d) => {
      const da = digitAt(d), ca = colAt(d);
      const isGlow = glow && glow.d === d;
      return (
        <div key={d}>
          {da !== null && (
            <Show x={TCX(d)} y={TY.digit} start={da} end={end} center>
              <div style={{ width: 96, height: 76, boxSizing: 'border-box', borderRadius: 16, border: `5px ${d === 0 && zeroTag ? 'dashed' : 'solid'} ${d === 0 && zeroTag ? AMB : color}`, background: d === 0 && zeroTag ? AF : soft, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '66px', color: C.ink }}>{d}</div>
            </Show>
          )}
          {ca !== null && (
            <>
              <Lbl x={TCX(d)} y={TY.add} start={ca} end={end} size={56}>{9 - d}</Lbl>
              <Lbl x={TCX(d)} y={TY.ways - 2} start={wayAt?.(d) ?? ca + 6} end={end} size={isGlow ? 74 : 60} weight={900} color={color} style={isGlow ? { textShadow: `0 0 22px ${color}` } : undefined}>{waysOf(d)}</Lbl>
            </>
          )}
        </div>
      );
    })}
    {zeroTag !== undefined && <Lbl x={TCX(0)} y={530} start={zeroTag} end={end} size={48} color={AMB}>now allowed</Lbl>}
  </>
);


// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // the strip parks at the top and the question card + choices are up before the guess is asked for
  const p = ease(f, L(1, 0) - 12, 24);
  const y = 400 + (172 - 400) * p;
  return (
    <>
      <Strip y={y} s={1 - 0.4 * p + 0.04 * bump(f, L(0, 0.1))} specs={[]} />
      <Badges y={y} p={p} pulse1={wf(scene, 0, 'sum')} pulse2={wf(scene, 0, 'divisible')} />
      <Lbl x={960} y={235} start={L(0, 0.1)} end={L(1, 0) - 8} size={56} color={MUT} weight={900}>6 digits</Lbl>
      <QCard x={210} y={265} w={1500} start={L(1, 0)} size={60}>{Q6(INF, INF, INF)}</QCard>
      <ChoiceRow x={960} y={505} center start={() => L(1, 0) + 6} size={52} />
      <Pillx x={960} y={612} start={wf(scene, 1, 'guess')} color={AMB} size={52}>Guess now!</Pillx>
      {[660, 1260].map((x, k) => (
        <Show key={k} x={x} y={715} start={wf(scene, 1, k === 0 ? 'more' : 'or fewer') + 8} center>
          <Btn lit={false} at={INF}>{k === 0 ? 'more than 3,000' : 'fewer than 3,000'}</Btn>
        </Show>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const cs = sq(scene, 3, 'four two two three four'); // choices A-E as each is read
  return (
    <>
      <TopStrip />
      <QCard x={210} y={265} w={1500} start={-20} size={60}>{Q6(wf(scene, 1, 'six digit'), wf(scene, 1, 'divisible'), wf(scene, 2, 'add up'))}</QCard>
      <ChoiceRow x={960} y={505} center start={() => -20} pulse={cs} size={52} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TopStrip />
      <Lbl x={690} y={222} start={wf(scene, 0, 'first digit')} size={64} color={RED} weight={900} style={{ textDecoration: 'line-through' }}>0</Lbl>
      <Lbl x={780} y={229} start={wf(scene, 0, "can't")} size={48} color={RED} center={false}>not 0</Lbl>
      <Lbl x={1060} y={229} start={L(0, 0.05)} size={52} color={MUT}>6 digits</Lbl>
      <QCard x={210} y={400} w={1500} start={-20} end={L(1, 0)} size={60}>{Q6(-20, -20, -20)}</QCard>
      <ChoiceRow x={960} y={725} center start={() => -20} size={52} />
      <Card x={260} y={310} w={1400} h={380} start={L(1, 0.02)}>
        <div style={{ padding: '14px 30px', fontSize: 48, fontWeight: 800, color: MUT }}>What we know</div>
      </Card>
      <TexS x={960} y={410} start={L(1, 0.2)} tex={String.raw`\square + \square + \square + \square + \square + \square = 18`} size={68} />
      <Pillx x={960} y={560} start={wf(scene, 1, 'multiple')} color={BLU} size={56}>multiple of 11</Pillx>
    </>
  );
};

// ---------- pause scenes ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <TopStrip />
    <QCard x={100} y={260} w={1200} start={0} size={52}>{Q6(-20, -20, -20)}</QCard>
    <ChoiceRow x={100} y={520} size={48} />
    <Pillx x={700} y={680} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const oddAt = sq(scene, 1, 'one three five');
  const evenAt = [0, 6, 12].map((d) => wf(scene, 1, 'even places') + d);
  const specs: TileSpec[] = [0, 1, 2, 3, 4, 5].map((k) => ({ c: k % 2 === 0 ? 'g' : 'v', at: k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2] }));
  const labelAt = range(6).map((k) => wf(scene, 0, 'one to') + k * 6);
  return (
    <>
      <Strip y={260} specs={specs} labelAt={labelAt} />
      <Badges y={260} p={0} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Show key={k} x={CX[k] - 75} y={347} start={k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2]}>
          <div style={{ width: 150, height: 14, borderRadius: 7, background: k % 2 === 0 ? GRN : VIO }} />
        </Show>
      ))}
      <Card x={450} y={398} w={440} h={110} start={wf(scene, 1, 'odd places')} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 54, fontWeight: 900, color: GRN }}>odd sum</div>
      </Card>
      <Card x={1030} y={398} w={440} h={110} start={wf(scene, 1, 'even places')} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 54, fontWeight: 900, color: VIO }}>even sum</div>
      </Card>
      <Card x={310} y={570} w={1300} h={230} start={L(2, 0.05)} end={L(3, 0)} color={BLU} />
      <Parts x={960} y={595} end={L(3, 0)} parts={[
        [<Tex key="a" tex={String.raw`\textcolor{#0cc281}{\text{odd sum}} - \textcolor{#7b61ff}{\text{even sum}} =`} size={54} />, L(2, 0.2)],
        [<Tex key="b" tex={String.raw`0,\ \pm 11,\ \pm 22,\ \dots`} size={54} />, wf(scene, 2, 'zero')],
      ]} />
      <TexS x={960} y={690} start={L(2, 0.62)} end={L(3, 0)} tex={String.raw`\text{exactly when it divides by } 11`} size={64} color={BLU} />
      {[
        [String.raw`10 = 11 \textcolor{#0cc281}{\,-\,1}`, 400, wf(scene, 3, 'ten is')],
        [String.raw`100 = 99 \textcolor{#7b61ff}{\,+\,1}`, 900, wf(scene, 3, 'a hundred')],
        [String.raw`1000 = 1001 \textcolor{#0cc281}{\,-\,1}`, 1470, wf(scene, 3, 'and so on')],
      ].map(([tex, x, st], i) => (
        <Show key={i} x={x as number} y={570} start={st as number} center>
          <div style={{ background: '#fff', borderRadius: 22, padding: '14px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <Tex tex={tex as string} size={56} />
          </div>
        </Show>
      ))}
      <Lbl x={960} y={735} start={wf(scene, 3, 'and so on')} size={54}>
        <span style={{ color: GRN }}>odd places: −1</span>&emsp;<span style={{ color: VIO }}>even places: +1</span>
      </Lbl>
    </>
  );
};

// ---------- solution 1: odd + even = 18 -> both 9 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ax = (u: number) => 410 + 50 * u;
  const f = useCurrentFrame();
  const t3 = wf(scene, 4, 'six threes');
  const nine = wf(scene, 3, 'nine');
  const seven = wf(scene, 1, 'seven');
  const twice = wf(scene, 1, 'twice');
  const specs: TileSpec[] = range(6).map((k) => {
    const c = k % 2 === 0 ? 'g' : 'v';
    return f < t3 - 1 ? { c, at: 0 } : { t: '3', c, at: t3 + k * 4 };
  });
  return (
    <>
      <Strip y={172} s={0.6} specs={specs} />
      <Badges y={172} p={1} />
      <TexS x={960} y={238} start={L(0, 0.15)} end={L(4, 0)} tex={String.raw`\textcolor{#0cc281}{\text{odd}} + \textcolor{#7b61ff}{\text{even}} = 18`} size={62} />
      {/* the two sum boxes */}
      <Card x={450} y={410} w={420} h={100} start={L(0, 0.35)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>
          odd{' '}
          <span style={{ color: C.ink }}>= {f < nine ? '?' : 9}</span>
        </div>
      </Card>
      <Card x={1050} y={410} w={420} h={100} start={L(0, 0.5)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: VIO }}>
          even{' '}
          <span style={{ color: C.ink }}>= {f < nine ? '?' : 9}</span>
        </div>
      </Card>
      {/* line 1: a difference of 11 would cut 18 into 11 + 7 */}
      <Show x={ax(0)} y={730} start={L(1, 0.3)} end={L(2, 0)}>
        <div style={{ width: 50 * 11, height: 26, borderRadius: 13, background: BLU }} />
      </Show>
      <Show x={ax(11)} y={730} start={L(1, 0.4)} end={L(2, 0)}>
        <div style={{ width: 50 * 7, height: 26, borderRadius: 13, background: AF, border: `4px solid ${AMB}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={ax(5.5)} y={765} start={L(1, 0.3)} end={L(2, 0)} size={48} color={BLU}>11</Lbl>
      <Lbl x={ax(14.5)} y={765} start={seven} end={L(2, 0)} size={48} color={AMB}>7</Lbl>
      <Lbl x={ax(14.5)} y={668} start={twice} end={L(2, 0)} size={48} color={AMB}>smaller + smaller</Lbl>
      <TexS x={960} y={540} start={seven} end={L(2, 0)} tex={String.raw`2 \times \text{smaller} = 7`} size={64} />
      <StrikeLine x={696} y={593} w={528} start={L(1, 0.85)} end={L(2, 0)} />
      {/* line 2: 22 is past the end of 18 */}
      <Show x={ax(0)} y={730} start={L(2, 0.05)} end={L(3, 0)}>
        <div style={{ width: 50 * 18, height: 26, borderRadius: 13, background: BLU }} />
      </Show>
      <Show x={ax(18)} y={730} start={L(2, 0.2)} end={L(3, 0)}>
        <div style={{ width: 50 * 4, height: 26, borderRadius: 13, background: RF, border: `4px dashed ${RED}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={ax(0)} y={765} start={L(2, 0.05)} end={L(3, 0)} size={48}>0</Lbl>
      <Lbl x={ax(18)} y={765} start={L(2, 0.05)} end={L(3, 0)} size={48} color={BLU}>18</Lbl>
      <Lbl x={ax(22)} y={765} start={L(2, 0.2)} end={L(3, 0)} size={48} color={RED}>22</Lbl>
      <TexS x={960} y={575} start={wf(scene, 2, 'zero')} end={L(4, 0)} tex={String.raw`\text{difference} = 0`} size={64} color={OK} />
      {/* line 3: cut in half */}
      <Show x={ax(0)} y={730} start={L(3, 0.05)} end={L(5, 0)}>
        <div style={{ width: 50 * 9, height: 26, borderRadius: 13, background: GRN }} />
      </Show>
      <Show x={ax(9)} y={730} start={L(3, 0.2)} end={L(5, 0)}>
        <div style={{ width: 50 * 9, height: 26, borderRadius: 13, background: VIO }} />
      </Show>
      <Lbl x={ax(4.5)} y={765} start={nine} end={L(5, 0)} size={48} color={GRN}>9</Lbl>
      <Lbl x={ax(13.5)} y={765} start={nine} end={L(5, 0)} size={48} color={VIO}>9</Lbl>
      {/* line 4: example 333,333 */}
      <Parts x={640} y={300} end={L(5, 0)} parts={[
        [<span key="a" style={{ fontSize: 62, fontWeight: 900, color: GRN }}>3 + 3 + 3 = 9</span>, wf(scene, 4, 'add')],
      ]} />
      <Parts x={1280} y={300} end={L(5, 0)} parts={[
        [<span key="a" style={{ fontSize: 62, fontWeight: 900, color: VIO }}>3 + 3 + 3 = 9</span>, wf(scene, 4, 'even places')],
      ]} />
      <Pillx x={960} y={555} start={t3} end={L(5, 0)} color={BLU} size={90}>333,333</Pillx>
      {/* line 5: two jobs */}
      <Card x={100} y={590} w={780} h={130} start={L(5, 0.3)} color={GRN}>
        <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 52, fontWeight: 900, color: GRN }}>Job 1: odd places</div>
      </Card>
      <Card x={1040} y={590} w={780} h={130} start={L(5, 0.55)} color={VIO}>
        <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 52, fontWeight: 900, color: VIO }}>Job 2: even places</div>
      </Card>
    </>
  );
};

// ---------- solution 1: job 1, the odd places ----------
const SolOdd: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const colAt = (d: number): number | null => {
    if (d === 0) return null;
    if (d === 1) return wf(scene, 1, 'eight');
    if (d === 2) return wf(scene, 2, 'seven');
    if (d <= 8) return L(3, 0.05 + (d - 3) * 0.07);
    return wf(scene, 3, 'zero');
  };
  // the count of a row appears when it is spoken
  const wayAt = (d: number) => (d === 1 ? wf(scene, 1, 'nine ways') : d === 2 ? wf(scene, 2, 'eight ways') : d === 9 ? wf(scene, 3, 'one way', 0, 1) : undefined);
  const t45 = wf(scene, 4, 'forty five', 1);
  return (
    <>
      <TopStrip specs={oddEven(6).map((c) => ({ c }))} />
      <Lbl x={960} y={218} start={L(0, 0.3)} size={56} color={GRN} weight={900}>odd places = 9</Lbl>
      <Table color={GRN} soft={GF} labelAt={L(0, 0.55)} digitAt={(d) => (d >= 1 ? L(0, 0.65) + d * 3 : null)} colAt={colAt} wayAt={wayAt} />
      <Pairs y={560} sum={8} start={wf(scene, 1, 'zero and')} step={7} end={L(2, 0)} color={GRN} soft={GF} />
      <Pairs y={560} sum={7} start={wf(scene, 2, 'zero and')} end={L(3, 0)} color={GRN} soft={GF} />
      <Pairs y={560} sum={0} start={wf(scene, 3, 'zero')} end={L(4, 0)} color={GRN} soft={GF} />
      <Parts x={960} y={560} parts={[
        [<Tex key="a" tex={String.raw`9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 =`} size={58} />, L(4, 0.12)],
        [<Tex key="b" tex="45" size={66} color={GRN} />, t45],
      ]} />
      <Pillx x={960} y={690} start={t45} color={GRN} size={54}>Job 1: 45 ways</Pillx>
    </>
  );
};

// ---------- solution 1: job 2, the even places ----------
const SolEven: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t55 = wf(scene, 2, 'fifty five', 1);
  return (
    <>
      <TopStrip specs={oddEven(6).map((c) => ({ c }))} />
      <Lbl x={960} y={218} start={L(0, 0.1)} size={56} color={VIO} weight={900}>even places = 9</Lbl>
      <Table color={VIO} soft={VF} labelAt={L(0, 0.05)} digitAt={(d) => (d >= 1 ? L(0, 0.1) : L(0, 0.55))} colAt={(d) => (d === 0 ? wf(scene, 1, 'nine') : L(0, 0.2))} wayAt={(d) => (d === 0 ? wf(scene, 1, 'ten ways') : undefined)} zeroTag={L(0, 0.55)} glow={{ d: 0, at: L(1, 0.7) }} labels={['digit in place 2', 'other two add to', 'ways']} />
      <Pairs y={600} sum={9} start={wf(scene, 1, 'zero and')} end={L(2, 0)} color={VIO} soft={VF} />
      <Parts x={960} y={620} parts={[
        [<Tex key="a" tex={String.raw`45 + 10 =`} size={72} />, L(2, 0.1)],
        [<Tex key="b" tex="55" size={80} color={VIO} />, t55],
      ]} />
      <Pillx x={960} y={760} start={t55} color={VIO} size={54}>Job 2: 55 ways</Pillx>
    </>
  );
};

// ---------- solution 1: total ----------
const Btn: React.FC<{ lit: boolean; at: number; children: React.ReactNode }> = ({ lit, at: a, children }) => {
  const f = useCurrentFrame();
  const on = lit && f >= a;
  return (
    <div style={{ width: 540, height: 110, boxSizing: 'border-box', borderRadius: 28, background: on ? OK : '#fff', border: `6px solid ${on ? OK : '#cfd4e2'}`, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, boxShadow: on ? '0 10px 30px rgba(33,196,93,0.4)' : '0 6px 20px rgba(30,40,80,0.09)', transform: `scale(${on ? 1 + 0.08 * Math.min(1, pop(f, a)) : 1})` }}>
      {children}
    </div>
  );
};
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rev = wf(scene, 3, 'seventy five', 1);
  const gx = 700, gy = 440; // right edge of the green card, its middle
  const ex = 1000;
  return (
    <>
      <TexS x={960} y={160} start={wf(scene, 0, 'forty five')} tex={String.raw`45 \times 55`} size={104} />
      {/* line 0: one odd filling goes with any even filling */}
      <Card x={140} y={390} w={560} h={100} start={L(0, 0.1)} end={L(1, 0)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 50, fontWeight: 900, color: GRN }}>one odd filling</div>
      </Card>
      {[330, 440, 550].map((y, k) => (
        <Card key={k} x={ex} y={y} w={640} h={100} start={L(0, 0.3 + 0.1 * k)} end={L(1, 0)} color={VIO} bg={VF}>
          <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 50, fontWeight: 900, color: VIO }}>{['an even filling', 'another one', 'and another'][k]}</div>
        </Card>
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(0, 0.35), 10) * (1 - ease(f, L(1, 0) - 8, 8)) }}>
        {[380, 490, 600].map((y, k) => (
          <line key={k} x1={gx} y1={gy} x2={ex} y2={y} stroke={MUT} strokeWidth={6} strokeLinecap="round" />
        ))}
      </svg>
      {/* line 1: the multiplication in two pieces */}
      <Parts x={560} y={320} parts={[
        [<Tex key="a" tex={String.raw`45 \times 50 =`} size={72} />, L(1, 0)],
        [<Tex key="b" tex="2250" size={72} />, wf(scene, 1, 'two thousand')],
      ]} />
      <Parts x={1400} y={320} parts={[
        [<Tex key="a" tex={String.raw`45 \times 5 =`} size={72} />, wf(scene, 1, 'forty five', 0, 1)],
        [<Tex key="b" tex="225" size={72} />, wf(scene, 1, 'two hundred', 0, 1)],
      ]} />
      {/* line 2: the sum, answer still hidden */}
      <TexS x={960} y={440} start={L(2, 0.1)} end={rev} tex={String.raw`2250 + 225 = {?}`} size={88} />
      <TexS x={960} y={440} start={rev} tex={String.raw`2250 + 225 = \textcolor{#21c45d}{2475}`} size={88} />
      {[660, 1260].map((x, k) => (
        <Show key={k} x={x} y={580} start={L(2, 0.5)} center>
          <Btn lit={k === 1} at={rev}>{k === 0 ? 'more than 3,000' : 'fewer than 3,000'}</Btn>
        </Show>
      ))}
      <ChoiceRow x={960} y={730} center size={52} start={() => L(2, 0.5)} hi={{ i: 2, at: rev }} />
      <Confetti x={1330} y={440} start={rev} seed={11} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: dots and dividers ----------
const DP = 78; // dot pitch: a divider fits between two dots
const DX = (i: number) => 648 + DP * i; // dot i centre x (nine dots, i = 0..8)
const DY = 400;
const gapX = (afterDot: number) => DX(afterDot - 1) + DP / 2; // a divider after `afterDot` dots
const Dots: React.FC<{ start: number; end: number; divs: number[]; divAt: number[]; lock?: { i: number; at: number } }> = ({ start, end, divs, divAt, lock }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(9).map((i) => {
        const locked = lock && lock.i === i && f >= lock.at;
        return <div key={i} style={{ position: 'absolute', left: DX(i) - 21, top: DY - 21, width: 42, height: 42, borderRadius: 21, background: locked ? AMB : GRN, boxShadow: '0 3px 8px rgba(12,194,129,0.35)' }} />;
      })}
      {divs.map((x, k) => {
        const p = ease(f, divAt[k], 14);
        return <div key={k} style={{ position: 'absolute', left: x - 7, top: DY - 70 - (1 - p) * 90, width: 14, height: 140, borderRadius: 7, background: VIO, opacity: p }} />;
      })}
    </div>
  );
};
/** One spot of the row: a dot or a divider. */
const Spot: React.FC<{ div: boolean }> = ({ div }) => (
  <div style={{ width: 72, height: 72, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${div ? VIO : '#cfd4e2'}`, background: div ? VF : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={div ? { width: 12, height: 50, borderRadius: 6, background: VIO } : { width: 36, height: 36, borderRadius: 18, background: GRN }} />
  </div>
);
/** A divider that hops slot to slot (no tween between slots): slot `from` until t0, then one slot every `step` frames up to `to`. */
const hop = (f: number, from: number, to: number, t0: number, step: number) => Math.min(to, from + Math.max(0, Math.floor((f - t0) / step) + (f >= t0 ? 1 : 0)));

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const grp = [[0, 1], [2, 5], [6, 8]];
  const sizes = ['2', '4', '3'];
  const tEleven = wf(scene, 3, 'eleven');
  const tTen = wf(scene, 3, 'then ten', 1);
  const tHalve = wf(scene, 3, 'halve');
  const t55 = wf(scene, 3, 'fifty five', 1);
  const o10 = wf(scene, 6, 'ten times');
  const o9 = wf(scene, 6, 'nine');
  const o2 = wf(scene, 6, 'over two');
  const o45 = wf(scene, 6, 'forty five', 1);
  // line 4: one divider hops to the end (an empty group), then the other one: all nine dots in one group
  const s2 = hop(f, 6, 9, L(4, 0.08), 8);
  const d2 = gapX(s2) + (s2 === 9 ? 24 : 0); // side by side when both stand at the end
  const d1 = gapX(hop(f, 2, 9, wf(scene, 4, 'nine'), 5));
  return (
    <>
      <TexS x={960} y={175} start={L(0, 0.2)} end={L(2, 0)} tex={String.raw`\square + \square + \square = 9`} size={76} />
      {/* line 1: nine dots, two dividers, three groups */}
      <Dots start={L(1, 0.06)} end={L(2, 0)} divs={[gapX(2), gapX(6)]} divAt={[L(1, 0.4), L(1, 0.5)]} />
      {grp.map(([a, b], k) => (
        <Show key={k} x={(DX(a) + DX(b)) / 2} y={450} start={L(1, 0.62 + k * 0.05)} end={L(2, 0)} center>
          <div style={{ width: (b - a) * DP + 46, height: 22, borderLeft: `6px solid ${MUT}`, borderRight: `6px solid ${MUT}`, borderBottom: `6px solid ${MUT}`, borderRadius: '0 0 14px 14px' }} />
          <div style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, color: MUT, marginTop: 6 }}>{sizes[k]}</div>
        </Show>
      ))}
      {/* line 2-3: eleven spots */}
      {range(11).map((i) => (
        <Show key={i} x={474 + 90 * i} y={300} start={L(2, 0.1) + i * 2} end={L(4, 0)}>
          <Spot div={i === 2 || i === 7} />
        </Show>
      ))}
      <TexS x={960} y={420} start={L(2, 0.5)} end={L(4, 0)} tex={String.raw`9 + 2 = 11`} size={72} />
      <Parts x={960} y={640} end={L(5, 0)} gap={0} parts={[
        [<Tex key="a" tex="11" size={76} color={BLU} />, tEleven],
        [<Tex key="b" tex={String.raw`{}\times 10`} size={76} color={BLU} />, tTen],
        [<Tex key="c" tex={String.raw`{}\div 2`} size={76} color={BLU} />, tHalve],
        [<Tex key="d" tex="{}= 55" size={76} color={BLU} />, t55],
      ]} />
      <Lbl x={960} y={545} start={tHalve} end={L(4, 0)} size={48} color={MUT}>swapping the 2 dividers changes nothing</Lbl>
      {/* line 4: an empty group is a 0; all nine dots in one group is a 9 */}
      <Dots start={L(4, 0)} end={L(5, 0)} divs={[d1, d2]} divAt={[L(4, 0), L(4, 0)]} />
      <Pillx x={1300} y={DY + 105} start={wf(scene, 4, 'zero')} end={wf(scene, 4, 'nine')} color={VIO} size={50}>empty group = 0</Pillx>
      <Show x={DX(0) - 25} y={DY + 40} start={wf(scene, 4, 'every group')} end={L(5, 0)}>
        <div style={{ boxSizing: 'border-box', width: 8 * DP + 50, height: 22, borderLeft: `6px solid ${OK}`, borderRight: `6px solid ${OK}`, borderBottom: `6px solid ${OK}`, borderRadius: '0 0 14px 14px' }} />
      </Show>
      <Pillx x={DX(4)} y={DY + 85} start={wf(scene, 4, 'every group')} end={L(5, 0)} color={OK} size={50}>9 is a digit</Pillx>
      {/* line 5: park one dot in the first group */}
      <Dots start={L(5, 0)} end={L(6, 0)} divs={[gapX(2), gapX(6)]} divAt={[L(5, 0), L(5, 0)]} lock={{ i: 0, at: L(5, 0.25) }} />
      <Pillx x={DX(2)} y={DY + 105} start={L(5, 0.3)} end={L(6, 0)} color={AMB} size={50}>first digit ≥ 1</Pillx>
      {/* line 6: eight dots and two dividers: ten spots */}
      {range(10).map((i) => (
        <Show key={i} x={555 + 90 * i} y={300} start={L(6, 0.1) + i * 2} end={L(7, 0)}>
          <Spot div={i === 1 || i === 6} />
        </Show>
      ))}
      <Show x={440} y={315} start={L(6, 0)} end={L(7, 0)}>
        <div style={{ width: 42, height: 42, borderRadius: 21, background: AMB }} />
      </Show>
      <TexS x={960} y={420} start={wf(scene, 6, 'ten spots')} end={L(7, 0)} tex={String.raw`8 + 2 = 10`} size={72} />
      <Parts x={960} y={540} end={L(7, 0)} gap={0} parts={[
        [<Tex key="a" tex="10" size={76} color={BLU} />, o10],
        [<Tex key="b" tex={String.raw`{}\times 9`} size={76} color={BLU} />, o9],
        [<Tex key="c" tex={String.raw`{}\div 2`} size={76} color={BLU} />, o2],
        [<Tex key="d" tex="{}= 45" size={76} color={BLU} />, o45],
      ]} />
      {/* line 7: same numbers as the tables */}
      <Card x={260} y={260} w={620} h={130} start={L(7, 0.1)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 54, fontWeight: 900, color: GRN }}>odd places: 45 <span style={{ color: OK }}>✓</span></div>
      </Card>
      <Card x={1040} y={260} w={620} h={130} start={L(7, 0.3)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 54, fontWeight: 900, color: VIO }}>even places: 55 <span style={{ color: OK }}>✓</span></div>
      </Card>
      <Pillx x={960} y={520} start={L(7, 0.6)} color={BLU} size={60}>total 9 or less</Pillx>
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
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => L(i + 1, 0);
  const sw = ease(f, L(6, 0.25), 22); // the two sum boxes swap places
  return (
    <>
      {/* A: 9 x 55 */}
      <TrapCard s={L(0, 0)} e={e(1)} letter="A" val="495">
        <TexS x={960} y={290} start={L(0, 0.3)} end={e(1)} tex={String.raw`9 \times 55 = 495`} size={92} color={RED} />
        <Lbl x={960} y={420} start={L(0, 0.35)} end={L(1, 0)} size={52} color={AMB} weight={900}>one way for each of the 9 first digits</Lbl>
        <Lbl x={960} y={420} start={L(1, 0.1)} end={e(1)} size={52} color={MUT}>first digit 1: places 3 and 5</Lbl>
        <Pairs y={520} sum={8} list={[[0, 8], [1, 7], [2, 6], [3, 5], [4, 4]]} start={L(1, 0.3)} end={e(1)} step={10} color={RED} soft={RF} />
        <Lbl x={960} y={640} start={L(1, 0.7)} end={e(1)} size={56} color={RED} weight={900}>many different fillings, not 1</Lbl>
      </TrapCard>
      {/* B: 45 x 45 */}
      <TrapCard s={L(2, 0)} e={e(2)} letter="B" val="2025">
        <TexS x={960} y={290} start={L(2, 0.1)} end={e(2)} tex={String.raw`45 \times 45 = 2025`} size={92} color={RED} />
        <Show x={0} y={0} start={L(2, 0.05)} end={e(2)} style={{ width: 1920, height: 1080 }}>
          <Strip y={520} s={0.75} specs={[{ c: 'g', at: 0 }, { t: '0', c: 'v', at: L(2, 0.45) }, { c: 'g', at: 0 }, { c: 'v', at: 0 }, { c: 'g', at: 0 }, { c: 'v', at: 0 }]} />
        </Show>
        <Lbl x={960 + (690 - 960) * 0.75} y={592} start={L(2, 0.55)} end={e(2)} size={84} color={OK} weight={900}>✓</Lbl>
        <Lbl x={960} y={705} start={L(2, 0.6)} end={e(2)} size={52} color={RED}>bans a 0 in place 2, where 0 is fine</Lbl>
      </TrapCard>
      {/* D: 55 x 55 */}
      <TrapCard s={L(3, 0)} e={e(3)} letter="D" val="3025">
        <TexS x={960} y={290} start={L(3, 0.2)} end={e(3)} tex={String.raw`55 \times 55 = 3025`} size={92} color={RED} />
        <Show x={0} y={0} start={L(3, 0.4)} end={e(3)} style={{ width: 1920, height: 1080 }}>
          <Strip y={520} s={0.75} specs={[{ t: '0', c: 'r', at: L(3, 0.5) }, { c: 'v', at: 0 }, { c: 'g', at: 0 }, { c: 'v', at: 0 }, { c: 'g', at: 0 }, { c: 'v', at: 0 }]} />
        </Show>
        <Lbl x={960} y={680} start={L(3, 0.55)} end={e(3)} size={52} color={AMB} weight={900}>lets the first digit be 0</Lbl>
      </TrapCard>
      {/* the numbers that don't exist */}
      <Lbl x={960} y={180} start={L(4, 0.1)} size={58} color={RED} weight={900}>D still counts these</Lbl>
      <Show x={960} y={290} start={L(4, 0.3)} center>
        <div style={{ display: 'flex', gap: 18 }}>
          {['0', '9', '9', '0', '0', '0'].map((v, j) => (
            <div key={j} style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${RED}`, background: RF, color: RED, fontSize: 84, fontWeight: 900, textAlign: 'center', lineHeight: '138px' }}>{v}</div>
          ))}
        </div>
      </Show>
      <StrikeLine x={465} y={362} w={150} start={L(4, 0.5)} />
      <Lbl x={960} y={470} start={L(4, 0.55)} size={52} color={RED}>a zero up front</Lbl>
      <Pillx x={960} y={600} start={L(4, 0.8)} color={RED} size={60}>99,000 has 5 digits</Pillx>
      {/* E: 2475 x 2, then the swap */}
      <TrapCard s={L(5, 0)} e={INF} letter="E" val="4950">
        <TexS x={960} y={290} start={L(5, 0.2)} end={L(6, 0)} tex={String.raw`2475 \times 2 = 4950`} size={92} color={RED} />
        <Lbl x={960} y={450} start={L(5, 0.3)} end={L(6, 0)} size={52} color={AMB} weight={900}>doubled for swapping the two sums</Lbl>
        <Show x={450 + 600 * sw} y={420} start={L(6, 0.05)}>
          <div style={{ width: 420, height: 100, boxSizing: 'border-box', background: GF, border: `6px solid ${GRN}`, borderRadius: 28, textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>odd 9</div>
        </Show>
        <Show x={1050 - 600 * sw} y={420} start={L(6, 0.05)}>
          <div style={{ width: 420, height: 100, boxSizing: 'border-box', background: VF, border: `6px solid ${VIO}`, borderRadius: 28, textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: VIO }}>even 9</div>
        </Show>
        <Pillx x={960} y={600} start={L(6, 0.65)} color={AMB} size={60}>same case, no new count</Pillx>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip cx={CX4} y={290} specs={[]} />
      <Badges y={290} p={0} sum={10} />
      <QCard x={210} y={480} w={1500} start={L(0, 0.25)} size={58}>
        How many <Mark on={L(0, 0.3)}>four-digit</Mark> numbers are <Mark on={L(0, 0.5)}>divisible by 11</Mark> and have digits that <Mark on={L(0, 0.7)}>add up to 10</Mark>?
      </QCard>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={CX4} y={172} s={0.6} specs={[]} />
    <Badges y={172} p={1} sum={10} />
    <QCard x={100} y={300} w={1200} start={0} size={52}>
      How many <Mark on={0}>four-digit</Mark> numbers are divisible by 11 and have digits that add up to 10?
    </QCard>
    <Pillx x={700} y={600} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const labelAt = range(4).map((k) => L(0, 0.1) + k * 14);
  const cs: ('g' | 'v')[] = ['g', 'v', 'g', 'v'];
  const [c1, c3, c2, c4] = sq(scene, 0, 'one three two four');
  const ca = [c1, c2, c3, c4];
  const five = wf(scene, 1, 'five');
  const zero = wf(scene, 1, 'zero');
  const odd5 = wf(scene, 2, 'five ways');
  const specs: TileSpec[] = cs.map((c, k) => ({ c, at: ca[k] }));
  const ax = (u: number) => 610 + 70 * u;
  const rev = wf(scene, 5, 'thirty');
  return (
    <>
      <Strip cx={CX4} y={250} specs={specs} labelAt={labelAt} />
      {/* boxes with the sums */}
      <Card x={440} y={380} w={440} h={100} start={L(0, 0.55)} end={L(3, 0)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>
          odd sum <span style={{ color: C.ink }}>= {f < five ? '?' : 5}</span>
        </div>
      </Card>
      <Card x={1040} y={380} w={440} h={100} start={L(0, 0.8)} end={L(3, 0)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: VIO }}>
          even sum <span style={{ color: C.ink }}>= {f < five ? '?' : 5}</span>
        </div>
      </Card>
      {/* line 1: the difference is at most 10, so not 11 */}
      <Show x={ax(0)} y={650} start={L(1, 0.1)} end={L(2, 0)}>
        <div style={{ width: 70 * 10, height: 26, borderRadius: 13, background: BLU }} />
      </Show>
      <Show x={ax(10)} y={650} start={L(1, 0.2)} end={L(2, 0)}>
        <div style={{ width: 70, height: 26, borderRadius: 13, background: RF, border: `4px dashed ${RED}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={ax(0)} y={685} start={L(1, 0.1)} end={L(2, 0)} size={48}>0</Lbl>
      <Lbl x={ax(10)} y={685} start={L(1, 0.1)} end={L(2, 0)} size={48} color={BLU}>10</Lbl>
      <Lbl x={ax(11)} y={685} start={L(1, 0.2)} end={L(2, 0)} size={48} color={RED}>11</Lbl>
      <Lbl x={960} y={540} start={L(1, 0.05)} end={zero} size={52} color={MUT}>difference: at most 10</Lbl>
      <Pillx x={960} y={540} start={zero} end={L(2, 0)} color={OK} size={54}>difference = 0</Pillx>
      {/* line 2: odd places, first digit not 0 */}
      <Lbl x={960} y={500} start={L(2, 0.05)} end={L(3, 0)} size={52} color={GRN} weight={900}>odd places</Lbl>
      <Pairs y={570} sum={5} list={[[1, 4], [2, 3], [3, 2], [4, 1], [5, 0], [0, 5]]} strikeIdx={5} start={wf(scene, 2, 'one and')} step={16} end={L(3, 0)} color={GRN} soft={GF} />
      <Lbl x={960} y={690} start={odd5} end={L(3, 0)} size={64} color={GRN} weight={900}>5 ways</Lbl>
      {/* line 3: even places, a zero is fine */}
      <Lbl x={960} y={500} start={L(3, 0.05)} end={L(4, 0)} size={52} color={VIO} weight={900}>even places</Lbl>
      <Pairs y={570} sum={5} start={wf(scene, 3, 'zero and')} step={13} end={L(4, 0)} color={VIO} soft={VF} />
      <Lbl x={960} y={690} start={wf(scene, 3, 'six ways')} end={L(4, 0)} size={64} color={VIO} weight={900}>6 ways</Lbl>
      <Lbl x={660} y={375} start={L(3, 0)} size={56} color={GRN} weight={900}>odd: 5 ways</Lbl>
      <Lbl x={1260} y={375} start={L(4, 0)} size={56} color={VIO} weight={900}>even: 6 ways</Lbl>
      {/* lines 4-5 */}
      <TexS x={960} y={470} start={L(4, 0.1)} end={rev} tex={String.raw`5 \times 6 = {?}`} size={104} />
      <TexS x={960} y={470} start={rev} tex={String.raw`5 \times 6 = \textcolor{#21c45d}{30}`} size={104} />
      <Pillx x={960} y={670} start={rev} color={OK} size={64}>30 numbers</Pillx>
      <Confetti x={1150} y={520} start={rev} seed={21} />
      <Chime start={lineEnd(scene, 5)} />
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
        [<span key="d" style={{ fontSize: 64, fontWeight: 900 }}>= total</span>, L(0, 0.65)],
      ]} gap={24} />
      <TexS x={960} y={410} start={L(0, 0.72)} end={L(1, 0)} tex={String.raw`\text{rule for 11: difference } 0,\ \pm 11,\ \pm 22,\ \dots`} size={58} color={BLU} />
      <Pillx x={960} y={560} start={L(0, 0.82)} end={L(1, 0)} color={OK} size={54}>the rule fixes the split</Pillx>
      <Card x={260} y={250} w={1400} h={400} start={L(1, 0.05)} end={L(2, 0)} color={GRN} />
      <Lbl x={960} y={290} start={L(1, 0.2)} end={L(2, 0)} size={70} weight={900} color={GRN}>count each group</Lbl>
      <Lbl x={960} y={405} start={L(1, 0.45)} end={L(2, 0)} size={70} weight={900} color={RED}>first digit ≠ 0</Lbl>
      <Lbl x={960} y={520} start={L(1, 0.7)} end={L(2, 0)} size={70} weight={900} color={BLU}>multiply</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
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

// YouTube thumbnail (`<slug>-thumb`): six big neutral "?" tiles with the two badges. No answer, no choices, no odd/even colours.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Over or', 'Under', <span key="u" style={{ color: RED }}>3,000?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {range(6).map((k) => (
        <div key={k} style={{ position: 'absolute', left: (k % 3) * 205, top: Math.floor(k / 3) * 205 + 20, width: 190, height: 190, boxSizing: 'border-box', borderRadius: 30, border: '9px solid #9aa6c0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: '#9aa6c0', boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 60, top: 470, background: BLU, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>= 18</div>
      <div style={{ position: 'absolute', left: 360, top: 480, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(3deg)' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
