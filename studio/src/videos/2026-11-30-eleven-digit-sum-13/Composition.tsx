import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-eleven-digit-sum-13';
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
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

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

/** `sum = 13` and `÷ 11` badges. p=0: big strip (stacked on the right); p=1: parked beside the 0.6-scale strip. */
const BadgeChip: React.FC<{ x: number; y: number; text: string; pulse?: number }> = ({ x, y, text, pulse = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.14 * pulse})`, background: '#fff', border: `5px solid ${BLU}`, color: BLU, borderRadius: 999, padding: '6px 28px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
);
const Badges: React.FC<{ y: number; p?: number; pulse1?: number; pulse2?: number; opacity?: number }> = ({ y, p = 1, pulse1, pulse2, opacity = 1 }) => {
  const f = useCurrentFrame();
  const big = { a: [1680, y - 50], b: [1680, y + 50] };
  const small = { a: [1480, y], b: [1745, y] };
  const m = (u: number[], v: number[]) => [u[0] + (v[0] - u[0]) * p, u[1] + (v[1] - u[1]) * p];
  const a = m(big.a, small.a), b = m(big.b, small.b);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <BadgeChip x={a[0]} y={a[1]} text="sum = 13" pulse={pulse1 === undefined ? 0 : bump(f, pulse1)} />
      <BadgeChip x={b[0]} y={b[1]} text="÷ 11" pulse={pulse2 === undefined ? 0 : bump(f, pulse2)} />
    </div>
  );
};

/** Top-parked strip (scale 0.6) with its badges. */
const TopStrip: React.FC<{ specs?: TileSpec[]; cx?: number[]; labelAt?: number[] }> = ({ specs, cx = CX, labelAt }) => (
  <>
    <Strip cx={cx} y={165} s={0.6} specs={specs ?? []} labelAt={labelAt} />
    <Badges y={165} p={1} />
  </>
);

// ---------- cards: question, choices ----------
const CHOICES = ['198', '263', '271', '273', '346'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: { i: number; at: number }; size?: number; center?: boolean }> = ({ x, y, start, hi, size = 48, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: center ? 'translateX(-50%)' : undefined }}>
      {CHOICES.map((c, i) => {
        const s = start ? start(i) : 0;
        const on = hi && hi.i === i && f >= hi.at;
        const p = ease(f, s, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${on ? 1 + 0.12 * pop(f, hi!.at) - 0.12 : 1})`, background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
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
const Q6 = (m1: number, m2: number, m3: number) => (
  <>
    How many <Mark on={m1}>six-digit</Mark> numbers are <Mark on={m2}>divisible by 11</Mark> and have digits that <Mark on={m3}>add up to 13</Mark>?
  </>
);

// ---------- pair chips and tables ----------
const pairsOf = (sum: number): [number, number][] => range(10).map((a) => [a, sum - a] as [number, number]).filter(([a, b]) => b >= 0 && b <= 9);
const Pairs: React.FC<{ y: number; sum: number; start: number; step?: number; end?: number; color: string; soft: string; cx?: number }> = ({ y, sum, start, step = 8, end, color, soft, cx = 960 }) => {
  const ps = pairsOf(sum);
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  const pitch = 158;
  const x0 = cx - (ps.length * pitch) / 2 + pitch / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: end === undefined ? 1 : 1 - ease(f, end - 8, 8) }}>
      {ps.map(([a, b], i) => {
        const p = pop(f, start + i * step);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch - 72, top: y, width: 144, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start + i * step, 5), background: soft, border: `4px solid ${color}`, borderRadius: 18, padding: '6px 0', fontSize: 48, fontWeight: 800, color: C.ink }}>
            {a}+{b}
          </div>
        );
      })}
    </div>
  );
};

