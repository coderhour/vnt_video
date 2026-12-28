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

export const SLUG = '2026-12-28-sum-ten-under-ten-thousand';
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
const GREY = '#b4bacb';
const GF = 'rgba(12, 194, 129, 0.16)';
const VF = 'rgba(123, 97, 255, 0.16)';
const RF = 'rgba(239, 67, 67, 0.12)';
const AF = 'rgba(245, 159, 10, 0.18)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); `skip` picks a word of the phrase, `nth` the nth match. Throws when absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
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
/** Frame of the k-th spoken word of line i. */
const wk = (s: Scene, i: number, k: number) => {
  const ws = WS(s, i);
  if (k >= ws.length) throw new Error(`word ${k} not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[k][1];
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const bump = (f: number, s: number) => {
  const p = f - s;
  return p < 0 || p > 20 ? 0 : Math.sin((p / 20) * Math.PI);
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


// ---------- digit tiles ----------
type TileSpec = { t?: string; tAt?: number; c?: 'g' | 'v' | 'r'; cAt?: number; grey?: boolean; drop?: number };
const STY = {
  g: { b: GRN, bg: GF, fg: GRN },
  v: { b: VIO, bg: VF, fg: VIO },
  r: { b: RED, bg: RF, fg: RED },
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

const Tile: React.FC<{ x: number; y: number; s: number; spec: TileSpec }> = ({ x, y, s, spec }) => {
  const f = useCurrentFrame();
  const col = spec.c && f >= (spec.cAt ?? 0) ? STY[spec.c] : null;
  const shown = spec.t !== undefined && f >= (spec.tAt ?? 0);
  const dp = spec.drop === undefined ? 1 : ease(f, spec.drop, 14);
  return (
    <div style={{ position: 'absolute', left: x - 75 * s, top: y - 75 * s, width: 150 * s, height: 150 * s, boxSizing: 'border-box', borderRadius: 24 * s, border: `${Math.max(4, 6 * s)}px solid ${col ? col.b : '#cfd4e2'}`, background: col ? col.bg : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100 * s, fontWeight: 900, color: spec.grey ? GREY : col ? col.fg : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', overflow: 'hidden' }}>
      <span style={{ display: 'inline-block', opacity: shown ? dp : 0, transform: `translateX(${-(1 - dp) * 340 * s}px)` }}>{spec.t}</span>
    </div>
  );
};

/** Four tiles centred on x (pitch 180 * s). */
const Strip: React.FC<{ x?: number; y: number; s?: number; specs: TileSpec[]; labelAt?: number[]; n?: number }> = ({ x = 960, y, s = 1, specs, labelAt, n = 4 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((k) => {
        const cx = x + (k - (n - 1) / 2) * 180 * s;
        return (
          <div key={k}>
            <Tile x={cx} y={y} s={s} spec={specs[k] ?? {}} />
            {labelAt && (
              <div style={{ position: 'absolute', left: cx - 40, width: 80, textAlign: 'center', top: y - 75 * s - 62, fontSize: 48, fontWeight: 800, color: MUT, opacity: ease(f, labelAt[k], 8) }}>{k + 1}</div>
            )}
          </div>
        );
      })}
    </>
  );
};
const BLANK: TileSpec[] = [{}, {}, {}, {}];
const D2332: TileSpec[] = ['2', '3', '3', '2'].map((t) => ({ t }));
const GVGV: TileSpec[] = (['g', 'v', 'g', 'v'] as const).map((c) => ({ c, cAt: 0 }));

const Badge: React.FC<{ x: number; y: number; text: string; at?: number; pulse?: number }> = ({ x, y, text, at: st = 0, pulse }) => {
  const f = useCurrentFrame();
  if (f < st) return null;
  const k = Math.min(1.08, pop(f, st)) + (pulse === undefined ? 0 : 0.14 * bump(f, pulse));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, opacity: ease(f, st, 6), background: '#fff', border: `5px solid ${BLU}`, color: BLU, borderRadius: 999, padding: '6px 28px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
  );
};
/** `sum = N` and `÷ 11` badges at two points. */
const Badges: React.FC<{ a: [number, number]; b: [number, number]; sum?: string; aAt?: number; bAt?: number }> = ({ a, b, sum = '10', aAt = -20, bAt = -20 }) => (
  <>
    <Badge x={a[0]} y={a[1]} text={`sum = ${sum}`} at={aAt} />
    <Badge x={b[0]} y={b[1]} text="÷ 11" at={bAt} />
  </>
);
const bigB = (y: number): { a: [number, number]; b: [number, number] } => ({ a: [1680, y - 58], b: [1680, y + 58] });
const SMALL_A: [number, number] = [1480, 165];
const SMALL_B: [number, number] = [1745, 165];

/** Top-parked strip (scale 0.6) with its badges. */
const TopStrip: React.FC<{ specs?: TileSpec[]; sum?: string; sumAt?: number }> = ({ specs = BLANK, sum = '10', sumAt = -20 }) => (
  <>
    <Strip y={165} s={0.6} specs={specs} />
    <Badges a={SMALL_A} b={SMALL_B} sum={sum} aAt={sumAt} />
  </>
);

// ---------- cards: question, choices ----------
const CHOICES = ['30', '36', '42', '45', '66'];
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
const Q10 = (m1: number, m2: number, m3: number, n = '10') => (
  <>
    How many positive integers <Mark on={m1}>less than 10000</Mark> have digits that <Mark on={m2}>add up to {n}</Mark> and are <Mark on={m3}>divisible by 11</Mark>?
  </>
);

// ---------- pair chips ----------
const P5: [number, number][] = [[0, 5], [1, 4], [2, 3], [3, 2], [4, 1], [5, 0]];
const P11: [number, number][] = range(8).map((i) => [i + 2, 9 - i] as [number, number]);
const PairRow: React.FC<{ y: number; ps: [number, number][]; starts: number[]; end?: number; color: string; soft: string; pulse?: number }> = ({ y, ps, starts, end, color, soft, pulse }) => {
  const f = useCurrentFrame();
  if (f < starts[0] || (end !== undefined && f >= end)) return null;
  const pitch = 158;
  const x0 = 960 - (ps.length * pitch) / 2 + pitch / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: end === undefined ? 1 : 1 - ease(f, end - 8, 8) }}>
      {ps.map(([a, b], i) => {
        const hot = pulse !== undefined && i === 0 && f >= pulse;
        const k = Math.min(1, pop(f, starts[i])) + (hot ? 0.2 * bump(f, pulse!) : 0);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch - 72, top: y, width: 144, boxSizing: 'border-box', textAlign: 'center', transform: `scale(${k})`, opacity: ease(f, starts[i], 5), background: hot ? AF : soft, border: `4px solid ${hot ? AMB : color}`, borderRadius: 18, padding: '6px 0', fontSize: 48, fontWeight: 800, color: C.ink }}>
            {a}+{b}
          </div>
        );
      })}
    </div>
  );
};

const SumCard: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'odd' | 'even'; value?: React.ReactNode }> = ({ x, y, start, end, kind, value }) => {
  const col = kind === 'odd' ? GRN : VIO;
  return (
    <Card x={x} y={y} w={440} h={100} start={start} end={end} color={col} bg={kind === 'odd' ? GF : VF}>
      <div style={{ textAlign: 'center', lineHeight: '88px', fontSize: 54, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>
        {kind} sum{value}
      </div>
    </Card>
  );
};
const Val: React.FC<{ at: number; children: React.ReactNode }> = ({ at: st, children }) => {
  const f = useCurrentFrame();
  return <span style={{ color: C.ink, opacity: ease(f, st, 8) }}> = {children}</span>;
};

// ---------- intro ----------
// The full question card and choices come up with the hook question (by frame 240), and stay for the next scene.
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1);
  const p = ease(f, t1, 20);
  const y = mix(400, 165, p);
  return (
    <>
      <Strip y={y} s={mix(1, 0.6, p)} specs={D2332} />
      <Badges
        a={[mix(1680, SMALL_A[0], p), mix(y - 58, SMALL_A[1], p)]}
        b={[mix(1680, SMALL_B[0], p), mix(y + 58, SMALL_B[1], p)]}
        aAt={wf(scene, 0, 'sum')}
        bAt={wf(scene, 0, 'divisible')}
      />
      <QCard x={210} y={265} w={1500} start={t1 + 8} size={60}>{Q10(INF, INF, INF)}</QCard>
      <ChoiceRow x={960} y={560} center start={(i) => t1 + 20 + i * 3} size={52} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const read = sq(scene, 3, 'thirty thirty forty forty sixty');
  return (
    <>
      <TopStrip specs={D2332} sumAt={-20} />
      <QCard x={210} y={265} w={1500} start={-20} size={60}>{Q10(wf(scene, 1, 'less than'), wf(scene, 2, 'add up'), wf(scene, 2, 'divisible'))}</QCard>
      <ChoiceRow x={960} y={560} center start={() => -20} size={52} />
      {read.map((r, i) => (
        <Show key={i} x={620 + 170 * i} y={655} start={r} end={r + 30} center>
          <div style={{ width: 120, height: 10, borderRadius: 5, background: GRN }} />
        </Show>
      ))}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t1, t2, t3] = sq(scene, 0, 'one two three');
  const tOn = wf(scene, 0, 'so on');
  const NX = (k: number) => 260 + 140 * k;
  return (
    <>
      <TopStrip specs={D2332} />
      <QCard x={210} y={225} w={1500} start={0} size={48}>{Q10(-60, -60, -60)}</QCard>
      <ChoiceRow x={960} y={430} center size={48} />
      {/* number line */}
      <div style={{ position: 'absolute', left: 150, top: 596, width: 1350, height: 8, borderRadius: 4, background: BLU, opacity: ease(f, t1 - 8, 10) }} />
      <div style={{ position: 'absolute', left: 1500, top: 598, width: 340, height: 0, borderTop: `8px dashed ${FAINT}`, opacity: ease(f, tOn, 10) }} />
      {[t1, t2, t3].map((t, k) => (
        <div key={k}>
          <Show x={NX(k)} y={575} start={t} center><div style={{ width: 8, height: 50, background: BLU }} /></Show>
          <Lbl x={NX(k)} y={625} start={t} size={52} weight={900}>{k + 1}</Lbl>
        </div>
      ))}
      <Lbl x={NX(3) + 10} y={605} start={tOn} size={64} color={MUT} weight={900}>…</Lbl>
      <Show x={1500} y={572} start={tOn + 10} center>
        <div style={{ width: 54, height: 54, boxSizing: 'border-box', borderRadius: 27, border: `8px solid ${AMB}`, background: '#fff' }} />
      </Show>
      <Lbl x={1500} y={635} start={tOn + 10} size={52} color={AMB} weight={900}>10000</Lbl>
      <Pillx x={520} y={725} start={wf(scene, 1, 'add')} color={GRN} size={52}>digits add to 10</Pillx>
      <Pillx x={1330} y={725} start={wf(scene, 1, 'multiple')} color={VIO} size={52}>multiple of 11</Pillx>
    </>
  );
};

// ---------- pause scenes ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <TopStrip specs={D2332} />
    <QCard x={100} y={260} w={1200} start={0} size={52}>{Q10(-60, -60, -60)}</QCard>
    <ChoiceRow x={100} y={550} size={46} />
    <Pillx x={700} y={700} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <TopStrip sum="11" />
    <QCard x={100} y={300} w={1200} start={0} size={52}>{Q10(-60, -60, -60, '11')}</QCard>
    <Pillx x={700} y={600} start={10} color={GRN} size={52}>Comment your answer!</Pillx>
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tZ = wf(scene, 0, 'zeros');
  const [, , f1, f2] = sq(scene, 1, 'zero zero five five');
  const tOdd = wf(scene, 3, 'odd');
  const tEven = wf(scene, 3, 'even');
  const l1 = wf(scene, 2, 'one'), l4 = wf(scene, 2, 'four');
  const labelAt = [l1, mix(l1, l4, 1 / 3), mix(l1, l4, 2 / 3), l4];
  const specs: TileSpec[] = [
    { t: '0', tAt: tZ, drop: tZ, grey: true, c: 'g', cAt: tOdd },
    { t: '0', tAt: tZ + 8, drop: tZ + 8, grey: true, c: 'v', cAt: tEven },
    { t: '5', tAt: f1, c: 'g', cAt: tOdd },
    { t: '5', tAt: f2, c: 'v', cAt: tEven },
  ];
  const b = bigB(260);
  const cx = (k: number) => 690 + 180 * k;
  const card = (s: number) => wf(scene, 4, 'differ', 0, s);
  return (
    <>
      <Strip y={260} specs={specs} labelAt={labelAt} />
      <Badges a={b.a} b={b.b} />
      {range(4).map((k) => (
        <Show key={k} x={cx(k) - 75} y={347} start={k % 2 === 0 ? tOdd : tEven}>
          <div style={{ width: 150, height: 14, borderRadius: 7, background: k % 2 === 0 ? GRN : VIO }} />
        </Show>
      ))}
      <TexS x={960} y={440} start={wf(scene, 1, 'fifty')} end={L(3, 0)} tex={String.raw`55 = 0055`} size={72} />
      <SumCard x={410} y={398} start={tOdd} kind="odd" />
      <SumCard x={1070} y={398} start={tEven} kind="even" />
      <Card x={310} y={522} w={1300} h={300} start={L(4, 0.02)} end={L(5, 0)} color={BLU} />
      <TexS x={960} y={632} start={wf(scene, 4, 'sums')} end={L(5, 0)} tex={String.raw`\textcolor{#0cc281}{\text{odd sum}}\ \text{and}\ \textcolor{#7b61ff}{\text{even sum}}`} size={56} />
      <Parts x={960} y={718} end={L(5, 0)} gap={14} parts={[
        [<Tex key="a" tex={String.raw`\text{differ by}`} size={56} />, card(0)],
        [<Tex key="b" tex="0" size={60} />, wf(scene, 4, 'zero')],
        [<Tex key="c" tex={String.raw`,\ 11`} size={60} />, wf(scene, 4, 'eleven', 0, 0, 1)],
        [<Tex key="d" tex={String.raw`,\ 22`} size={60} />, wf(scene, 4, 'twenty')],
        [<Tex key="e" tex={String.raw`,\ \dots`} size={60} />, wf(scene, 4, 'so')],
      ]} />
      <TexS x={960} y={540} start={wf(scene, 4, 'divides')} end={L(5, 0)} tex={String.raw`\text{divisible by } 11 \text{ exactly when}`} size={60} color={BLU} />
      {[
        [String.raw`10 = 11 - 1`, 560, wf(scene, 5, 'ten')],
        [String.raw`100 = 99 + 1`, 1250, wf(scene, 5, 'hundred')],
      ].map(([tex, x, st], i) => (
        <Show key={i} x={x as number} y={600} start={st as number} center>
          <div style={{ background: '#fff', borderRadius: 22, padding: '14px 34px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <Tex tex={tex as string} size={56} />
          </div>
        </Show>
      ))}
      <TexS x={960} y={745} start={wf(scene, 5, 'so on')} tex={String.raw`1000 = 1001 - 1`} size={56} />
    </>
  );
};

// ---------- solution 1: odd + even = 10 -> 5 and 5 ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ax = (u: number) => 300 + 70 * u;
  const [d1, d2, d3, d4] = sq(scene, 3, 'two three thirty two');
  const specs: TileSpec[] = [
    { t: '2', tAt: d1, c: 'g', cAt: 0 },
    { t: '3', tAt: d2, c: 'v', cAt: 0 },
    { t: '3', tAt: d3, c: 'g', cAt: 0 },
    { t: '2', tAt: d4, c: 'v', cAt: 0 },
  ];
  const [e1, , , e4] = sq(scene, 4, 'two three five three two five');
  const f5a = wf(scene, 2, 'five'), f5b = wf(scene, 2, 'five', 0, 0, 1);
  const tEnd = wf(scene, 1, 'zero');
  return (
    <>
      <TopStrip specs={specs} />
      <TexS x={960} y={238} start={wf(scene, 0, 'together')} end={L(3, 0)} tex={String.raw`\textcolor{#0cc281}{\text{odd}} + \textcolor{#7b61ff}{\text{even}} = 10`} size={62} />
      <SumCard x={450} y={410} start={wf(scene, 0, 'odd')} kind="odd" value={<Val at={f5a}>5</Val>} />
      <SumCard x={1050} y={410} start={wf(scene, 0, 'even')} kind="even" value={<Val at={f5b}>5</Val>} />
      {/* line 2: the bar from 0 to 10, 11 past its end */}
      <Show x={ax(0)} y={690} start={wf(scene, 1, 'most')} end={L(3, 0)}>
        <div style={{ width: 70 * 10, height: 26, borderRadius: 13, background: BLU }} />
      </Show>
      <Show x={ax(10)} y={690} start={wf(scene, 1, 'reach')} end={L(3, 0)}>
        <div style={{ width: 70, height: 26, borderRadius: 13, background: RF, border: `4px dashed ${RED}`, boxSizing: 'border-box' }} />
      </Show>
      <Lbl x={ax(0)} y={730} start={wf(scene, 1, 'most')} end={L(3, 0)} size={52}>0</Lbl>
      <Lbl x={ax(10)} y={730} start={wf(scene, 1, 'most', 0, 6)} end={L(3, 0)} size={52} color={BLU}>10</Lbl>
      <Lbl x={ax(11) + 20} y={730} start={wf(scene, 1, 'reach')} end={L(3, 0)} size={52} color={RED}>11</Lbl>
      <StrikeLine x={ax(11) - 22} y={758} w={86} start={wf(scene, 1, 'must')} end={L(3, 0)} />
      <Pillx x={960} y={574} start={tEnd} end={L(3, 0)} color={OK} size={56}>difference = 0</Pillx>
      {/* line 4: 2332 */}
      <Parts x={660} y={540} parts={[[<span key="a" style={{ fontSize: 62, fontWeight: 900, color: GRN }}>2 + 3 = 5</span>, e1]]} />
      <Parts x={1260} y={540} parts={[[<span key="a" style={{ fontSize: 62, fontWeight: 900, color: VIO }}>3 + 2 = 5</span>, e4]]} />
    </>
  );
};

// ---------- solution 1: pairs and the grid ----------
const GX = 700, GY = 250, CW = 150, CH = 72;
const cellNum = (r: number, c: number) => 1000 * P5[r][0] + 100 * P5[c][0] + 10 * P5[r][1] + P5[c][1];
const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t4 = L(4, 0);
  const p4 = ease(f, t4, 20);
  const g1 = range(6).map((i) => wk(scene, 1, i * 3));
  const same = wf(scene, 3, 'same');
  const g2 = range(6).map((i) => same + i * 6);
  const tZero = wf(scene, 2, 'zero');
  const [q1, q4, q2, q3] = sq(scene, 5, 'one four two three');
  const specs: TileSpec[] = [
    f < t4 ? { t: '0', tAt: tZero, grey: true, c: 'g', cAt: 0 } : { t: '1', tAt: q1, c: 'g', cAt: 0 },
    { t: '2', tAt: q2, c: 'v', cAt: 0 },
    { t: '4', tAt: q4, c: 'g', cAt: 0 },
    { t: '3', tAt: q3, c: 'v', cAt: 0 },
  ];
  const oneThousand = wf(scene, 5, 'one thousand');
  const rowA = wf(scene, 5, 'row'), colA = wf(scene, 5, 'column'), boxA = wf(scene, 5, 'box');
  const fill = wf(scene, 6, 'different');
  const gridOn = wf(scene, 4, 'grid');
  const R = 1, Cc = 2;
  return (
    <>
      <Strip x={mix(960, 250, p4)} y={mix(165, 400, p4)} s={mix(0.6, 0.5, p4)} specs={specs} />
      <Badges a={[mix(SMALL_A[0], 250, p4), mix(SMALL_A[1], 520, p4)]} b={[mix(SMALL_B[0], 250, p4), mix(SMALL_B[1], 636, p4)]} />
      <TexS x={960} y={245} start={wf(scene, 0, 'places')} end={t4} tex={String.raw`\textcolor{#0cc281}{\text{place 1} + \text{place 3} = 5}`} size={60} />
      <PairRow y={345} ps={P5} starts={g1} end={t4} color={GRN} soft={GF} pulse={tZero} />
      <Lbl x={1640} y={352} start={wf(scene, 1, 'six')} end={t4} size={56} color={GRN} weight={900}>6 ways</Lbl>
      <TexS x={960} y={455} start={wf(scene, 3, 'places')} end={t4} tex={String.raw`\textcolor{#7b61ff}{\text{place 2} + \text{place 4} = 5}`} size={60} />
      <PairRow y={560} ps={P5} starts={g2} end={t4} color={VIO} soft={VF} />
      <Lbl x={1640} y={567} start={wf(scene, 3, 'six')} end={t4} size={56} color={VIO} weight={900}>6 ways</Lbl>
      {/* the grid */}
      {range(6).map((r) => range(6).map((c) => {
        const mine = r === R && c === Cc;
        const txt = mine ? oneThousand : fill + r * 12 + c * 2;
        return (
          <Show key={`${r}-${c}`} x={GX + CW * c} y={GY + CH * r} start={gridOn} style={{ width: CW, height: CH, boxSizing: 'border-box', border: `2px solid #d6dae6`, background: '#fff', textAlign: 'center', lineHeight: `${CH - 4}px`, fontSize: 48, fontWeight: 700, color: MUT }}>
            <span style={{ opacity: ease(f, txt, 8) }}>{String(cellNum(r, c)).padStart(4, '0')}</span>
          </Show>
        );
      }))}
      {P5.map(([a, b], r) => (
        <Show key={`r${r}`} x={540} y={GY + CH * r + 4} start={wf(scene, 4, 'row') + r * 3}>
          <div style={{ width: 150, height: 64, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${GRN}`, background: GF, textAlign: 'center', lineHeight: '56px', fontSize: 48, fontWeight: 800 }}>{a},{b}</div>
        </Show>
      ))}
      {P5.map(([a, b], c) => (
        <Show key={`c${c}`} x={GX + CW * c + 5} y={170} start={wf(scene, 4, 'column') + c * 3}>
          <div style={{ width: 140, height: 64, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${VIO}`, background: VF, textAlign: 'center', lineHeight: '56px', fontSize: 48, fontWeight: 800 }}>{a},{b}</div>
        </Show>
      ))}
      <Show x={GX} y={GY + CH * R} start={rowA} style={{ width: CW * 6, height: CH, background: GF, boxSizing: 'border-box', border: `4px solid ${GRN}` }} />
      <Show x={GX + CW * Cc} y={GY} start={colA} style={{ width: CW, height: CH * 6, background: VF, boxSizing: 'border-box', border: `4px solid ${VIO}` }} />
      <Show x={GX + CW * Cc} y={GY + CH * R} start={boxA} style={{ width: CW, height: CH, border: `6px solid ${AMB}`, boxSizing: 'border-box', background: '#fff3d6', textAlign: 'center', lineHeight: `${CH - 12}px`, fontSize: 48, fontWeight: 900, color: C.ink }}>
        <span style={{ opacity: ease(f, oneThousand, 8) }}>1243</span>
      </Show>
      <Show x={1150} y={695} start={oneThousand} center>
        <div style={{ display: 'flex', gap: 6, background: '#fff', border: `6px solid ${AMB}`, borderRadius: 24, padding: '0 34px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
          <span style={{ color: GRN }}>1</span><span style={{ color: VIO }}>2</span><span style={{ color: GRN }}>4</span><span style={{ color: VIO }}>3</span>
        </div>
      </Show>
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const [s1, s2] = sq(scene, 0, 'six six');
  const rev = wf(scene, 1, 'thirty');
  return (
    <>
      <Parts x={960} y={160} parts={[
        [<Tex key="a" tex="6" size={130} />, s1],
        [<Tex key="b" tex={String.raw`\times\ 6\ =`} size={130} />, s2],
        [<Tex key="c" tex="36" size={150} color={OK} />, rev],
      ]} gap={30} />
      <Show x={960} y={390} start={rev} center>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', border: `6px solid ${OK}`, borderRadius: 28, padding: '8px 40px', fontSize: 60, fontWeight: 900 }}>
          <span>numbers:</span><span style={{ color: OK, fontSize: 84 }}>36</span>
        </div>
      </Show>
      <ChoiceRow x={960} y={600} center size={56} start={() => 0} hi={{ i: 1, at: rev }} />
      <Confetti x={1150} y={250} start={rev} seed={36} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: sort by length ----------
const BX = [75, 525, 975, 1425], BW = 420, BY = 205, BH = 522;
const bc = (k: number) => BX[k] + BW / 2;
const Chip2: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; color?: string; cross?: number }> = ({ x, y, start, end, children, color = C.ink, cross }) => (
  <>
    <Lbl x={x} y={y} start={start} end={end} size={52} weight={800} color={color}>{children}</Lbl>
    {cross !== undefined && <StrikeLine x={x - 50} y={y + 30} w={100} start={cross} end={end} />}
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tSort = wf(scene, 0, 'sort');
  const tn = (k: number, n: number, j: number) => bc(k) + (j - (n - 1) / 2) * 98;
  const five3 = wf(scene, 4, 'five');
  const both = wf(scene, 3, 'both are five', 2);
  const nums = sq(scene, 5, 'zero one two three four five');
  const LIST = ['154', '253', '352', '451', '550'];
  const lx = (j: number) => bc(2) + (j % 2 === 0 ? -105 : 105);
  const ly = (j: number) => 392 + 56 * Math.floor(j / 2);
  const places = wf(scene, 6, 'places');
  const PL: [string, number][] = [['1,4', 0], ['2,3', 1], ['3,2', 2], ['4,1', 3], ['5,0', 4], ['0,5', 5]];
  const px = (j: number) => bc(3) + (j % 2 === 0 ? -105 : 105);
  const py = (j: number) => 392 + 56 * Math.floor(j / 2);
  const tTimes = wf(scene, 7, 'times six', 1);
  const [a1, a2, a3] = [wf(scene, 8, 'one'), wf(scene, 8, 'plus'), wf(scene, 8, 'plus', 0, 0, 1)];
  return (
    <>
      <Parts x={680} y={128} gap={14} parts={[
        [<Tex key="a" tex={String.raw`\textcolor{#0cc281}{\text{odd sum}}`} size={54} />, wf(scene, 1, 'odd')],
        [<Tex key="b" tex="= 5" size={54} />, wf(scene, 1, 'five')],
      ]} />
      <Parts x={1260} y={128} gap={14} parts={[
        [<Tex key="a" tex={String.raw`\textcolor{#7b61ff}{\text{even sum}}`} size={54} />, wf(scene, 1, 'even')],
        [<Tex key="b" tex="= 5" size={54} />, wf(scene, 1, 'five', 0, 0, 1)],
      ]} />
      {range(4).map((k) => (
        <div key={k}>
          <Card x={BX[k]} y={BY} w={BW} h={BH} start={tSort + k * 8} color={C.line} />
          <Lbl x={bc(k)} y={BY + 12} start={tSort + k * 8 + 4} size={52} color={MUT} weight={900}>{k + 1} digit{k ? 's' : ''}</Lbl>
        </div>
      ))}
      {/* bin 1 */}
      <Lbl x={bc(0)} y={390} start={wf(scene, 2, 'no')} size={56} color={MUT} weight={900}>none</Lbl>
      <Pillx x={bc(0)} y={612} start={wf(scene, 2, 'no')} color={BLU} size={56}>0</Pillx>
      {/* bin 2 */}
      <Show x={0} y={0} start={L(3, 0)}>
        <Tile x={tn(1, 2, 0)} y={325} s={0.55} spec={{ c: 'g', cAt: 0, t: '5', tAt: both }} />
        <Tile x={tn(1, 2, 1)} y={325} s={0.55} spec={{ c: 'v', cAt: 0, t: '5', tAt: both }} />
      </Show>
      <Pillx x={bc(1)} y={612} start={wf(scene, 3, 'just')} color={BLU} size={56}>1</Pillx>
      {/* bin 3 */}
      <Show x={0} y={0} start={L(4, 0)}>
        <Tile x={tn(2, 3, 0)} y={325} s={0.55} spec={{ c: 'g', cAt: 0 }} />
        <Tile x={tn(2, 3, 1)} y={325} s={0.55} spec={{ c: 'v', cAt: 0, t: '5', tAt: five3 }} />
        <Tile x={tn(2, 3, 2)} y={325} s={0.55} spec={{ c: 'g', cAt: 0 }} />
      </Show>
      <TexS x={bc(2)} y={398} start={wf(scene, 4, 'outer')} end={L(5, 0)} tex={String.raw`\square + \square = 5`} size={56} color={GRN} />
      {LIST.map((t, j) => (
        <Lbl key={t} x={lx(j)} y={ly(j)} start={nums[j + 1]} size={52} weight={800}>{t}</Lbl>
      ))}
      <Pillx x={bc(2)} y={612} start={wf(scene, 5, 'five numbers')} color={BLU} size={56}>5</Pillx>
      {/* bin 4 */}
      <Show x={0} y={0} start={L(6, 0)}>
        {(['g', 'v', 'g', 'v'] as const).map((c, j) => (
          <Tile key={j} x={tn(3, 4, j)} y={325} s={0.55} spec={{ c, cAt: 0 }} />
        ))}
      </Show>
      {PL.map(([t, j], i) => (
        <Chip2 key={t} x={px(i)} y={py(i)} start={places + i * 8} color={j === 5 ? MUT : GRN} cross={j === 5 ? wf(scene, 6, 'zero') : undefined}>{t}</Chip2>
      ))}
      <Lbl x={bc(3)} y={580} start={wf(scene, 6, 'five')} size={52} color={GRN} weight={900}>5 ways</Lbl>
      <Lbl x={bc(3)} y={642} start={wf(scene, 7, 'six')} size={52} color={VIO} weight={900}>6 ways</Lbl>
      <Parts x={560} y={750} end={wf(scene, 9, 'exact')} parts={[
        [<Tex key="a" tex="5" size={72} />, wf(scene, 7, 'five')],
        [<Tex key="b" tex={String.raw`{}\times 6`} size={72} />, tTimes],
        [<Tex key="c" tex="{}= 30" size={72} />, wf(scene, 7, 'thirty')],
      ]} />
      <Parts x={1330} y={750} end={wf(scene, 9, 'exact')} parts={[
        [<Tex key="a" tex="1" size={72} />, a1],
        [<Tex key="b" tex="{}+ 5" size={72} />, a2],
        [<Tex key="c" tex="{}+ 30" size={72} />, a3],
        [<Tex key="d" tex="{}= 36" size={72} color={OK} />, wf(scene, 8, 'is thirty', 1)],
      ]} />
      <Pillx x={960} y={738} start={wf(scene, 9, 'exact')} color={AMB} size={56}>one exact length</Pillx>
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
const SHORTS = ['55', '154', '253', '352', '451', '550'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = (i: number) => L(i + 1, 0);
  const tZ = wf(scene, 2, 'zeros');
  const [c36, c6, c42] = [wf(scene, 1, 'thirty'), wf(scene, 1, 'plus'), wf(scene, 1, "that's")];
  const [d36, d9, d45] = [wf(scene, 3, 'thirty'), wf(scene, 3, 'plus'), wf(scene, 3, "you'd")];
  const [e36, , e30] = sq(scene, 5, 'thirty plus thirty');
  const tDig = wf(scene, 4, 'nine');
  const tZs = wf(scene, 4, 'zeros');
  const ds = ['9', '0', '1', '0'];
  return (
    <>
      {/* A */}
      <TrapCard s={L(0, 0)} e={e(0)} letter="A" val="30">
        <Parts x={960} y={290} end={e(0)} parts={[
          [<Tex key="a" tex={String.raw`5 \times 6 = 30`} size={92} color={RED} />, wf(scene, 0, 'counts')],
        ]} />
        <Lbl x={960} y={420} start={wf(scene, 0, 'forgets')} end={e(0)} size={56} color={AMB} weight={900}>short numbers left out</Lbl>
        <Show x={960} y={520} start={wf(scene, 0, 'fifty')} end={e(0)} center>
          <div style={{ width: 240, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `7px dashed ${AMB}`, background: AF, textAlign: 'center', lineHeight: '116px', fontSize: 90, fontWeight: 900 }}>55</div>
        </Show>
      </TrapCard>
      {/* C */}
      <TrapCard s={L(1, 0)} e={e(2)} letter="C" val="42">
        <Parts x={960} y={290} end={e(2)} parts={[
          [<Tex key="a" tex="36" size={92} color={RED} />, c36],
          [<Tex key="b" tex="{}+ 6" size={92} color={RED} />, c6],
          [<Tex key="c" tex="{}= 42" size={92} color={RED} />, c42],
        ]} />
        {SHORTS.map((t, i) => {
          const on = f >= tZ;
          return (
            <Show key={t} x={422 + 215 * i} y={470} start={wf(scene, 1, 'short') + i * 3} end={e(2)} center>
              <div style={{ minWidth: 190, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${on ? OK : '#cfd4e2'}`, background: on ? 'rgba(33,196,93,0.12)' : '#fff', textAlign: 'center', padding: '6px 14px', fontSize: 56, fontWeight: 900 }}>
                {on && <span style={{ color: GREY }}>{'0'.repeat(4 - t.length)}</span>}{t}
              </div>
            </Show>
          );
        })}
        <Lbl x={960} y={600} start={wf(scene, 1, 'short')} end={L(2, 0)} size={52} color={AMB} weight={900}>the 6 short numbers</Lbl>
        <Lbl x={960} y={600} start={wf(scene, 2, 'already')} end={e(2)} size={60} color={OK} weight={900}>already in our grid</Lbl>
      </TrapCard>
      {/* D */}
      <TrapCard s={L(3, 0)} e={e(4)} letter="D" val="45">
        <Parts x={960} y={270} end={L(4, 0)} parts={[
          [<Tex key="a" tex="36" size={92} color={RED} />, d36],
          [<Tex key="b" tex="{}+ 9" size={92} color={RED} />, d9],
          [<Tex key="c" tex="{}= 45" size={92} color={RED} />, d45],
        ]} />
        <Lbl x={960} y={420} start={wf(scene, 3, 'odd')} end={L(4, 0)} size={56} color={GRN} weight={900}>odd places add to 10</Lbl>
        <Show x={0} y={0} start={L(4, 0)} end={e(4)}>
          {ds.map((t, k) => (
            <Tile key={k} x={960 + (k - 1.5) * 150} y={370} s={0.87} spec={{ t, tAt: k % 2 === 0 ? tDig + k * 6 : tZs + k * 3, c: k % 2 === 0 ? 'g' : 'v', cAt: 0 }} />
          ))}
        </Show>
        <Parts x={640} y={480} end={e(4)} parts={[[<span key="a" style={{ fontSize: 60, fontWeight: 900, color: GRN }}>9 + 1 = 10</span>, tDig + 24]]} />
        <Parts x={1280} y={480} end={e(4)} parts={[[<span key="a" style={{ fontSize: 60, fontWeight: 900, color: VIO }}>0 + 0 = 0</span>, tZs + 10]]} />
        <Parts x={960} y={590} end={e(4)} parts={[[<Tex key="a" tex={String.raw`\text{difference} = 10`} size={76} color={RED} />, wf(scene, 4, 'difference')]]} />
        <Lbl x={960} y={705} start={wf(scene, 4, 'fails')} end={e(4)} size={56} color={RED} weight={900}>✗ not 0, 11, 22, …</Lbl>
      </TrapCard>
      {/* E */}
      <TrapCard s={L(5, 0)} e={INF} letter="E" val="66">
        <Parts x={960} y={290} parts={[
          [<Tex key="a" tex="36" size={92} color={RED} />, e36],
          [<Tex key="b" tex={String.raw`{}+ 30`} size={92} color={RED} />, e30],
          [<Tex key="c" tex="{}= 66" size={92} color={RED} />, wf(scene, 5, "you'd")],
        ]} />
        <Lbl x={960} y={450} start={wf(scene, 5, 'counting')} size={56} color={AMB} weight={900}>the four-digit numbers counted twice</Lbl>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <TopStrip sum="11" sumAt={wf(scene, 0, 'eleven')} />
    <QCard x={210} y={330} w={1500} start={0} size={58}>{Q10(wf(scene, 1, 'less than'), wf(scene, 0, 'eleven'), wf(scene, 1, 'divisible'), '11')}</QCard>
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const flipAt = wf(scene, 4, 'zeros');
  const n2 = wf(scene, 2, 'two and nine'), n9 = wf(scene, 2, 'two and nine', 2);
  const z1 = wf(scene, 3, 'zero'), z2 = wf(scene, 3, 'zero', 0, 0, 1);
  const flipped = f >= flipAt;
  const specs: TileSpec[] = flipped
    ? [{ t: '0', tAt: flipAt, c: 'g', cAt: 0 }, { t: '2', tAt: flipAt, c: 'v', cAt: 0 }, { t: '0', tAt: flipAt + 6, c: 'g', cAt: 0 }, { t: '9', tAt: flipAt + 6, c: 'v', cAt: 0 }]
    : [{ t: '2', tAt: n2, c: 'g', cAt: 0 }, { t: '0', tAt: z1, c: 'v', cAt: 0 }, { t: '9', tAt: n9, c: 'g', cAt: 0 }, { t: '0', tAt: z2, c: 'v', cAt: 0 }];
  const b = bigB(240);
  const cs = wf(scene, 1, 'eleven and zero');
  const p0 = wf(scene, 2, 'two and nine'), p7 = wf(scene, 2, 'nine and two');
  const starts = range(8).map((i) => Math.round(mix(p0, p7, i / 7)));
  return (
    <>
      <Strip y={240} specs={specs} />
      <Badges a={b.a} b={b.b} sum="11" />
      <SumCard x={440} y={370} start={wf(scene, 0, 'sums')} kind="odd" value={<Val at={cs}>{flipped ? '0' : '11'}</Val>} />
      <SumCard x={1040} y={370} start={wf(scene, 0, 'sums')} kind="even" value={<Val at={flipped ? flipAt : cs + 12}>{flipped ? '11' : '0'}</Val>} />
      <Parts x={960} y={500} end={wf(scene, 1, 'exactly')} parts={[[<Tex key="a" tex={String.raw`\text{difference} = 0`} size={72} />, wf(scene, 0, 'difference')]]} />
      <StrikeLine x={620} y={550} w={680} start={wf(scene, 0, 'zero')} end={wf(scene, 1, 'exactly')} />
      <Pillx x={960} y={520} start={wf(scene, 1, 'exactly')} end={L(2, 0)} color={OK} size={56}>difference = 11</Pillx>
      <PairRow y={500} ps={P11} starts={starts} end={wf(scene, 3, 'eight')} color={GRN} soft={GF} />
      <Lbl x={960} y={610} start={wf(scene, 2, 'eight')} end={wf(scene, 3, 'eight')} size={60} color={GRN} weight={900}>8 ways</Lbl>
      <Pillx x={660} y={500} start={wf(scene, 3, 'eight')} color={BLU} size={52}>11 and 0: 8 numbers</Pillx>
      <Pillx x={1260} y={500} start={wf(scene, 4, 'eight')} color={BLU} size={52}>0 and 11: 8 more</Pillx>
      <Parts x={960} y={625} end={L(7, 0)} parts={[
        [<Tex key="a" tex="8" size={110} />, wf(scene, 5, 'eight')],
        [<Tex key="b" tex="{}+ 8" size={110} />, wf(scene, 5, 'eight', 0, 0, 1)],
        [<Tex key="c" tex="{}=" size={110} />, wf(scene, 5, 'makes')],
        [<Tex key="d" tex="16" size={140} color={OK} />, wf(scene, 6, 'sixteen')],
      ]} gap={26} />
      <Confetti x={1180} y={560} start={wf(scene, 6, 'sixteen')} seed={16} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tZ = wf(scene, 1, 'zeros');
  const specs: TileSpec[] = [
    { t: '0', tAt: tZ, drop: tZ, grey: true, c: 'g', cAt: 0 },
    { t: '0', tAt: tZ + 8, drop: tZ + 8, grey: true, c: 'v', cAt: 0 },
    { c: 'g', cAt: 0 },
    { c: 'v', cAt: 0 },
  ];
  const b = bigB(250);
  return (
    <>
      <Strip y={250} specs={specs} />
      <Badges a={b.a} b={b.b} />
      <SumCard x={440} y={390} start={wf(scene, 0, 'odd')} end={L(2, 0)} kind="odd" />
      <SumCard x={1040} y={390} start={wf(scene, 0, 'even')} end={L(2, 0)} kind="even" />
      <TexS x={960} y={540} start={wf(scene, 0, 'rule')} end={L(2, 0)} tex={String.raw`\text{rule for } 11:\ \text{difference } 0,\ 11,\ 22,\ \dots`} size={60} color={BLU} />
      <TexS x={960} y={650} start={wf(scene, 1, 'multiply')} end={L(2, 0)} tex={String.raw`\text{ways} \times \text{ways}`} size={90} color={OK} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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
  'sol1-pairs': SolPairs,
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

// YouTube thumbnail (`<slug>-thumb`): the number 2332 as four neutral tiles with the two badges. No answer, no grid, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span key="u" style={{ color: RED }}>All</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      {['2', '3', '3', '2'].map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: k * 166, top: 20, width: 150, height: 170, boxSizing: 'border-box', borderRadius: 28, border: '9px solid #aeb6cc', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.ink, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: 20, top: 250, background: BLU, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)' }}>sum = 10</div>
      <div style={{ position: 'absolute', left: 380, top: 300, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(3deg)' }}>÷ 11</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
