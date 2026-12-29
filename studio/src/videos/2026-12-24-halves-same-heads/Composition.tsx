import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-halves-same-heads';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const DKG = '#0a8a5c';
const RIM = '#aab2c3';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const T = String.raw;
const CHOICES = [T`\dfrac18`, T`\dfrac14`, T`\dfrac{5}{16}`, T`\dfrac38`, T`\dfrac12`];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (its nth match; `skip` = that many words into it). Throws if not found. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- coins ----------

type Face = 'H' | 'T' | 'N'; // N = not known yet, shown as "?"
const opp = (a: Face): Face => (a === 'H' ? 'T' : a === 'T' ? 'H' : 'N');
const faces = (s: string) => s.split('') as Face[];

type CoinProps = { f: number; x: number; y: number; r: number; from: Face; to?: Face; start?: number; dur?: number; turns?: number; op?: number; glow?: number };
/** A coin that turns from one face to another (scaleX trick), `turns` half turns. Static when `start` is omitted. */
const Coin: React.FC<CoinProps> = ({ f, x, y, r, from, to = from, start = 1e9, dur = 18, turns = 1, op = 1, glow = 0 }) => {
  if (op <= 0) return null;
  const p = cl((f - start) / dur);
  const face = p >= 0.5 ? to : from;
  const sx = p <= 0 || p >= 1 ? 1 : Math.max(0.06, Math.abs(Math.cos(p * turns * Math.PI)));
  const dy = -Math.sin(p * Math.PI) * r * 0.3;
  return (
    <g opacity={op} transform={`translate(${x} ${y + dy}) scale(${sx} 1)`}>
      {glow > 0.01 && <circle r={r + 5} fill="none" stroke={C.amber} strokeWidth={8} opacity={glow} />}
      <circle r={r - 3} fill={face === 'H' ? C.violet : '#ffffff'} stroke={face === 'H' ? '#5a41df' : RIM} strokeWidth={6} />
      <text y={2} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, r * 1.1)} textAnchor="middle" dominantBaseline="central" fill={face === 'H' ? '#fff' : face === 'T' ? C.ink : C.muted}>
        {face === 'N' ? '?' : face}
      </text>
    </g>
  );
};

type FlipsProps = {
  x0: number; y: number; r: number; pitch: number; gap: number; row: Face[]; split: number;
  cut?: number; trays?: number; lastOp?: number; coin?: (i: number) => Partial<CoinProps>;
};
/** x of coin i in a row cut after `split` coins. */
const cx = (i: number, o: { x0: number; pitch: number; gap: number; split: number }) => o.x0 + i * o.pitch + (i >= o.split ? o.gap : 0);
/** Row of flips on two trays with a dashed cut line between them. */
const Flips: React.FC<FlipsProps> = (o) => {
  const { y, r, row, split, cut = 1, trays = 1, lastOp = 1, coin = () => ({}) } = o;
  const f = useCurrentFrame();
  const pad = r + 14;
  const tray = (a: number, b: number, fill: string) => <rect x={cx(a, o) - pad} y={y - pad} width={cx(b, o) - cx(a, o) + 2 * pad} height={2 * pad} rx={pad} fill={fill} />;
  const mid = (cx(split - 1, o) + cx(split, o)) / 2;
  const top = y - pad - 14;
  return (
    <Stage>
      <g opacity={trays}>{tray(0, split - 1, 'rgba(12,194,129,0.20)')}</g>
      <g opacity={trays * lastOp}>{tray(split, row.length - 1, 'rgba(123,97,255,0.20)')}</g>
      {cut > 0 && <line x1={mid} x2={mid} y1={top} y2={top + (2 * pad + 28) * cut} stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" />}
      {row.map((a, i) => <Coin key={i} f={f} x={cx(i, o)} y={y} r={r} from={a} op={i >= split ? lastOp : 1} {...coin(i)} />)}
    </Stage>
  );
};

/** Three (or more) coins on their own, centred on x. */
const Group: React.FC<{ f: number; x: number; y: number; row: string; r?: number; pitch?: number; op?: number; glow?: (i: number) => number }> = ({ f, x, y, row, r = 40, pitch = 88, op = 1, glow = () => 0 }) => (
  <g opacity={op}>
    {faces(row).map((a, i) => <Coin key={i} f={f} x={x + (i - (row.length - 1) / 2) * pitch} y={y} r={r} from={a} glow={glow(i)} />)}
  </g>
);

// ---------- small building blocks ----------

const TR: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, start, color = C.ink, center = false }) => {
  const s = fadeUp(useCurrentFrame(), start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: s.opacity, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One equation whose parts appear at their own frames; laid out as a row, so parts never overlap. */
const Eq: React.FC<{ x: number; y: number; size?: number; center?: boolean; gap?: number; parts: [tex: string, start: number, color?: string][] }> = ({ x, y, size = 64, center = false, gap = 20, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap, whiteSpace: 'nowrap', ...(center && { transform: 'translateX(-50%)' }) }}>
      {parts.map(([tex, start, color = C.ink], i) => <div key={i} style={fadeUp(f, start)}><Tex tex={tex} size={size} color={color} /></div>)}
    </div>
  );
};