const waysOf = (d: number) => {
  const s = 12 - d;
  return s <= 9 ? s + 1 : 19 - s;
};
const TCX = (d: number) => 640 + 125 * d;
const TY = { digit: 300, add: 380, ways: 460 };
/** The case table, laid out sideways: one column per first digit. */
const Table: React.FC<{ color: string; soft: string; labelAt: number; digitAt: (d: number) => number | null; colAt: (d: number) => number | null; glow?: { d: number; at: number }; end?: number; zeroTag?: number; labels?: [string, string, string] }> = ({
  color, soft, labelAt, digitAt, colAt, glow, end, zeroTag, labels = ['first digit', 'other two add to', 'ways'],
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
              <Lbl x={TCX(d)} y={TY.add} start={ca} end={end} size={56}>{12 - d}</Lbl>
              <Lbl x={TCX(d)} y={TY.ways - 2} start={ca + 6} end={end} size={isGlow ? 74 : 60} weight={900} color={color} style={isGlow ? { textShadow: `0 0 22px ${color}` } : undefined}>{waysOf(d)}</Lbl>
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
  const sc = 1 + 0.04 * bump(f, L(0, 0.1));
  const lit = (f: number) => f;
  void lit;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${sc})`, transformOrigin: '960px 400px' }}>
        <Strip y={400} specs={range(6).map(() => ({}))} />
      </div>
      <Badges y={400} p={0} pulse1={L(0, 0.45)} pulse2={L(0, 0.75)} />
      <Lbl x={960} y={235} start={L(0, 0.1)} size={56} color={MUT} weight={900}>6 digits</Lbl>
      {[700, 1220].map((x, k) => (
        <Show key={k} x={x} y={620} start={L(1, 0.25 + k * 0.1)} center>
          <div style={{ width: 460, height: 110, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid #cfd4e2`, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.09)' }}>
            {k === 0 ? 'more than 200' : 'fewer than 200'}
          </div>
        </Show>
      ))}
      <Pillx x={960} y={520} start={L(1, 0.65)} color={AMB} size={52}>Guess now!</Pillx>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, 6, 24);
  const y = 400 + (165 - 400) * p;
  const s = 1 + (0.6 - 1) * p;
  return (
    <>
      <Strip y={y} s={s} specs={[]} />
      <Badges y={y} p={p} />
      <QCard x={210} y={265} w={1500} start={18} size={60}>{Q6(L(1, 0.6), L(1, 0.7), L(2, 0.5))}</QCard>
      <ChoiceRow x={960} y={560} center start={(i) => L(3, [0.12, 0.3, 0.5, 0.68, 0.88][i])} size={52} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TopStrip />
      <Lbl x={690} y={218} start={L(0, 0.25)} size={64} color={RED} weight={900} style={{ textDecoration: 'line-through' }}>0</Lbl>
      <Lbl x={780} y={225} start={L(0, 0.5)} size={48} color={RED} center={false}>not 0</Lbl>
      <Lbl x={1060} y={225} start={L(0, 0.05)} size={52} color={MUT}>6 digits</Lbl>
      <Card x={260} y={310} w={1400} h={380} start={L(1, 0.02)}>
        <div style={{ padding: '14px 30px', fontSize: 44, fontWeight: 800, color: MUT }}>What we know</div>
      </Card>
      <TexS x={960} y={410} start={L(1, 0.2)} tex={String.raw`\square + \square + \square + \square + \square + \square = 13`} size={68} />
      <Pillx x={960} y={560} start={L(1, 0.62)} color={BLU} size={56}>multiple of 11</Pillx>
    </>
  );
};

// ---------- pause scenes ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <TopStrip />
    <QCard x={100} y={260} w={1200} start={0} size={52}>{Q6(INF, INF, INF)}</QCard>
    <ChoiceRow x={100} y={520} size={46} />
    <Pillx x={700} y={680} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const oddAt = [L(1, 0.25), L(1, 0.33), L(1, 0.42)];
  const evenAt = [L(1, 0.58), L(1, 0.7), L(1, 0.8)];
  const specs: TileSpec[] = [0, 1, 2, 3, 4, 5].map((k) => ({ c: k % 2 === 0 ? 'g' : 'v', at: k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2] }));
  const labelAt = range(6).map((k) => L(0, 0.64) + k * 12);
  return (
    <>
      <Strip y={260} specs={specs} labelAt={labelAt} />
      <Badges y={260} p={0} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <Show key={k} x={CX[k] - 75} y={347} start={k % 2 === 0 ? oddAt[k / 2] : evenAt[(k - 1) / 2]}>
          <div style={{ width: 150, height: 14, borderRadius: 7, background: k % 2 === 0 ? GRN : VIO }} />
        </Show>
      ))}
      <Card x={450} y={398} w={440} h={110} start={L(1, 0.12)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 54, fontWeight: 900, color: GRN }}>odd sum</div>
      </Card>
      <Card x={1030} y={398} w={440} h={110} start={L(1, 0.5)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '98px', fontSize: 54, fontWeight: 900, color: VIO }}>even sum</div>
      </Card>
      <Card x={310} y={570} w={1300} h={230} start={L(2, 0.05)} end={L(3, 0)} color={BLU} />
      <Parts x={960} y={595} end={L(3, 0)} parts={[
        [<Tex key="a" tex={String.raw`\textcolor{#0cc281}{\text{odd sum}} - \textcolor{#7b61ff}{\text{even sum}} =`} size={54} />, L(2, 0.2)],
        [<Tex key="b" tex={String.raw`0,\ \pm 11,\ \pm 22,\ \dots`} size={54} />, L(2, 0.4)],
      ]} />
      <TexS x={960} y={690} start={L(2, 0.62)} end={L(3, 0)} tex={String.raw`\Rightarrow\ \text{divisible by } 11`} size={64} color={BLU} />
      {[
        [String.raw`10 = 11 - 1`, 400, L(3, 0.18), false],
        [String.raw`100 = 99 + 1`, 900, L(3, 0.42), false],
        [String.raw`1000 = 1001 - 1`, 1470, L(3, 0.7), true],
      ].map(([tex, x, st, grey], i) => (
        <Show key={i} x={x as number} y={600} start={st as number} center style={{ opacity: grey ? 0.45 : 1 }}>
          <div style={{ background: '#fff', borderRadius: 22, padding: '14px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <Tex tex={tex as string} size={52} color={grey ? MUT : C.ink} />
          </div>
        </Show>
      ))}
      <Lbl x={1470} y={715} start={L(3, 0.8)} size={48} color={MUT}>and so on</Lbl>
    </>
  );
};