/** One-line text that fades up at `start`. */
const L: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; op?: number; children: React.ReactNode }> = ({ x, y, start = -99, size = 52, color = C.ink, center = false, op = 1, children }) => {
  const s = fadeUp(useCurrentFrame(), start);
  return <Text x={x} y={y} w={1600} size={size} weight={900} color={color} align={center ? 'center' : 'left'} style={{ whiteSpace: 'nowrap', transform: s.transform, opacity: (s.opacity as number) * op }}>{children}</Text>;
};

const QCard: React.FC<{ y?: number; w?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y = 126, w = 1800, size = 54, style, children }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);
const Ask: React.FC<{ n: number; a: number; b: number; m1?: number; m2?: number }> = ({ n, a, b, m1 = 1e6, m2 = 1e6 }) => (
  <>
    A fair coin is flipped <Mark on={m1}>{n} times</Mark>. What is the probability that the first <b>{a}</b> flips and the last <b>{b}</b> flips have the <Mark on={m2}>same number of heads</Mark>?
  </>
);

type ChipState = 'none' | 'lit' | 'green' | 'red' | 'dim';
const Chips: React.FC<{ x?: number; y: number; start?: (i: number) => number; state?: (i: number) => ChipState; pitch?: number; cw?: number }> = ({ x = 130, y, start = () => -99, state = () => 'none', pitch = 340, cw = 300 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((v, i) => {
        const st = state(i);
        const bc = { none: 'transparent', dim: 'transparent', lit: C.violet, green: C.green, red: C.red }[st];
        const s = fadeUp(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: cw, height: 188, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, background: st === 'green' ? '#ddf6e6' : C.card, border: `6px solid ${bc}`, borderRadius: 22, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: s.transform, opacity: (s.opacity as number) * (st === 'dim' ? 0.4 : 1) }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <div style={{ marginTop: -8 }}><Tex tex={v} size={52} color={st === 'green' ? '#0d8a3a' : C.ink} /></div>
          </div>
        );
      })}
    </>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const p = ease(useCurrentFrame(), start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, background: C.card, borderRadius: 22, padding: '14px 0', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
      {children}
      <div style={{ position: 'absolute', left: 30, top: '50%', height: 9, borderRadius: 5, background: C.red, width: (w - 60) * p }} />
    </div>
  );
};