// ---------- solution 1: odd + even = 13 -> 12 and 1 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ax = (u: number) => 410 + 50 * u;
  const digs = ['9', '1', '3', '0', '0', '0'];
  const specs: TileSpec[] = digs.map((t, k) => ({ t, c: k % 2 === 0 ? 'g' : 'v', at: L(5, 0.2) + k * 4 }));
  const f = useCurrentFrame();
  return (
    <>
      <Strip y={165} s={0.6} specs={specs.map((sp) => (f < L(5, 0.2) - 1 ? { c: sp.c, at: 0 } : sp))} />
      <Badges y={165} p={1} />
      <TexS x={960} y={238} start={L(0, 0.15)} end={L(4, 0)} tex={String.raw`\textcolor{#0cc281}{\text{odd}} + \textcolor{#7b61ff}{\text{even}} = 13`} size={62} />
      <TexS x={960} y={322} start={L(3, 0.12)} end={L(4, 0)} tex={String.raw`\textcolor{#0cc281}{\text{odd}} - \textcolor{#7b61ff}{\text{even}} = \pm 11`} size={62} />
      {/* the two sum boxes */}
      <Card x={450} y={410} w={420} h={100} start={L(0, 0.35)} end={L(5, 0)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>
          odd{' '}
          <span style={{ color: C.ink, opacity: ease(f, L(3, 0.6), 8) }}>= 12</span>
        </div>
      </Card>
      <Card x={1050} y={410} w={420} h={100} start={L(0, 0.5)} end={L(5, 0)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: VIO }}>
          even{' '}
          <span style={{ color: C.ink, opacity: ease(f, L(3, 0.72), 8) }}>= 1</span>
        </div>
      </Card>
      <TexS x={960} y={412} start={L(1, 0.3)} end={L(3, 0)} tex={String.raw`\neq`} size={84} color={RED} />
      {/* difference 0, difference 22 */}
      <TexS x={430} y={535} start={L(1, 0.55)} end={L(3, 0)} tex={String.raw`\text{difference} = 0`} size={56} center={false} />
      <StrikeLine x={425} y={565} w={450} start={L(1, 0.8)} end={L(3, 0)} />
      <TexS x={1090} y={535} start={L(2, 0.08)} end={L(3, 0)} tex={String.raw`\text{difference} = 22`} size={56} center={false} />
      <StrikeLine x={1085} y={565} w={450} start={L(2, 0.2)} end={L(3, 0)} />
      <Show x={ax(0)} y={730} start={L(2, 0.3)} end={L(3, 0)}>
        <div style={{ width: 50 * 13, height: 26, borderRadius: 13, background: BLU }} />
      </Show>
      <Show x={ax(13)} y={730} start={L(2, 0.34)} end={L(3, 0)}>
        <div style={{ width: 50 * 9, height: 26, borderRadius: 13, background: RF, border: `4px dashed ${RED}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={ax(0)} y={760} start={L(2, 0.3)} end={L(3, 0)} size={48}>0</Lbl>
      <Lbl x={ax(13)} y={760} start={L(2, 0.38)} end={L(3, 0)} size={48} color={BLU}>13</Lbl>
      <Lbl x={ax(22)} y={760} start={L(2, 0.14)} end={L(3, 0)} size={48} color={RED}>22</Lbl>
      <Pillx x={960} y={640} start={L(2, 0.72)} end={L(3, 0)} color={OK} size={54}>difference = 11</Pillx>
      <Show x={ax(11) - 17} y={724} start={L(2, 0.76)} end={L(3, 0)}>
        <div style={{ width: 34, height: 38, borderRadius: 19, background: OK, border: '5px solid #fff' }} />
      </Show>
      {/* two cases */}
      <Card x={100} y={590} w={780} h={130} start={L(4, 0.3)} end={L(5, 0)} color={GRN}>
        <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 52, fontWeight: 900 }}>
          Case 1: <span style={{ color: GRN }}>odd 12</span>, <span style={{ color: VIO }}>even 1</span>
        </div>
      </Card>
      <Card x={1040} y={590} w={780} h={130} start={L(4, 0.55)} end={L(5, 0)} color={VIO}>
        <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 52, fontWeight: 900 }}>
          Case 2: <span style={{ color: GRN }}>odd 1</span>, <span style={{ color: VIO }}>even 12</span>
        </div>
      </Card>
      <Lbl x={960} y={750} start={L(4, 0.82)} end={L(5, 0)} size={60} color={AMB} weight={900}>Two cases!</Lbl>
      {/* example 913000 */}
      <Parts x={640} y={300} parts={[
        [<span key="a" style={{ fontSize: 62, fontWeight: 900, color: GRN }}>9 + 3 + 0 = 12</span>, L(5, 0.5)],
      ]} />
      <Parts x={1280} y={300} parts={[
        [<span key="a" style={{ fontSize: 62, fontWeight: 900, color: VIO }}>1 + 0 + 0 = 1</span>, L(5, 0.78)],
      ]} />
      <Pillx x={960} y={470} start={L(5, 0.25)} color={BLU} size={100}>913,000</Pillx>
    </>
  );
};

// ---------- solution 1: case 1 ----------
const SolCase1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const colAt = (d: number): number | null => {
    if (d === 0) return null;
    if (d <= 3) return L(2 + d, 0.06);
    return L(6, 0.25 + (d - 4) * 0.105);
  };
  const sums = [11, 10, 9];
  return (
    <>
      <TopStrip specs={oddEven(6).map((c) => ({ c }))} />
      <Parts x={960} y={212} parts={[
        [<span key="a" style={{ fontSize: 56, fontWeight: 900 }}>Case 1: </span>, L(0, 0.05)],
        [<span key="b" style={{ fontSize: 56, fontWeight: 900, color: GRN }}>odd 12</span>, L(0, 0.3)],
        [<span key="c" style={{ fontSize: 56, fontWeight: 900 }}>,</span>, L(0, 0.3)],
        [<span key="d" style={{ fontSize: 56, fontWeight: 900, color: VIO }}>even 1</span>, L(0, 0.65)],
      ]} gap={12} />
      {/* even-place mini strips */}
      {[0, 1, 2].map((k) => (
        <Show key={k} x={480 + 480 * k} y={390} start={L(1, 0.42 + 0.14 * k)} end={L(2, 0.1)} center>
          <div style={{ display: 'flex', gap: 10 }}>
            {[0, 1, 2].map((j) => (
              <div key={j} style={{ width: 100, height: 100, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${VIO}`, background: j === k ? VIO : VF, color: j === k ? '#fff' : VIO, fontSize: 64, fontWeight: 900, textAlign: 'center', lineHeight: '88px' }}>{j === k ? 1 : 0}</div>
            ))}
          </div>
        </Show>
      ))}
      <Lbl x={960} y={290} start={L(1, 0.12)} end={L(2, 0.1)} size={52} color={VIO}>even places 2, 4, 6</Lbl>
      <Lbl x={960} y={520} start={L(1, 0.84)} end={L(2, 0.1)} size={70} color={VIO} weight={900}>3 ways</Lbl>
      <Table color={GRN} soft={GF} labelAt={L(2, 0.5)} digitAt={(d) => (d >= 1 ? L(2, 0.6) + d * 3 : null)} colAt={colAt} glow={{ d: 3, at: L(5, 0.8) }} />
      {sums.map((sum, k) => (
        <Pairs key={k} y={560} sum={sum} start={L(3 + k, 0.3)} end={L(4 + k, 0)} color={GRN} soft={GF} />
      ))}
      <Parts x={960} y={560} parts={[
        [<Tex key="a" tex={String.raw`8 + 9 + 10 + 9 + 8 + 7 + 6 + 5 + 4 =`} size={58} />, L(7, 0.12)],
        [<Tex key="b" tex="66" size={66} color={GRN} />, L(7, 0.82)],
      ]} />
      <Parts x={960} y={680} parts={[
        [<Tex key="a" tex={String.raw`66 \times 3 =`} size={66} />, L(8, 0.12)],
        [<Tex key="b" tex="198" size={72} color={OK} />, L(8, 0.78)],
      ]} />
      <Pillx x={1560} y={684} start={L(8, 0.78)} color={BLU} size={50}>Case 1</Pillx>
    </>
  );
};

// ---------- solution 1: case 2 ----------
const SolCase2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const specs: TileSpec[] = [
    { t: '1', c: 'g', at: L(1, 0.25) },
    { t: '', c: 'v', at: 0 },
    { t: '0', c: 'g', at: L(1, 0.42) },
    { t: '', c: 'v', at: 0 },
    { t: '0', c: 'g', at: L(1, 0.52) },
    { t: '', c: 'v', at: 0 },
  ];
  const f = useCurrentFrame();
  const specs2 = specs.map((sp) => (sp.t !== '' && f < (sp.at ?? 0) ? { ...sp, t: undefined } : sp));
  return (
    <>
      <TopStrip specs={oddEven(6).map((c) => ({ c }))} />
      <Parts x={960} y={212} parts={[
        [<span key="a" style={{ fontSize: 56, fontWeight: 900 }}>Case 2: </span>, L(0, 0.05)],
        [<span key="b" style={{ fontSize: 56, fontWeight: 900, color: GRN }}>odd 1</span>, L(0, 0.3)],
        [<span key="c" style={{ fontSize: 56, fontWeight: 900 }}>,</span>, L(0, 0.3)],
        [<span key="d" style={{ fontSize: 56, fontWeight: 900, color: VIO }}>even 12</span>, L(0, 0.65)],
      ]} gap={12} />
      <Show x={0} y={0} start={L(1, 0.1)} end={L(2, 0.05)} style={{ width: 1920, height: 1080 }}>
        <Strip y={430} specs={specs2} />
      </Show>
      <Lbl x={960} y={540} start={L(1, 0.8)} end={L(2, 0.05)} size={70} color={GRN} weight={900}>1 way</Lbl>
      <Table color={VIO} soft={VF} labelAt={L(2, 0.1)} digitAt={(d) => (d >= 1 ? L(2, 0.15) : L(2, 0.55))} colAt={(d) => (d === 0 ? L(3, 0.1) : d >= 1 ? L(2, 0.3) : null)} zeroTag={L(2, 0.55)} glow={{ d: 0, at: L(3, 0.7) }} />
      <Pairs y={600} sum={12} start={L(3, 0.36)} end={L(4, 0)} color={VIO} soft={VF} />
      <Parts x={960} y={640} parts={[
        [<Tex key="a" tex={String.raw`66 + 7 =`} size={72} />, L(4, 0.1)],
        [<Tex key="b" tex="73" size={80} color={OK} />, L(4, 0.62)],
      ]} />
      <Pillx x={1400} y={644} start={L(4, 0.62)} color={BLU} size={50}>Case 2</Pillx>
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rev = L(1, 0.28);
  return (
    <>
      <TexS x={620} y={170} start={L(0, 0.1)} tex="198" size={110} />
      <TexS x={790} y={170} start={L(0, 0.5)} tex="+" size={110} />
      <TexS x={940} y={170} start={L(0, 0.5)} tex="73" size={110} />
      <TexS x={1090} y={170} start={L(0, 0.9)} tex="=" size={110} />
      <TexS x={1290} y={160} start={rev} tex="271" size={130} color={OK} />
      <Lbl x={620} y={320} start={L(0, 0.3)} size={50} color={BLU}>Case 1</Lbl>
      <Lbl x={940} y={320} start={L(0, 0.7)} size={50} color={BLU}>Case 2</Lbl>
      {[700, 1220].map((x, k) => (
        <Show key={k} x={x} y={430} start={L(1, 0.0)} center>
          <Btn lit={k === 0} at={rev}>{k === 0 ? 'more than 200' : 'fewer than 200'}</Btn>
        </Show>
      ))}
      <ChoiceRow x={960} y={620} center size={56} start={() => L(1, 0.0)} hi={{ i: 2, at: rev }} />
      <Confetti x={1290} y={230} start={rev} seed={11} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};
const Btn: React.FC<{ lit: boolean; at: number; children: React.ReactNode }> = ({ lit, at: a, children }) => {
  const f = useCurrentFrame();
  const on = lit && f >= a;
  return (
    <div style={{ width: 460, height: 110, boxSizing: 'border-box', borderRadius: 28, background: on ? OK : '#fff', border: `6px solid ${on ? OK : '#cfd4e2'}`, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, boxShadow: on ? '0 10px 30px rgba(33,196,93,0.4)' : '0 6px 20px rgba(30,40,80,0.09)', transform: `scale(${on ? 1 + 0.08 * Math.min(1, pop(f, a)) : 1})` }}>
      {children}
    </div>
  );
};

// ---------- solution 2: dots and dividers ----------
const DX = (i: number) => 540 + 60 * i; // dot i centre x (i = 0..11)
const DY = 400;
const gapX = (afterDot: number) => DX(afterDot - 1) + 30; // divider after `afterDot` dots
const Dots: React.FC<{ start: number; end: number; divs: number[]; divAt: number[]; aside?: { from: number; to: number } }> = ({ start, end, divs, divAt, aside }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  const dy = aside ? 125 * ease(f, aside.from, 22) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(12).map((i) => {
        const moved = aside && i < 10;
        return <div key={i} style={{ position: 'absolute', left: DX(i) - 21 + (moved ? -( ease(f, aside!.from, 22)) * 0 : 0), top: DY - 21 - (moved ? dy : 0), width: 42, height: 42, borderRadius: 21, background: GRN, boxShadow: '0 3px 8px rgba(12,194,129,0.35)' }} />;
      })}
      {divs.map((x, k) => {
        const p = ease(f, divAt[k], 14);
        return <div key={k} style={{ position: 'absolute', left: x - 7, top: DY - 70 - (1 - p) * 90, width: 14, height: 140, borderRadius: 7, background: VIO, opacity: p }} />;
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // line 2: dividers drop in at 3 | 5 | 4, then one slides right to leave an empty last group
  const slide = ease(f, L(1, 0.78), 20);
  const d2 = gapX(8) + (gapX(12) + 30 - gapX(8)) * slide;
  const grp = [[0, 2], [3, 7], [8, 11]];
  const braces = f < L(1, 0.76);
  return (
    <>
      <TexS x={960} y={175} start={L(0, 0.2)} end={L(2, 0)} tex={String.raw`\square + \square + \square = 12`} size={76} />
      {/* L2: twelve dots, two dividers, three groups */}
      <Dots start={L(1, 0.06)} end={L(2, 0)} divs={[gapX(3), d2]} divAt={[L(1, 0.4), L(1, 0.5)]} />
      {braces &&
        grp.map(([a, b], k) => (
          <Show key={k} x={(DX(a) + DX(b)) / 2} y={450} start={L(1, 0.58 + k * 0.05)} end={L(1, 0.76)} center>
            <div style={{ width: (b - a) * 60 + 30, height: 22, borderLeft: `6px solid ${MUT}`, borderRight: `6px solid ${MUT}`, borderBottom: `6px solid ${MUT}`, borderRadius: '0 0 14px 14px' }} />
            <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, color: MUT, marginTop: 6 }}>{['1st', '2nd', '3rd'][k]}</div>
          </Show>
        ))}
      <Lbl x={960} y={520} start={L(1, 0.84)} end={L(2, 0)} size={54} color={VIO}>a group can be empty</Lbl>
      {/* L3: fourteen spots */}
      {range(14).map((i) => (
        <Show key={i} x={330 + 90 * i} y={300} start={L(2, 0.1) + i * 2} end={L(4, 0)}>
          <div style={{ width: 72, height: 72, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${i === 3 || i === 9 ? VIO : '#cfd4e2'}`, background: i === 3 || i === 9 ? VF : '#fff' }} />
        </Show>
      ))}
      <TexS x={960} y={420} start={L(2, 0.25)} end={L(4, 0)} tex={String.raw`12 + 2 = 14`} size={72} />
      <Parts x={960} y={540} end={L(4, 0)} gap={0} parts={[
        [<Tex key="a" tex="14" size={76} color={BLU} />, L(3, 0.04)],
        [<Tex key="b" tex={String.raw`{}\times 13`} size={76} color={BLU} />, L(3, 0.2)],
        [<Tex key="c" tex={String.raw`{}\div 2`} size={76} color={BLU} />, L(3, 0.4)],
        [<Tex key="d" tex="{}= 91" size={76} color={BLU} />, L(3, 0.86)],
      ]} />
      <Lbl x={960} y={650} start={L(3, 0.1)} end={L(4, 0)} size={48} color={MUT}>1st divider × 2nd ÷ swaps</Lbl>
      {/* L4: ten in the first group */}
      <Dots start={L(4, 0.0)} end={L(6, 0)} divs={[gapX(10), gapX(12)]} divAt={[L(4, 0.0), L(4, 0.0)]} aside={{ from: L(5, 0.06), to: 0 }} />
      <Show x={DX(0) - 40} y={DY + 70} start={L(4, 0.2)} end={L(5, 0)}>
        <div style={{ width: 10 * 60 + 20, height: 20, borderLeft: `6px solid ${RED}`, borderRight: `6px solid ${RED}`, borderBottom: `6px solid ${RED}`, borderRadius: '0 0 14px 14px' }} />
      </Show>
      <Pillx x={DX(4.5)} y={DY + 105} start={L(4, 0.25)} end={L(5, 0)} color={RED} size={50}>10 isn't a digit</Pillx>
      <Pillx x={960} y={DY + 220} start={L(4, 0.62)} end={L(5, 0)} color={AMB} size={50}>first group ≥ 10</Pillx>
      {/* L5: set the ten aside */}
      <Show x={DX(0) - 40} y={DY - 190} start={L(5, 0.06)} end={L(6, 0)} style={{ width: 10 * 60 + 40, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${AMB}`, background: AF }} />
      <Lbl x={DX(4.5)} y={DY - 275} start={L(5, 0.12)} end={L(6, 0)} size={52} color={AMB} weight={900}>set aside 10</Lbl>
      {range(4).map((i) => (
        <Show key={i} x={820 + i * 100} y={DY + 120} start={L(5, 0.5) + i * 4} end={L(6, 0)}>
          <div style={{ width: 80, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${i === 0 || i === 3 ? VIO : GRN}`, background: i === 0 || i === 3 ? VF : GF }} />
        </Show>
      ))}
      <Lbl x={1260} y={DY + 128} start={L(5, 0.55)} end={L(6, 0)} size={52} color={MUT} center={false}>4 slots</Lbl>
      <TexS x={960} y={DY + 235} start={L(5, 0.68)} end={L(6, 0)} tex={String.raw`4 \times 3 \div 2 = 6`} size={74} color={BLU} />
      {/* L6: three groups, 6 each */}
      {['1st', '2nd', '3rd'].map((t, k) => (
        <Show key={k} x={420 + 540 * k} y={290} start={L(6, 0.12 + 0.2 * k)} end={L(7, 0)} center>
          <div style={{ background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 30px', fontSize: 52, fontWeight: 800, color: C.ink }}>
            {t} group: <span style={{ color: RED, fontWeight: 900 }}>6</span>
          </div>
        </Show>
      ))}
      <Lbl x={960} y={410} start={L(6, 0.12)} end={L(7, 0)} size={52} color={MUT}>only one group can be that big</Lbl>
      <Parts x={960} y={520} end={L(7, 0)} parts={[
        [<Tex key="a" tex={String.raw`6 \times 3 =`} size={76} />, L(6, 0.55)],
        [<Tex key="b" tex={String.raw`18`} size={84} color={RED} />, L(6, 0.72)],
        [<span key="c" style={{ fontSize: 56, fontWeight: 900, color: RED }}>bad</span>, L(6, 0.8)],
      ]} />
      {/* L7: subtract */}
      <Parts x={960} y={250} parts={[
        [<Tex key="a" tex={String.raw`91 - 18 =`} size={80} />, L(7, 0.06)],
        [<Tex key="b" tex="73" size={88} color={OK} />, L(7, 0.3)],
      ]} end={INF} />
      <Parts x={960} y={400} parts={[
        [<Tex key="a" tex={String.raw`73 - 7 =`} size={80} />, L(7, 0.45)],
        [<Tex key="b" tex="66" size={88} color={OK} />, L(7, 0.92)],
      ]} />
      <Pillx x={1400} y={405} start={L(7, 0.6)} color={AMB} size={46}>zero first</Pillx>
      {/* L8: matches */}
      <Show x={1440} y={238} start={L(8, 0.06)} center={false}>
        <span style={{ fontSize: 50, fontWeight: 900, color: OK }}>✓ case 2</span>
      </Show>
      <Show x={1580} y={392} start={L(8, 0.18)} center={false}>
        <span style={{ fontSize: 50, fontWeight: 900, color: OK }}>✓ case 1</span>
      </Show>
      <Pillx x={960} y={600} start={L(8, 0.55)} color={BLU} size={60}>big totals, long tables</Pillx>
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
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => L(i + 1, 0);
  const waysRow = [7, 8, 9, 10, 9, 8, 7, 6, 5, 4];
  return (
    <>
      {/* A */}
      <TrapCard s={L(0, 0)} e={e(0)} letter="A" val="198">
        <Lbl x={960} y={310} start={L(0, 0.3)} end={e(0)} size={64} color={RED} weight={900}>case 1 only</Lbl>
        <Card x={270} y={430} w={640} h={140} start={L(0, 0.32)} end={e(0)} color={GRN}>
          <div style={{ textAlign: 'center', lineHeight: '128px', fontSize: 46, fontWeight: 900 }}>
            Case 1: <span style={{ color: GRN }}>odd 12</span>, <span style={{ color: VIO }}>even 1</span>
          </div>
        </Card>
        <Card x={1010} y={430} w={640} h={140} start={L(0, 0.58)} end={e(0)} color={MUT} dim={0.45}>
          <div style={{ textAlign: 'center', lineHeight: '128px', fontSize: 46, fontWeight: 900 }}>
            Case 2: <span style={{ color: GRN }}>odd 1</span>, <span style={{ color: VIO }}>even 12</span>
          </div>
        </Card>
        <Pillx x={1330} y={620} start={L(0, 0.78)} end={e(0)} color={RED} size={54}>forgot! + 73</Pillx>
      </TrapCard>
      {/* B */}
      <TrapCard s={L(1, 0)} e={e(1)} letter="B" val="263">
        <TexS x={960} y={290} start={L(1, 0.1)} end={e(1)} tex={String.raw`271 - 8 = 263`} size={92} color={RED} />
        <Lbl x={300} y={455} start={L(1, 0.38)} end={e(1)} size={44} color={MUT} center={false}>case 2 table: ways</Lbl>
        {waysRow.map((w, d) => (
          <Show key={d} x={430 + 125 * d} y={520} start={L(1, 0.38) + d * 2} end={e(1)} center>
            <div style={{ width: 96, height: 90, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${d === 1 && true ? RED : VIO}`, background: d === 1 ? RF : VF, textAlign: 'center', lineHeight: '80px', fontSize: 56, fontWeight: 900 }}>{w}</div>
          </Show>
        ))}
        <StrikeLine x={555 - 40} y={560} w={100} start={L(1, 0.62)} end={e(1)} />
        <Lbl x={555} y={640} start={L(1, 0.66)} end={e(1)} size={52} color={RED}>one 8 lost</Lbl>
      </TrapCard>
      {/* D */}
      <TrapCard s={L(2, 0)} e={e(2)} letter="D" val="273">
        <TexS x={960} y={290} start={L(2, 0.2)} end={e(2)} tex={String.raw`91 \times 3 = 273`} size={92} color={RED} />
        <Lbl x={960} y={450} start={L(2, 0.5)} end={e(2)} size={52} color={AMB} weight={900}>no bad groups removed</Lbl>
        <Card x={650} y={540} w={620} h={130} start={L(2, 0.72)} end={e(2)} color={MUT} dim={0.55}>
          <div style={{ textAlign: 'center', lineHeight: '118px', fontSize: 46, fontWeight: 900 }}>Case 2: odd 1, even 12</div>
        </Card>
        <StrikeLine x={660} y={600} w={600} start={L(2, 0.82)} end={e(2)} />
      </TrapCard>
      {/* E */}
      <TrapCard s={L(3, 0)} e={e(3)} letter="E" val="346">
        <TexS x={960} y={290} start={L(3, 0.2)} end={e(3)} tex={String.raw`91 \times 3 + 73 = 346`} size={88} color={RED} />
        <Lbl x={760} y={450} start={L(3, 0.25)} end={e(3)} size={50} color={AMB} weight={900}>nothing removed</Lbl>
        <Lbl x={1250} y={450} start={L(3, 0.5)} end={e(3)} size={50} color={VIO} weight={900}>+ case 2</Lbl>
      </TrapCard>
      {/* the numbers that don't exist */}
      <Lbl x={960} y={180} start={L(4, 0.1)} size={58} color={RED} weight={900}>91 still counts these</Lbl>
      {[[560, ['12', '0', '0'], 0], [1360, ['0', '6', '6'], 1]].map(([cx, vals, k], i) => (
        <Show key={i} x={cx as number} y={290} start={L(4, 0.3 + 0.25 * i)} center>
          <div style={{ display: 'flex', gap: 18 }}>
            {(vals as string[]).map((v, j) => {
              const bad = (k === 0 && j === 0) || (k === 1 && j === 0);
              return (
                <div key={j} style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${RED}`, background: bad ? RED : RF, color: bad ? '#fff' : RED, fontSize: 84, fontWeight: 900, textAlign: 'center', lineHeight: '138px' }}>{v}</div>
              );
            })}
          </div>
        </Show>
      ))}
      <Lbl x={560} y={470} start={L(4, 0.4)} size={52} color={RED}>a digit of 12</Lbl>
      <Lbl x={1360} y={470} start={L(4, 0.6)} size={52} color={RED}>zero up front</Lbl>
      <Pillx x={960} y={600} start={L(4, 0.8)} color={RED} size={60}>not real numbers</Pillx>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip cx={CX4} y={290} specs={[]} />
      <Badges y={290} p={0} />
      <QCard x={210} y={480} w={1500} start={L(0, 0.25)} size={58}>
        How many <Mark on={L(0, 0.3)}>four-digit</Mark> numbers are <Mark on={L(0, 0.5)}>divisible by 11</Mark> and have digits that <Mark on={L(0, 0.7)}>add up to 13</Mark>?
      </QCard>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Strip cx={CX4} y={165} s={0.6} specs={[]} />
    <Badges y={165} p={1} />
    <QCard x={100} y={300} w={1200} start={0} size={52}>
      How many <Mark on={0}>four-digit</Mark> numbers are divisible by 11 and have digits that add up to 13?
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
  const ca = [L(0, 0.3), L(0, 0.7), L(0, 0.4), L(0, 0.8)];
  const flipAt = L(3, 0.1);
  const specs: TileSpec[] = cs.map((c, k) => {
    if (f >= flipAt) return k === 0 ? { t: '1', c, at: flipAt } : k === 2 ? { t: '0', c, at: flipAt + 6 } : { t: '', c, at: flipAt };
    return { c, at: ca[k] };
  });
  const flipEnd = L(4, 0);
  const evenPairsEnd = L(2, 0);
  return (
    <>
      <Strip cx={CX4} y={250} specs={specs} labelAt={labelAt} />
      {/* boxes with the sums */}
      <Card x={440} y={380} w={440} h={100} start={L(0, 0.55)} end={L(2, 0)} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>odd 12</div>
      </Card>
      <Card x={1040} y={380} w={440} h={100} start={L(0, 0.8)} end={L(2, 0)} color={VIO} bg={VF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: VIO }}>even 1</div>
      </Card>
      {/* line 2: seven pairs, two strips */}
      <Card x={440} y={380} w={440} h={100} start={L(1, 0.0)} end={evenPairsEnd} color={GRN} bg={GF}>
        <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: GRN }}>odd 12</div>
      </Card>
      <Pairs y={520} sum={12} start={L(1, 0.14)} step={7} end={evenPairsEnd} color={GRN} soft={GF} />
      <Lbl x={960} y={615} start={L(1, 0.5)} end={evenPairsEnd} size={56} color={GRN} weight={900}>7 ways</Lbl>
      {[0, 1].map((k) => (
        <Show key={k} x={720 + 480 * k} y={700} start={L(1, 0.62 + 0.1 * k)} end={evenPairsEnd} center>
          <div style={{ display: 'flex', gap: 10 }}>
            {[0, 1].map((j) => (
              <div key={j} style={{ width: 96, height: 96, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${VIO}`, background: j === k ? VIO : VF, color: j === k ? '#fff' : VIO, fontSize: 62, fontWeight: 900, textAlign: 'center', lineHeight: '84px' }}>{j === k ? 1 : 0}</div>
            ))}
          </div>
        </Show>
      ))}
      <Lbl x={1380} y={712} start={L(1, 0.85)} end={evenPairsEnd} size={56} color={VIO} weight={900} center={false}>2 ways</Lbl>
      {/* line 3 */}
      <TexS x={960} y={480} start={L(2, 0.15)} end={L(3, 0)} tex={String.raw`7 \times 2 = 14`} size={104} />
      {/* line 4: the flip case */}
      <Lbl x={960} y={380} start={flipAt} end={flipEnd} size={52} color={VIO}>even places</Lbl>
      <TexS x={960} y={470} start={L(3, 0.45)} end={flipEnd} tex={String.raw`\square + \square = 12`} size={90} color={VIO} />
      <Lbl x={960} y={610} start={L(3, 0.78)} end={flipEnd} size={64} color={VIO} weight={900}>7 ways</Lbl>
      {/* lines 5-6 */}
      <Parts x={960} y={470} parts={[
        [<Tex key="a" tex={String.raw`14 + 7 =`} size={104} />, L(4, 0.1)],
        [<Tex key="b" tex="21" size={124} color={OK} />, L(5, 0.15)],
      ]} />
      <Pillx x={960} y={670} start={L(5, 0.2)} color={OK} size={64}>21 numbers</Pillx>
      <Confetti x={1150} y={520} start={L(5, 0.2)} seed={21} />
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
      <TexS x={960} y={410} start={L(0, 0.72)} end={L(1, 0)} tex={String.raw`\text{rule for } 11:\ \text{difference } 0,\ \pm 11,\ \pm 22,\ \dots`} size={58} color={BLU} />
      <Pillx x={960} y={560} start={L(0, 0.82)} end={L(1, 0)} color={OK} size={54}>sums split the total</Pillx>
      <Card x={260} y={300} w={1400} h={300} start={L(1, 0.05)} end={L(2, 0)} color={GRN} />
      <Lbl x={960} y={350} start={L(1, 0.2)} end={L(2, 0)} size={70} weight={900} color={GRN}>count each split</Lbl>
      <Lbl x={960} y={460} start={L(1, 0.5)} end={L(2, 0)} size={70} weight={900} color={RED}>first digit ≠ 0</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try that four-digit puzzle again without me!" />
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
  'sol1-case1': SolCase1,
  'sol1-case2': SolCase2,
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

// YouTube thumbnail (`<slug>-thumb`): six big "?" tiles (odd green, even purple) with the two badges. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Over 200,', <span key="u" style={{ color: RED }}>or Under?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {range(6).map((k) => {
        const g = k % 2 === 0;
        return (
          <div key={k} style={{ position: 'absolute', left: (k % 3) * 205, top: Math.floor(k / 3) * 205 + 20, width: 190, height: 190, boxSizing: 'border-box', borderRadius: 30, border: `9px solid ${g ? GRN : VIO}`, background: g ? GF : VF, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: g ? GRN : VIO, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>?</div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 470, background: BLU, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>= 13</div>
      <div style={{ position: 'absolute', left: 360, top: 480, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(3deg)' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