type TRow = { label: string; vals: number[]; at: number[]; bg?: string; color?: string };
const TX = 340;
const TP = 180;
/** Table by number of heads: every cell pops in at its own frame. */
const Table: React.FC<{ y: number; rows: TRow[]; x?: number; rp?: number }> = ({ y, rows, x = 60, rp = 104 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((row, j) => (
        <div key={j} style={{ opacity: ease(f, Math.min(...row.at) - 8, 8) }}>
          <L x={x} y={y + j * rp + rp / 2 - 39} size={50} color={row.color ?? C.muted}>{row.label}</L>
          {row.vals.map((v, k) => {
            const p = ease(f, row.at[k], 8);
            return (
              <div key={k} style={{ position: 'absolute', left: x + TX + k * TP, top: y + j * rp, width: 160, height: rp - 12, borderRadius: 18, background: row.bg ?? C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color: row.color ?? C.ink }}>
                <span style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>{v}</span>
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};
const GREENBG = '#d9f5e9';
const VIOBG = '#e4dfff';
const HEADBG = '#e5e8f0';

/** Every first half (rows) paired with every last half (columns); pairs are counted from `from` to `to`. */
const Pairs: React.FC<{ set: string[]; from: number; to: number }> = ({ set, from, to }) => {
  const f = useCurrentFrame();
  const n = set.length;
  const box = (x: number, y: number, bg: string, key: string, child: React.ReactNode, op = 1) => (
    <div key={key} style={{ position: 'absolute', left: x, top: y, width: 160, height: 92, borderRadius: 18, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, letterSpacing: 2 }}><span style={{ opacity: op }}>{child}</span></div>
  );
  return (
    <>
      <L x={1140} y={136} size={48} color={DKG}>first ↓</L>
      <L x={1340} y={136} size={48} color={C.violet}>last half →</L>
      {set.map((s, k) => box(1340 + k * 176, 210, VIOBG, `c${k}`, s))}
      {set.map((s, k) => box(1140, 318 + k * 104, GREENBG, `r${k}`, s))}
      {range(n * n).map((q) => {
        const a = n === 1 ? to : from + ((to - from) * q) / (n * n - 1);
        return box(1340 + (q % n) * 176, 318 + Math.floor(q / n) * 104, C.card, `p${q}`, q + 1, ease(f, a, 6));
      })}
    </>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------

const N6 = faces('NNNNNN');
const SAMPLE = 'HTTTTH';

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = ease(f, wf(scene, 0, 'split down'), 24);
  const q = ease(f, wf(scene, 0, 'two halves'), 12);
  const gap = 130 * c;
  return (
    <>
      <Flips x0={960 - 500 - gap / 2} y={510} r={82} pitch={200} gap={gap} row={N6} split={3} cut={c} trays={c} coin={(i) => ({ start: i * 5, dur: 42, turns: 4 })} />
      <L x={960} y={220} size={110} color={C.violet} center op={q}>match?</L>
    </>
  );
};

const QROW = { x0: 595, y: 428, r: 56, pitch: 126, gap: 100, split: 3 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = [wf(scene, 3, 'one over eight'), wf(scene, 3, 'one over four'), wf(scene, 3, 'five over'), wf(scene, 3, 'three over'), wf(scene, 3, 'one over two'), scene.lines[3].from + scene.lines[3].frames];
  const a = wf(scene, 2, 'first three');
  const b = wf(scene, 2, 'last three');
  return (
    <>
      <QCard style={fadeUp(f, 0)}><Ask n={6} a={3} b={3} m1={wf(scene, 1, 'six times')} m2={wf(scene, 2, 'same number')} /></QCard>
      <Flips {...QROW} row={N6} />
      <L x={cx(1, QROW)} y={508} start={a} color={DKG} center>first 3 flips</L>
      <L x={cx(4, QROW)} y={508} start={b} color={C.violet} center>last 3 flips</L>
      <Chips y={602} start={(i) => 24 + i * 5} state={(i) => (f >= lit[i] && f < lit[i + 1] ? 'lit' : 'none')} />
    </>
  );
};

const AROW = { x0: 160, y: 392, r: 50, pitch: 120, gap: 90, split: 3 };
const Asked: SceneComponent = ({ scene }) => {
  const land = [wf(scene, 0, 'heads'), wf(scene, 0, 'tails'), wf(scene, 0, 'tails', 1), wf(scene, 0, 'tails', 2), wf(scene, 0, 'tails', 3), wf(scene, 0, 'heads', 1)];
  const one = wf(scene, 1, 'one head');
  return (
    <>
      <QCard size={50}><Ask n={6} a={3} b={3} /></QCard>
      <Flips {...AROW} row={N6} coin={(i) => ({ to: SAMPLE[i] as Face, start: land[i], dur: 12 })} />
      <L x={cx(1, AROW)} y={464} start={one} color={DKG} center>1 head</L>
      <L x={cx(4, AROW)} y={464} start={one} color={C.violet} center>1 head</L>
      <Pill x={1000} y={328} color={C.green} style={{ ...fadeUp(useCurrentFrame(), wf(scene, 1, 'row counts')), fontSize: 52 }}>counts ✓</Pill>
      <Eq x={1000} y={430} size={56} parts={[[T`2\times2\times2\times2\times2\times2`, wf(scene, 2, 'six flips')], ['= 64', wf(scene, 2, 'sixty four')]]} />
      <L x={1000} y={506} start={wf(scene, 2, 'equally')} color={C.muted}>all equally likely</L>
      <Chips y={602} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1330} size={52} style={{ ...fadeUp(f, 0), top: variant ? 180 : 126 }}>{variant ? <Ask n={7} a={2} b={5} /> : <Ask n={6} a={3} b={3} />}</QCard>
      {!variant && <Chips x={60} y={410} pitch={270} cw={250} />}
      {variant
        ? <Flips x0={190} y={600} r={62} pitch={150} gap={90} row={faces('NNNNNNN')} split={2} />
        : <Flips x0={360} y={715} r={56} pitch={126} gap={90} row={N6} split={3} />}
      <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
    </>
  );
};

const EIGHT = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'];
const COLS = [['TTT'], ['HTT', 'THT', 'TTH'], ['THH', 'HTH', 'HHT'], ['HHH']];
const colX = (k: number) => 330 + k * 420;

const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sort = wf(scene, 1, 'sort');
  const eight = wf(scene, 0, 'eight');
  const head = [wf(scene, 1, 'no heads'), wf(scene, 1, 'one head'), wf(scene, 2, 'two heads'), wf(scene, 2, 'three heads')];
  const ways = [wf(scene, 1, 'one way'), wf(scene, 1, 'three ways'), wf(scene, 2, 'three ways'), wf(scene, 2, 'one way')];
  const anyH = [wf(scene, 1, 'any'), wf(scene, 1, 'three flips'), wf(scene, 1, 'flips')];
  const tail = wf(scene, 2, 'one tail');
  const h = ease(f, wf(scene, 0, 'one half'), 16); // the last half fades...
  const m = ease(f, wf(scene, 0, 'first'), 24); // ...and the first half moves up to make room
  return (
    <>
      <Flips x0={lerp(395, 218, m)} y={lerp(480, 200, m)} r={lerp(82, 50, m)} pitch={lerp(200, 112, m)} gap={130} row={N6} split={3} cut={1 - h} lastOp={1 - h} />
      <Stage>
        {EIGHT.map((row, i) => {
          const k = row.split('H').length - 1;
          const j = COLS[k].indexOf(row);
          const p = ease(f, sort + i * 2, 30);
          const glow = (c: number) => (k === 1 && row[c] === 'H' ? ease(f, anyH[j], 8) * (1 - ease(f, tail - 12, 8)) : k === 2 && row[c] === 'T' ? ease(f, tail, 8) * (1 - ease(f, head[3], 8)) : 0);
          return <Group key={row} f={f} x={lerp(colX(i % 4), colX(k), p)} y={lerp(i < 4 ? 450 : 590, 465 + j * 98, p)} row={row} op={ease(f, eight + i * 3, 10)} glow={glow} />;
        })}
      </Stage>
      <Eq x={620} y={165} size={60} parts={[[T`2\times2\times2`, wf(scene, 0, 'three flips')], ['= 8', eight]]} />
      <TR x={1190} y={165} tex={T`1+3+3+1 = 8`} size={60} start={ways[3]} color={DKG} />
      {range(4).map((k) => (
        <div key={k}>
          <L x={colX(k)} y={320} start={head[k]} size={56} color={C.muted} center>{k} {k === 1 ? 'head' : 'heads'}</L>
          <L x={colX(k)} y={735} start={ways[k]} size={60} color={DKG} center>{COLS[k].length} {COLS[k].length === 1 ? 'way' : 'ways'}</L>
        </div>
      ))}
    </>
  );
};

const SolMatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const c2 = wf(scene, 2, 'two heads'); // the 9 stays up a moment
  const c3 = wf(scene, 2, 'both have three');
  const rev = wf(scene, 5, 'five');
  const end = wf(scene, 5, 'choice c');
  const nine = [wf(scene, 1, 'nine'), wf(scene, 2, 'nine')];
  const products = [wf(scene, 0, 'is one', 0, 1), nine[0], nine[1], wf(scene, 2, 'just one', 0, 1)];
  return (
    <>
      <Table y={130} rp={92} rows={[
        { label: 'heads', vals: [0, 1, 2, 3], at: [8, 8, 8, 8], bg: HEADBG },
        { label: 'ways, first', vals: [1, 3, 3, 1], at: [14, 14, 14, 14], bg: GREENBG },
        { label: 'ways, last', vals: [1, 3, 3, 1], at: [20, 20, 20, 20], bg: VIOBG },
        { label: 'matches', vals: [1, 9, 9, 1], at: products, color: DKG },
      ]} />
      {f < t(1) && f >= wf(scene, 0, 'both') && <Pairs set={COLS[0]} from={0} to={products[0]} />}
      {f >= t(1) && f < c2 && <Pairs set={COLS[1]} from={wf(scene, 1, 'each of')} to={nine[0]} />}
      {f >= c2 && f < c3 && <Pairs set={COLS[2]} from={wf(scene, 2, 'three times')} to={nine[1]} />}
      {f >= c3 && f < t(4) && <Pairs set={COLS[3]} from={0} to={products[3]} />}
      <Eq x={100} y={492} size={72} parts={[['1+9+9+1', wf(scene, 3, 'one plus')], [T`= 20 \text{ matches}`, wf(scene, 3, 'twenty'), DKG]]} />
      <TR x={1170} y={150} tex={T`\dfrac{20}{64}`} size={88} start={wf(scene, 4, 'twenty')} />
      <TR x={1330} y={190} tex={T`\xrightarrow{\;\div 4\;}`} size={84} start={wf(scene, 4, 'divide')} />
      <TR x={1660} y={150} tex={T`\dfrac{5}{16}`} size={88} start={rev} color={DKG} />
      <Chips y={604} start={(i) => t(4) + i * 4} state={(i) => (f >= end ? (i === 2 ? 'green' : 'dim') : 'none')} />
      <Answer x={1480} y={455} value="C" start={end} chime={CHIME} />
    </>
  );
};

const OLD = { x0: 665, y: 205, r: 42, pitch: 104, gap: 70, split: 3 };
const NEW = { x0: 547, y: 405, r: 60, pitch: 145, gap: 100, split: 3 };
const PICK = [2, 5, 1]; // coins picked first, second, third
const ORDERS = ['2, 5, 1', '2, 1, 5', '5, 2, 1', '5, 1, 2', '1, 2, 5', '1, 5, 2'];

const Card: React.FC<{ x: number; y: number; w: number; color: string; start: number; children: React.ReactNode }> = ({ x, y, w, color, start, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: C.card, border: `6px solid ${color}`, borderRadius: 24, padding: '10px 0', fontSize: 50, fontWeight: 900, ...fadeUp(useCurrentFrame(), start) }}>{children}</div>
);

const SolTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const turn = wf(scene, 0, 'turn');
  const back = wf(scene, 1, 'turn them');
  const turn2 = wf(scene, 2, 'now the last');
  const total = wf(scene, 3, 'is three', 0, 1);
  const minus = wf(scene, 3, 'three minus');
  const cards = wf(scene, 4, 'the total'); // until then the equation stays up (2 s)
  const row2 = wf(scene, 2, 'halves'); // the second row comes in here, so "back again" stays up 2 s
  const picked = [wf(scene, 5, 'six'), wf(scene, 5, 'five'), wf(scene, 5, 'four')];
  const rest = wf(scene, 5, 'pick three');
  const old = faces(f < row2 ? SAMPLE : 'HHTTHH');
  const A = { left: cx(1, NEW), right: cx(4, NEW) };
  if (f < t(5)) {
    const coin = (i: number): Partial<CoinProps> => {
      if (i < 3) return {};
      const d = (i - 3) * 9;
      if (f >= row2) return { to: opp(old[i]), start: turn2 + d };
      return f < back ? { to: opp(old[i]), start: turn + d } : { from: opp(old[i]), to: old[i], start: back + d };
    };
    const inL3 = f >= minus;
    return (
      <>
        <div style={{ opacity: ease(f, turn - 14, 10) }}>
          <Flips {...OLD} row={old} />
          <L x={330} y={170} color={C.muted}>old row</L>
        </div>
        <Flips {...NEW} row={old} coin={coin} />
        {f < back && <L x={110} y={370} start={turn + 18} color={C.violet}>turned over</L>}
        {f >= back && f < row2 && <L x={110} y={370} start={back + 26} color={DKG}>back again ✓</L>}
        {f >= turn2 && <L x={110} y={370} start={turn2 + 18} color={C.violet}>turned over</L>}
        {f < row2 && (
          <>
            <Eq x={960} y={580} center gap={140} size={84} parts={[[T`\text{H} \to \text{T}`, wf(scene, 1, 'every head')], [T`\text{T} \to \text{H}`, wf(scene, 1, 'every tail')]]} />
          </>
        )}
        {f >= row2 && (
          <>
            <L x={1330} y={170} start={wf(scene, 2, 'two heads')} color={C.muted}>{inL3 ? 'h' : '2'} heads in each half</L>
            <L x={A.left} y={500} start={wf(scene, 2, 'two heads')} color={DKG} center>{inL3 ? 'h' : '2'} heads</L>
            {f < minus ? <L x={A.right} y={500} start={wf(scene, 2, 'just one')} color={C.violet} center>1 head</L> : <L x={A.right} y={500} color={C.violet} center>(3 − h) heads</L>}
          </>
        )}
        {f >= row2 && f < minus && <Eq x={960} y={610} center size={84} parts={[['2', wf(scene, 2, 'two plus')], ['+\\;1', wf(scene, 2, 'plus one')], ['= 3', wf(scene, 2, 'is three', 0, 1), DKG]]} />}
        {f >= minus && f < cards && <Eq x={960} y={610} center size={84} parts={[['h + (3 - h)', -99], ['= 3', total, DKG]]} />}
        {f >= cards && (
          <>
            <Card x={80} y={600} w={860} color={C.green} start={-99}>halves match → 3 heads in all</Card>
            <Card x={980} y={600} w={860} color={C.red} start={cards + 4}>no match → not 3 heads in all</Card>
            <L x={960} y={730} start={wf(scene, 4, 'so count')} size={60} center>Count the rows with exactly 3 heads</L>
          </>
        )}
      </>
    );
  }
  if (f < wf(scene, 7, 'with longer')) { // the last result stays up for 2 s
    const R = { x0: 460, y: 262, r: 60, pitch: 200, gap: 0, split: 6 };
    return (
      <>
        <Stage>
          {range(6).map((i) => {
            const p = PICK.indexOf(i + 1);
            return <Coin key={i} f={f} x={cx(i, R)} y={R.y} r={R.r} from="N" to={p < 0 ? 'T' : 'H'} start={p < 0 ? rest : picked[p]} dur={14} />;
          })}
        </Stage>
        {PICK.map((c, p) => <L key={c} x={cx(c - 1, R)} y={122} start={picked[p] + 4} color={C.violet} center>{['1st', '2nd', '3rd'][p]}</L>)}
        {range(6).map((i) => <L key={i} x={cx(i, R)} y={332} color={C.muted} center>{i + 1}</L>)}
        <Eq x={960} y={435} center size={84} parts={[['6', picked[0]], [T`\times\;5`, picked[1]], [T`\times\;4`, picked[2]], ['= 120', wf(scene, 5, 'one hundred')]]} />
        {ORDERS.map((o, i) => (
          <div key={o} style={{ position: 'absolute', left: 130 + i * 280, top: 575, width: 250, textAlign: 'center', background: VIOBG, borderRadius: 20, padding: '8px 0', fontSize: 52, fontWeight: 900, ...fadeUp(f, wf(scene, 6, 'group of three') + i * 14, 10) }}>{o}</div>
        ))}
        <Eq x={130} y={705} size={68} parts={[[T`3\times2`, wf(scene, 6, 'three times'), C.violet], [T`= 6\text{ orders}`, wf(scene, 6, 'six orders'), C.violet]]} />
        <Eq x={800} y={705} size={68} parts={[[T`120 \div 6`, wf(scene, 6, 'divide')], ['= 20', wf(scene, 6, 'twenty'), DKG]]} />
        <L x={1380} y={708} start={wf(scene, 6, 'again')} size={56} color={DKG}>same count ✓</L>
      </>
    );
  }
  return (
    <>
      <Flips x0={353} y={320} r={52} pitch={125} gap={90} row={faces('NNNNNNNNNN')} split={5} />
      <L x={960} y={450} start={wf(scene, 7, 'longer')} size={64} center>longer halves, like 5 and 5</L>
      <L x={960} y={590} start={wf(scene, 7, 'one count')} size={64} color={C.violet} center>turn the last 5 over</L>
      <L x={960} y={690} start={wf(scene, 7, 'finds')} size={64} color={DKG} center>one count: rows with exactly 5 heads</L>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const toA = wf(scene, 2, 'choice a', 0, 1) + 10; // "1 way" stays up 2 s
  const show = f < toA ? 1 : f < t(4) ? 0 : f < t(5) ? 3 : 4; // choice whose picture is up; its chip is red
  const grow = ease(f, wf(scene, 1, 'three ways'), 16);
  const drop = ease(f, wf(scene, 1, 'no heads'), 16);
  const TROW = { x0: 170, r: 48, pitch: 115, gap: 90, split: 3 };
  const share = lerp(0.5, 20 / 64, ease(f, wf(scene, 6, 'twenty'), 20));
  return (
    <>
      <Chips y={130} state={(i) => (i === show ? 'red' : i === 2 ? 'green' : 'none')} />
      {show === 1 && (
        <>
          <Stage>
            {range(4).map((k) => {
              const mid = k === 1 || k === 2;
              const h = mid ? lerp(190, 285, grow) : lerp(190, 95, drop);
              return <rect key={k} x={130 + k * 260} y={745 - h} width={200} height={h} rx={14} fill={C.violet} />;
            })}
          </Stage>
          {range(4).map((k) => {
            const mid = k === 1 || k === 2;
            return (
              <div key={k}>
                <L x={230 + k * 260} y={755} size={50} color={C.muted} center>{k} {k === 1 ? 'head' : 'heads'}</L>
                <div style={{ position: 'absolute', left: 130 + k * 260, top: 578, width: 200, textAlign: 'center', opacity: ease(f, wf(scene, 0, 'one over four'), 10) * fadeTo(f, wf(scene, 1, 'one head'), 0, 8) }}><Tex tex={T`\dfrac14`} size={56} color="#fff" /></div>
                <L x={230 + k * 260} y={mid ? 382 : 572} start={mid ? wf(scene, 1, 'three ways') + 10 : wf(scene, 1, 'in only')} size={54} color={DKG} center>{mid ? '3 ways' : '1 way'}</L>
              </div>
            );
          })}
          <Strike x={1240} y={480} w={560} start={wf(scene, 1, 'three ways')}>equally likely</Strike>
        </>
      )}
      {show === 0 && (
        <>
          <Flips {...TROW} y={428} row={faces('HTTHTT')} />
          <L x={990} y={393} start={wf(scene, 2, 'copy')}>an exact copy</L>
          <TR x={1420} y={358} tex={T`\dfrac{8}{64} = \dfrac18`} size={62} start={wf(scene, 2, 'copy')} color={C.red} />
          {f < t(3) && <L x={960} y={590} start={wf(scene, 2, 'copy')} size={56} center>1 copy for each of the 8 first halves</L>}
          {f >= t(3) && (
            <>
              <Flips {...TROW} y={604} row={faces(SAMPLE)} />
              <L x={cx(1, { ...TROW })} y={682} start={wf(scene, 3, 'one head')} color={DKG} center>1 head</L>
              <L x={cx(4, { ...TROW })} y={682} start={wf(scene, 3, 'one head')} color={C.violet} center>1 head</L>
              <L x={990} y={569} start={wf(scene, 3, "wasn't")} color={DKG}>not a copy, still a match ✓</L>
              <Strike x={990} y={672} w={680} start={wf(scene, 3, 'still')}>must be a copy</Strike>
            </>
          )}
        </>
      )}
      {show === 3 && (
        <>
          {COLS[1].map((row, j) => <Flips key={row} x0={170} y={408 + j * 138} r={48} pitch={115} gap={90} split={3} row={faces(row + 'NNN')} lastOp={0.35} cut={0} />)}
          <TR x={1020} y={366} tex={T`\dfrac38`} size={92} start={wf(scene, 4, 'three over')} color={C.red} />
          <L x={1130} y={406} start={wf(scene, 4, 'first half')} size={56}>3 of 8 have 1 head</L>
          <Strike x={1020} y={630} w={760} start={wf(scene, 4, 'alone')}>first half is enough</Strike>
        </>
      )}
      {show === 4 && (
        <>
          <div style={{ position: 'absolute', left: 210, top: 400, width: 1500, height: 170, borderRadius: 28, overflow: 'hidden', display: 'flex', color: '#fff', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <div style={{ width: 1500 * share, background: '#0a9a66', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{f >= wf(scene, 6, 'twenty') ? '20 match' : 'match'}</div>
            <div style={{ flex: 1, background: '#77809a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{f >= wf(scene, 6, 'forty four') ? "44 don't" : 'no match'}</div>
          </div>
          <Strike x={610} y={660} w={700} start={wf(scene, 6, "that's far")}>just as likely</Strike>
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = ease(f, wf(scene, 1, 'first two') - 16, 18);
  const o = { x0: 510 - 50 * c, pitch: 150, gap: 100 * c, split: 2 };
  return (
    <>
      <QCard style={fadeUp(f, 0)}><Ask n={7} a={2} b={5} m1={wf(scene, 0, 'seven')} m2={wf(scene, 1, 'same number')} /></QCard>
      <Flips {...o} y={540} r={64} row={faces('NNNNNNN')} cut={c} trays={c} coin={(i) => ({ start: wf(scene, 0, 'flip a') + i * 5, dur: 36, turns: 4 })} />
      <L x={(cx(0, o) + cx(1, o)) / 2} y={645} start={wf(scene, 1, 'first two')} size={56} color={DKG} center>first 2</L>
      <L x={cx(4, o)} y={645} start={wf(scene, 1, 'last five')} size={56} color={C.violet} center>last 5</L>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const w0 = (p: string, skip = 0) => wf(scene, 0, p, 0, skip);
  const ten = wf(scene, 2, 'ten');
  const rev = wf(scene, 5, 'twenty one');
  const ans = ease(f, rev, 12);
  const none = wf(scene, 1, 'no heads'); // each picture stays until the next one is named
  const pair = wf(scene, 2, 'five flips');
  const one = wf(scene, 1, 'one head');
  return (
    <>
      <Table y={130} rows={[
        { label: 'heads', vals: [0, 1, 2], at: [w0('zero'), w0('zero one', 1), w0('or two', 1)], bg: HEADBG },
        { label: 'ways, first 2', vals: [1, 2, 1], at: [w0('in one', 1), w0('two and'), w0('and one', 1)], bg: GREENBG },
        { label: 'ways, last 5', vals: [1, 5, 10], at: [wf(scene, 1, 'one way'), wf(scene, 1, 'five ways'), ten], bg: VIOBG },
        { label: 'matches', vals: [1, 10, 10], at: [wf(scene, 3, 'is one', 0, 1), wf(scene, 3, 'is ten', 0, 1), wf(scene, 3, 'is ten', 1, 1)], color: DKG },
      ]} />
      {f < none && (
        <>
          <Stage>
            <rect x={1310} y={150} width={280} height={150} rx={75} fill="rgba(12,194,129,0.20)" />
            <Group f={f} x={1450} y={225} row="NN" r={56} pitch={130} />
            {['TT', 'HT', 'TH', 'HH'].map((row, i) => <Group key={row} f={f} x={1150 + i * 200} y={610} row={row} pitch={84} op={ease(f, [w0('in one', 1), w0('two and'), w0('two and'), w0('and one', 1)][i], 8)} />)}
          </Stage>
          <L x={1450} y={350} start={w0('so matches')} center>at most 2 heads here,</L>
          <L x={1450} y={430} start={w0('two heads each')} center>so at most 2 in each part</L>
        </>
      )}
      {f >= none && f < pair && (
        <Stage>
          <g opacity={fadeTo(f, one - 8, 0, 8)}><Group f={f} x={1450} y={180} row="TTTTT" r={44} pitch={104} /></g>
          {range(5).map((i) => <Group key={i} f={f} x={1450} y={180 + i * 100} row={range(5).map((j) => (i === j ? 'H' : 'T')).join('')} r={44} pitch={104} op={ease(f, one + i * 5, 8)} />)}
        </Stage>
      )}
      {f >= pair && f < rev && (
        <>
          <Stage>
            <rect x={1170} y={150} width={560} height={130} rx={65} fill="rgba(123,97,255,0.20)" />
            <Group f={f} x={1450} y={215} row="HTTHT" r={48} pitch={106} />
          </Stage>
          <Eq x={1450} y={335} center size={76} parts={[[T`5\times4`, wf(scene, 2, 'five times')], [T`\div\;2`, wf(scene, 2, 'halved')], ['= 10', ten, DKG]]} />
          <L x={1450} y={455} start={wf(scene, 2, 'order')} color={C.muted} center>2 orders for each pair</L>
        </>
      )}
      <Eq x={100} y={590} size={72} parts={[['1+10+10', t(4) - 6], [T`= 21 \text{ matches}`, wf(scene, 4, 'twenty one'), DKG]]} />
      <Eq x={100} y={710} size={72} parts={[['2^7', wf(scene, 4, 'seven')], [T`= 128 \text{ outcomes}`, wf(scene, 4, 'one hundred')]]} />
      {f >= rev && (
        <div style={{ position: 'absolute', left: 1100, width: 700, top: 210, textAlign: 'center', opacity: ans, transform: `scale(${0.85 + 0.15 * ans})` }}>
          <Tex tex={T`\dfrac{21}{128}`} size={180} color={DKG} />
        </div>
      )}
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 1, 'split'); // the table stays until the coins are split
  const s = wf(scene, 0, 'sort');
  const m = wf(scene, 0, 'multiply');
  const add = wf(scene, 0, 'add');
  const c = ease(f, t1 + 4, 18);
  const bye = wf(scene, 1, 'see you');
  const all = (a: number) => [a, a, a, a];
  return (
    <>
      {f < t1 && (
        <>
          <L x={960} y={125} size={72} color={DKG} center>The big idea</L>
          <Table x={100} y={250} rows={[
            { label: 'heads', vals: [0, 1, 2, 3], at: all(8), bg: HEADBG },
            { label: 'ways, first', vals: [1, 3, 3, 1], at: all(s), bg: GREENBG },
            { label: 'ways, last', vals: [1, 3, 3, 1], at: all(s + 8), bg: VIOBG },
            { label: 'matches', vals: [1, 9, 9, 1], at: all(m), color: DKG },
          ]} />
          <L x={1230} y={280} start={s} size={64}>1. Sort by heads</L>
          <L x={1230} y={420} start={m} size={64}>2. Multiply</L>
          <L x={1230} y={560} start={add} size={64}>3. Add</L>
          <TR x={390} y={700} tex="1+9+9+1 = 20" size={76} start={add} color={DKG} />
        </>
      )}
      {f >= t1 && f < bye && (
        <>
          <Flips x0={960 - 500 - 65 * c} y={450} r={82} pitch={200} gap={130 * c} row={N6} split={3} cut={c} trays={c} />
          <L x={960} y={620} start={wf(scene, 1, 'half')} size={80} color={C.violet} center>match?</L>
        </>
      )}
      <SignOff start={bye} />
      <Confetti x={960} y={300} start={bye + 6} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-half': SolHalf,
  'sol1-match': SolMatch,
  sol2: SolTurn,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumb: two halves of three hidden coins, side by side; no faces, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Left =', <span style={{ color: C.red }}>Right?</span>]}>
    <svg viewBox="0 0 620 640" style={{ width: '100%', height: '100%' }}>
      <rect x={40} y={10} width={220} height={620} rx={110} fill="rgba(12,194,129,0.22)" />
      <rect x={360} y={10} width={220} height={620} rx={110} fill="rgba(123,97,255,0.22)" />
      <line x1={310} x2={310} y1={10} y2={630} stroke={C.ink} strokeWidth={8} strokeDasharray="24 18" />
      {range(6).map((i) => <Coin key={i} f={0} x={i < 3 ? 150 : 470} y={120 + (i % 3) * 200} r={88} from="N" />)}
    </svg>
  </ThumbFrame>
);
