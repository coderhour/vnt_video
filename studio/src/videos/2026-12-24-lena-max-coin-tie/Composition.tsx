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

export const SLUG = '2026-12-24-lena-max-coin-tie';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const LENA = C.primary;
const MAX = C.violet;
const GOLD = C.amber;
const DKG = '#0a8a5c';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const T = String.raw;
const CHOICES = [T`\dfrac{35}{256}`, T`\dfrac15`, T`\dfrac14`, T`\dfrac{35}{128}`, T`\dfrac38`];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

type Face = 'H' | 'T' | 'N';
const opp = (a: Face): Face => (a === 'H' ? 'T' : 'H');

type FCProps = {
  f: number; x: number; y: number; r?: number; rim: string; from: Face; to?: Face; start?: number; dur?: number; spin?: number;
  op?: number; glow?: number; glowColor?: string;
};
/** A coin that can flip from one face to another (scaleX trick). Static when `start` is omitted. */
const FC: React.FC<FCProps> = ({ f, x, y, r = 35, rim, from, to = from, start = 1e9, dur = 20, spin = 1, op = 1, glow = 0, glowColor = GOLD }) => {
  if (op <= 0) return null;
  const p = cl((f - start) / dur);
  const n = from === to ? 2 * spin : 2 * spin - 1;
  const seg = p <= 0 ? 0 : Math.floor(p * n + 0.5);
  let face: Face = from;
  if (p > 0) face = seg >= n ? to : seg === 0 ? from : from === 'N' ? (seg % 2 === 1 ? 'H' : 'T') : seg % 2 === 1 ? opp(from) : from;
  const sx = p <= 0 || p >= 1 ? 1 : Math.cos(p * n * Math.PI);
  const dy = p > 0 && p < 1 ? -Math.sin(p * Math.PI) * (n > 1 ? 34 : 22) : 0;
  const fill = face === 'H' ? C.primary : face === 'T' ? '#e6e9f0' : '#ffffff';
  const letter = face === 'N' ? '?' : face;
  const lc = face === 'H' ? '#fff' : face === 'T' ? C.ink : C.muted;
  return (
    <g opacity={op} transform={`translate(${x} ${y + dy}) scale(${Math.max(0.05, Math.abs(sx))} 1)`}>
      {glow > 0 && <circle r={r + 8} fill="none" stroke={glowColor} strokeWidth={7} opacity={glow} />}
      <circle r={r} fill={fill} stroke={rim} strokeWidth={7} />
      <text y={2} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.05} textAnchor="middle" dominantBaseline="central" fill={lc}>
        {letter}
      </text>
    </g>
  );
};

// ---------- small building blocks ----------

const RowLabel: React.FC<{ x: number; y: number; color: string; start?: number; w?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start = 0, w = 400, size = 52, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={{ ...fadeUp(f, start), whiteSpace: 'nowrap' }}>{children}</Text>;
};

const TR: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; color?: string; op?: number; center?: boolean }> = ({ x, y, tex, size = 56, start, color = C.ink, op = 1, center = false }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...(center ? { transform: `translateX(-50%) ${s.transform}` } : { transform: s.transform }), opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 800, size = 52, color = C.ink, start, align = 'left', children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={800} color={color} align={align} style={{ ...fadeUp(f, start), whiteSpace: 'nowrap' }}>{children}</Text>;
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x = 60, y = 130, w = 900, size = 48, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

type ChipState = 'none' | 'green' | 'red' | 'dim';
const Chips: React.FC<{ x: number; y: number; vals: string[]; start: (i: number) => number; state?: (i: number) => ChipState; pitch?: number; size?: number; cw?: number }> = ({ x, y, vals, start, state = () => 'none', pitch = 320, size = 56, cw = 290 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const st = state(i);
        const bc = st === 'green' ? C.green : st === 'red' ? C.red : 'transparent';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', width: cw, boxSizing: 'border-box', gap: 12, background: st === 'green' ? 'rgba(33,196,93,0.14)' : C.card, border: `5px solid ${bc}`, borderRadius: 20, padding: '16px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...(() => { const s = fadeUp(f, start(i), 10); return { transform: s.transform, opacity: (s.opacity as number) * (st === 'dim' ? 0.4 : 1) }; })() }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} color={st === 'green' ? '#0d8a3a' : C.ink} />
          </div>
        );
      })}
    </>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const out = (f: number, at0: number, dur = 12) => fadeTo(f, at0, 0, dur);
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 10, 10));

/** White box with a coloured border; `title` on top. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; show?: number; children: React.ReactNode }> = ({ x, y, w, start, show = start - 6, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, show, 8), textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 22, padding: '14px 0', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
      {children}
      <div style={{ position: 'absolute', left: 30, top: '50%', height: 9, borderRadius: 5, background: C.red, width: (w - 60) * p }} />
    </div>
  );
};

/** Two rows of n unflipped coins with names. */
const Rows: React.FC<{ x: number; y1: number; y2: number; n: number; pitch?: number; r?: number; start?: number; label?: number }> = ({ x, y1, y2, n, pitch = 100, r = 38, start = 0, label = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {range(n).map((i) => <FC key={`a${i}`} f={f} x={x + i * pitch} y={y1} r={r} rim={LENA} from="N" op={ease(f, start + i * 3, 10)} />)}
        {range(n).map((i) => <FC key={`b${i}`} f={f} x={x + i * pitch} y={y2} r={r} rim={MAX} from="N" op={ease(f, start + 6 + i * 3, 10)} />)}
      </Stage>
      <RowLabel x={label} y={y1 - 34} color={LENA} start={start} w={200}>Lena</RowLabel>
      <RowLabel x={label} y={y2 - 34} color={MAX} start={start} w={200}>Max</RowLabel>
    </>
  );
};

/** Table rows: label + cells, each cell shown at its own frame. `dy` = row offset from y. */
type TRow = { label: string; color: string; vals: (number | string)[]; at: number[]; bg: string; vc?: string; show: number; dy: number };
const COLX = (k: number) => 470 + k * 220;
const Tab: React.FC<{ y: number; rows: TRow[] }> = ({ y, rows }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, ri) => (
        <div key={ri} style={{ opacity: ease(f, r.show, 10) }}>
          <Text x={90} y={y + r.dy + 14} w={370} size={52} weight={900} color={r.color} style={{ whiteSpace: 'nowrap' }}>{r.label}</Text>
          {r.vals.map((v, k) => (
            <div key={k} style={{ position: 'absolute', left: COLX(k), top: y + r.dy, width: 190, height: 90, borderRadius: 20, background: r.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: r.vc ?? C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: ease(f, r.at[k], 8), transform: `scale(${0.6 + 0.4 * ease(f, r.at[k], 10)})` }}>{v}</span>
            </div>
          ))}
        </div>
      ))}
    </>
  );
};
const HEADBG = '#e8eaf1';
const GREENBG = 'rgba(33,196,93,0.14)';

/** n × n dots, one per (Lena way, Max way) pair. */
const PairGrid: React.FC<{ n: number; start: number; x0: number; y0: number; op?: number }> = ({ n, start, x0, y0, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(n * n).map((i) => (
        <circle key={i} cx={x0 + (i % n) * 36} cy={y0 + Math.floor(i / n) * 36} r={13} fill={LENA} stroke={MAX} strokeWidth={6} opacity={ease(f, start + i * 1.2, 6) * op} />
      ))}
    </Stage>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, wf(scene, 0, 'how often'), 14);
  return (
    <>
      <Stage>
        {range(4).map((i) => <FC key={`a${i}`} f={f} x={420 + i * 150} y={300} r={58} rim={LENA} from="N" start={wf(scene, 0, 'lena') + i * 5} dur={60} spin={3} />)}
        {range(4).map((i) => <FC key={`b${i}`} f={f} x={420 + i * 150} y={560} r={58} rim={MAX} from="N" start={wf(scene, 0, 'max') + i * 5} dur={60} spin={3} />)}
      </Stage>
      <RowLabel x={150} y={266} color={LENA} start={0} w={200} size={64}>Lena</RowLabel>
      <RowLabel x={150} y={526} color={MAX} start={0} w={200} size={64}>Max</RowLabel>
      <Text x={1500} y={250} w={600} size={260} weight={900} color={C.violet} align="center" style={{ opacity: q, transform: `scale(${0.7 + 0.3 * q})`, lineHeight: 1.1, whiteSpace: 'nowrap' }}>= ?</Text>
      <Text x={1500} y={560} w={600} size={64} weight={900} align="center" style={{ ...fadeUp(f, wf(scene, 0, 'tie')), whiteSpace: 'nowrap' }}>a tie?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1000} size={52} style={fadeUp(f, 6)}>
        Lena flips <Mark on={wf(scene, 1, 'four fair')}>4</Mark> fair coins and Max flips <Mark on={wf(scene, 1, 'four fair', 0, 0, 1)}>4</Mark> fair coins. What is the probability that they get the <Mark on={wf(scene, 2, 'same number')}>same number of heads</Mark>?
      </QCard>
      <Rows x={1330} y1={240} y2={420} n={4} start={8} label={1150} />
      <Chips x={120} y={630} vals={CHOICES} start={(i) => 30 + i * 6} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = scene.lines[2].from;
  const pair = (a: number, v: string) => <span style={{ opacity: ease(f, a, 10), transform: fadeUp(f, a).transform }}>{v}</span>;
  const lf: Face[] = ['H', 'T', 'T', 'T'];
  const mf: Face[] = ['T', 'T', 'H', 'T'];
  const cs = wf(scene, 1, 'show heads');
  const hm = wf(scene, 1, 'only how many');
  return (
    <>
      <QCard w={1800} size={50} style={{ padding: '18px 40px' }}>
        Lena flips 4 fair coins and Max flips 4 fair coins. What is the probability that they get the same number of heads?
      </QCard>
      <Rows x={260} y1={410} y2={550} n={4} label={60} />
      <div style={{ opacity: out(f, cs, 10) }}>
        <Note x={800} y={340} start={wf(scene, 0, 'same number')} color={C.muted}>same number of heads:</Note>
        <div style={{ position: 'absolute', left: 800, top: 420, display: 'flex', gap: 56, whiteSpace: 'nowrap', fontSize: 72, fontWeight: 900 }}>
          {pair(wf(scene, 0, 'no heads'), '0 = 0')}
          {pair(wf(scene, 0, 'get one'), '1 = 1')}
          {pair(wf(scene, 0, 'all the way'), '…')}
          {pair(wf(scene, 0, 'getting four'), '4 = 4')}
        </div>
      </div>
      <div style={{ opacity: win(f, cs, wf(scene, 2, 'doubles')) }}>
        <Stage>
          {lf.map((fc, i) => <FC key={`l${i}`} f={f} x={860 + i * 90} y={420} r={34} rim={LENA} from={fc} op={ease(f, cs + i * 3, 8)} />)}
          {mf.map((fc, i) => <FC key={`m${i}`} f={f} x={860 + i * 90} y={540} r={34} rim={MAX} from={fc} op={ease(f, cs + 6 + i * 3, 8)} />)}
        </Stage>
        <Note x={1260} y={390} start={hm} color={LENA}>1 head</Note>
        <Note x={1260} y={510} start={hm} color={MAX}>1 head</Note>
        <Pill x={1560} y={445} color={C.green} style={{ ...fadeUp(f, hm + 14), fontSize: 52, whiteSpace: 'nowrap' }}>tie ✓</Pill>
      </div>
      <div style={{ opacity: ease(f, t2, 10) }}>
        <TR x={820} y={400} tex={T`2^8`} size={80} start={wf(scene, 2, 'doubles')} />
        <TR x={960} y={400} tex={T`= 256`} size={80} start={wf(scene, 2, 'two hundred')} />
        <Note x={820} y={540} start={wf(scene, 2, 'equally likely')} color={C.muted}>all equally likely</Note>
      </div>
      <Chips x={120} y={640} vals={CHOICES} start={() => 0} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const n = variant ? 3 : 4;
  return (
    <>
      <QCard w={1700} size={52} style={fadeUp(f, 6)}>
        Lena flips <b>{n}</b> fair coins and Max flips <b>{n}</b> fair coins. What is the probability that {variant ? 'Lena gets exactly one more head than Max' : 'they get the same number of heads'}?
      </QCard>
      {!variant && <Chips x={60} y={400} vals={CHOICES} start={() => 4} pitch={265} cw={245} />}
      <Rows x={350} y1={650} y2={780} n={n} start={8} label={120} />
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </>
  );
};

/** Four rows of Lena's coins side by side; in row g only coin g shows `odd`. */
const OneOdd: React.FC<{ odd: Face; start: number }> = ({ odd, start }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(16).map((i) => {
        const g = Math.floor(i / 4);
        return <FC key={i} f={f} x={180 + g * 430 + (i % 4) * 85} y={600} r={36} rim={LENA} from={i % 4 === g ? odd : opp(odd)} op={ease(f, start + g * 8, 10)} />;
      })}
    </Stage>
  );
};

const Counts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const head = wf(scene, 0, 'how many');
  const lenaAt = [wf(scene, 1, 'one way'), wf(scene, 1, 'four ways'), wf(scene, 2, 'six ways'), wf(scene, 3, 'four ways again'), wf(scene, 3, 'one way')];
  const mx = wf(scene, 4, 'max has');
  const rows: TRow[] = [
    { label: 'heads', color: C.muted, vals: [0, 1, 2, 3, 4], at: range(5).map((k) => head + k * 3), bg: HEADBG, show: head, dy: 0 },
    { label: "Lena's ways", color: LENA, vals: [1, 4, 6, 4, 1], at: lenaAt, bg: C.card, show: wf(scene, 0, "lena's"), dy: 112 },
    { label: "Max's ways", color: MAX, vals: [1, 4, 6, 4, 1], at: range(5).map((k) => mx + 6 + k * 4), bg: C.card, show: mx, dy: 224 },
  ];
  return (
    <>
      <Tab y={140} rows={rows} />
      <div style={{ opacity: out(f, wf(scene, 1, 'one head'), 10) }}>
        <Stage>
          {range(4).map((i) => <FC key={i} f={f} x={735 + i * 150} y={600} r={58} rim={LENA} from="N" op={ease(f, wf(scene, 0, "lena's") + i * 4, 10)} />)}
        </Stage>
      </div>
      <div style={{ opacity: out(f, t(2) - 10, 10) }}>
        <OneOdd odd="H" start={wf(scene, 1, 'four ways')} />
      </div>
      <div style={{ opacity: out(f, t(4) - 10, 10) }}>
        <OneOdd odd="T" start={wf(scene, 3, 'one tail', 1)} />
      </div>
      <div style={{ opacity: win(f, t(2), wf(scene, 3, 'one tail', 1)) }}>
        <TR x={470} y={560} tex={T`4 \times 3 \div 2`} size={80} start={wf(scene, 2, 'four times three')} />
        <TR x={930} y={560} tex={T`= 6`} size={80} start={wf(scene, 2, 'six ways')} />
      </div>
      <div style={{ opacity: ease(f, t(4), 10) }}>
        <TR x={470} y={560} tex={T`1 + 4 + 6 + 4 + 1`} size={80} start={wf(scene, 4, 'one four')} />
        <TR x={1280} y={560} tex={T`= 16`} size={80} start={wf(scene, 4, 'sixteen')} color={DKG} />
      </div>
    </>
  );
};

const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const prodAt = [wf(scene, 0, 'is one', 1), wf(scene, 1, 'sixteen'), wf(scene, 2, 'thirty six'), wf(scene, 3, 'sixteen again'), wf(scene, 3, 'just one', 1)];
  const rows: TRow[] = [
    { label: 'heads', color: C.muted, vals: [0, 1, 2, 3, 4], at: [0, 0, 0, 0, 0], bg: HEADBG, show: 0, dy: 0 },
    { label: "Lena's ways", color: LENA, vals: [1, 4, 6, 4, 1], at: [0, 0, 0, 0, 0], bg: C.card, show: 0, dy: 112 },
    { label: "Max's ways", color: MAX, vals: [1, 4, 6, 4, 1], at: [0, 0, 0, 0, 0], bg: C.card, show: 0, dy: 224 },
    { label: 'ways × ways', color: DKG, vals: [1, 16, 36, 16, 1], at: prodAt, bg: GREENBG, vc: DKG, show: wf(scene, 0, 'look for'), dy: 336 },
  ];
  const end = wf(scene, 6, 'choice d');
  return (
    <>
      <div style={{ opacity: out(f, t(5), 10) }}>
        <Tab y={140} rows={rows} />
        <div style={{ opacity: win(f, t(1), t(2)) }}>
          <PairGrid n={4} start={wf(scene, 1, 'any of')} x0={520} y0={655} op={1} />
          <Note x={800} y={680} start={wf(scene, 1, "max's four", 1)} color={C.muted}>4 × 4 pairs</Note>
        </div>
        <div style={{ opacity: win(f, t(2), t(3)) }}>
          <PairGrid n={6} start={wf(scene, 2, 'six times')} x0={520} y0={655} />
          <Note x={800} y={680} start={wf(scene, 2, 'six times')} color={C.muted}>6 × 6 pairs</Note>
        </div>
        <TR x={400} y={655} tex={T`1 + 16 + 36 + 16 + 1`} size={80} start={wf(scene, 4, 'one plus')} op={ease(f, t(4), 4)} />
        <TR x={1310} y={655} tex={T`= 70`} size={80} start={wf(scene, 4, 'seventy')} color={DKG} op={ease(f, t(4), 4)} />
      </div>
      <TR x={200} y={170} tex={T`\dfrac{70}{256}`} size={110} start={wf(scene, 5, 'seventy')} />
      <TR x={540} y={205} tex={T`\xrightarrow{\ \div 2\ }`} size={80} start={wf(scene, 5, 'divide')} />
      <TR x={900} y={170} tex={T`\dfrac{35}{128}`} size={110} start={wf(scene, 6, 'thirty five')} color={DKG} />
      <div style={{ opacity: ease(f, t(5), 10) }}>
        <Chips x={120} y={500} vals={CHOICES} start={() => t(5) + 4} state={(i) => (f >= end ? (i === 3 ? 'green' : 'dim') : 'none')} />
      </div>
      <Answer x={1560} y={300} value="D" start={end} chime={CHIME} />
    </>
  );
};

const LA: Face[] = ['H', 'H', 'H', 'T']; // Lena: 3 heads
const MA: Face[] = ['H', 'H', 'T', 'H']; // Max: 3 heads, 1 tail
const PICK = [0, 2, 5, 7];
const cx8 = (i: number) => 280 + i * 160 + (i >= 4 ? 80 : 0);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const lg = ease(f, wf(scene, 0, "lena's heads"), 10);
  const mg = ease(f, wf(scene, 0, "max's tails"), 10);
  const sw = wf(scene, 3, 'if that');
  const pickAt = wf(scene, 4, 'any four');
  const lenaH = wf(scene, 4, 'heads for lena');
  const maxT = wf(scene, 4, 'tails for max');
  const other = wf(scene, 5, 'other side');
  const L8 = range(8).map((i) => {
    const lenaSide = i < 4;
    const picked = PICK.includes(i);
    const ringIdx = PICK.indexOf(i);
    const ring = picked ? ease(f, pickAt + ringIdx * 8, 10) : 0;
    const to: Face = picked ? (lenaSide ? 'H' : 'T') : lenaSide ? 'T' : 'H';
    const start = picked ? (lenaSide ? lenaH : maxT) + (i % 4) * 4 : other + (i % 4) * 5;
    return <FC key={i} f={f} x={cx8(i)} y={370} r={50} rim={lenaSide ? LENA : MAX} from="N" to={to} start={start} dur={22} glow={ring} />;
  });
  return (
    <>
      <div style={{ opacity: out(f, t(4), 10) }}>
        <Stage>
          {LA.map((fc, i) => <FC key={`a${i}`} f={f} x={170 + i * 100} y={300} r={40} rim={LENA} from={fc} op={ease(f, 6 + i * 3, 10)} glow={fc === 'H' ? lg : 0} />)}
          {MA.map((fc, i) => <FC key={`b${i}`} f={f} x={170 + i * 100} y={560} r={40} rim={MAX} from={fc} op={ease(f, 12 + i * 3, 10)} glow={fc === 'T' ? mg : 0} />)}
        </Stage>
        <RowLabel x={112} y={172} color={LENA} start={6}>Lena</RowLabel>
        <RowLabel x={112} y={436} color={MAX} start={6}>Max</RowLabel>
        <Note x={112} y={354} start={wf(scene, 1, 'three heads')} color={LENA}>3 heads</Note>
        <Note x={112} y={620} start={wf(scene, 1, 'one tail')} color={MAX}>1 tail</Note>
        <div style={{ opacity: ease(f, t(1), 8) * (1 - ease(f, sw - 10, 10)) }}>
          <TR x={850} y={200} tex={T`3 + 1`} size={80} start={wf(scene, 1, 'three plus')} />
          <TR x={1092} y={200} tex={T`= 4`} size={80} start={wf(scene, 1, 'is four')} />
        </div>
        <div style={{ opacity: win(f, t(2), sw) }}>
          <Note x={850} y={340} start={wf(scene, 2, 'four minus')}>Max's tails = 4 − Max's heads</Note>
          <Note x={850} y={450} start={wf(scene, 2, "lena's heads")}>Lena's heads + Max's tails = 4</Note>
          <Pill x={850} y={570} color={C.green} style={{ ...fadeUp(f, wf(scene, 2, 'make four')), fontSize: 50, whiteSpace: 'nowrap' }}>true in every tie ✓</Pill>
        </div>
        <div style={{ opacity: ease(f, sw, 10) }}>
          <Note x={850} y={260} start={sw} color={C.muted}>total = Lena's heads + Max's tails</Note>
          <TR x={850} y={380} tex={T`\text{tie} \Longleftrightarrow \text{total} = 4`} size={72} start={wf(scene, 3, 'total is')} />
        </div>
      </div>
      <div style={{ opacity: ease(f, t(4), 10) }}>
        <Stage>{L8}</Stage>
        <Note x={520} y={240} w={500} align="center" start={t(4) + 4} color={LENA}>Lena's coins</Note>
        <Note x={1240} y={240} w={500} align="center" start={t(4) + 4} color={MAX}>Max's coins</Note>
        <Note x={520} y={450} w={300} align="center" start={wf(scene, 5, 'each pick')} color={LENA}>2 heads</Note>
        <Note x={1240} y={450} w={300} align="center" start={wf(scene, 5, 'each pick')} color={MAX}>2 heads</Note>
        <Pill x={780} y={445} color={C.green} style={{ ...fadeUp(f, wf(scene, 5, 'each pick')), fontSize: 50, whiteSpace: 'nowrap' }}>tie ✓</Pill>
        <TR x={150} y={585} tex={T`8 \times 7 \times 6 \times 5`} size={72} start={wf(scene, 6, 'eight times')} />
        <TR x={720} y={585} tex={T`= 1680`} size={72} start={wf(scene, 6, 'one thousand')} />
        <TR x={1150} y={585} tex={T`4 \times 3 \times 2`} size={72} start={wf(scene, 7, 'four times three')} />
        <TR x={1560} y={585} tex={T`= 24`} size={72} start={wf(scene, 7, 'twenty four')} />
        <TR x={700} y={715} tex={T`1680 \div 24`} size={72} start={wf(scene, 7, 'divide')} />
        <TR x={1150} y={715} tex={T`= 70`} size={72} start={wf(scene, 7, 'seventy')} color={DKG} />
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  // chip index: A 0, B 1, C 2, D 3, E 4
  const hot = [t(2), t(0), t(5), -1, t(4)];
  const off = [t(4), t(2), Infinity, -1, t(5)];
  const state = (i: number): ChipState => (i === 3 ? 'green' : f >= hot[i] && f < off[i] ? 'red' : 'none');
  const aEnd = wf(scene, 4, 'three over eight') + 2; // A stays up into the E line, E into the C line, so each result is up 2 s
  const eEnd = wf(scene, 5, 'one over four');
  const morph = ease(f, t(1) + 6, 24);
  const tgt = [44, 176, 264, 176, 44];
  const vals = [1, 4, 6, 4, 1];
  const bx = (k: number) => 200 + k * 150;
  const base = 680;
  const lh: Face[] = ['H', 'H', 'T', 'T'];
  return (
    <>
      <Chips x={120} y={140} vals={CHOICES} start={(i) => 4 + i * 4} state={state} />
      {/* B */}
      <div style={{ position: 'absolute', inset: 0, opacity: win(f, t(0), t(2)) }}>
        <Stage>
          {range(5).map((k) => (
            <rect key={k} x={bx(k)} y={base - lerp(176, tgt[k], morph) * ease(f, wf(scene, 0, 'zero to', 0) + k * 3, 14)} width={110} height={lerp(176, tgt[k], morph) * ease(f, wf(scene, 0, 'zero to') + k * 3, 14)} rx={6} fill={k === 2 ? GOLD : '#9fb0d0'} />
          ))}
        </Stage>
        {range(5).map((k) => (
          <Text key={k} x={bx(k) + 55} y={base + 16} w={150} size={52} weight={900} color={C.muted} align="center" style={{ ...fadeUp(f, wf(scene, 0, 'zero to') + k * 3) }}>{k}</Text>
        ))}
        <Note x={bx(2) + 55} y={base + 80} w={700} align="center" start={wf(scene, 0, 'zero to')} color={C.muted}>number of heads</Note>
        {range(5).map((k) => (
          <Text key={k} x={bx(k) + 55} y={base - tgt[k] - 70} w={150} size={52} weight={900} align="center" style={{ opacity: ease(f, t(1) + 30 + k * 2, 10), whiteSpace: 'nowrap' }}>{vals[k]}</Text>
        ))}
        <div style={{ opacity: out(f, t(1), 10) }}>
          <TR x={1180} y={440} tex={T`\dfrac15 \text{ each}`} size={80} start={wf(scene, 0, 'one over five')} />
        </div>
        <Strike x={1150} y={440} w={650} start={wf(scene, 1, 'six ways')}>all equally likely</Strike>
      </div>
      {/* A */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, t(2), 10) * (1 - ease(f, aEnd, 10)) }}>
        <div style={{ opacity: out(f, t(3), 10) }}>
          <TR x={500} y={400} tex={T`\dfrac{35}{256}`} size={110} start={wf(scene, 2, 'thirty five')} />
          <TR x={750} y={400} tex={T`= \dfrac{70}{512}`} size={110} start={wf(scene, 2, 'divided')} />
        </div>
        <Strike x={150} y={420} w={750} start={wf(scene, 3, 'nine coins')} show={wf(scene, 3, 'five hundred')}>out of 512</Strike>
        <TR x={525} y={570} center tex={T`2^9 = 512`} size={80} start={wf(scene, 3, 'nine coins')} />
        <Note x={525} y={690} w={750} align="center" start={wf(scene, 3, 'nine coins')} color={C.muted}>9 coins</Note>
        <TR x={1360} y={570} center tex={T`2^8 = 256`} size={80} start={wf(scene, 3, 'have eight')} color={DKG} />
        <Note x={1360} y={690} w={700} align="center" start={wf(scene, 3, 'have eight')} color={DKG}>8 coins</Note>
      </div>
      {/* E */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, t(4), 10) * (1 - ease(f, eEnd, 10)) }}>
        <Stage>
          {lh.map((fc, i) => <FC key={i} f={f} x={330 + i * 110} y={494} r={45} rim={LENA} from={fc} op={ease(f, wf(scene, 4, 'lena alone') + i * 3, 10)} />)}
        </Stage>
        <RowLabel x={90} y={460} color={LENA} start={wf(scene, 4, 'lena alone')} w={200}>Lena</RowLabel>
        <TR x={880} y={370} tex={T`\dfrac38`} size={100} start={aEnd + 8} />
        <TR x={990} y={370} tex={T`= \dfrac{6}{16}`} size={100} start={wf(scene, 4, 'exactly two')} />
        <Strike x={540} y={660} w={840} start={wf(scene, 4, 'wrong question')} show={wf(scene, 4, 'lena alone')}>only Lena's coins</Strike>
      </div>
      {/* C */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, t(5), 10) }}>
        <TR x={400} y={380} tex={T`\dfrac14`} size={100} start={eEnd + 8} />
        <TR x={510} y={380} tex={T`= \dfrac{64}{256}`} size={100} start={wf(scene, 5, 'sixty four')} color={C.red} />
        <TR x={1150} y={380} tex={T`\dfrac{70}{256}`} size={100} start={wf(scene, 5, 'seventy')} color={DKG} />
        <Note x={960} y={660} w={1000} size={72} align="center" start={wf(scene, 5, 'seventy')}>64 is not 70</Note>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1700} size={56} style={fadeUp(f, 6)}>
        Lena flips <b>3</b> fair coins, and Max flips <b>3</b> fair coins. What is the probability that Lena gets <Mark on={wf(scene, 1, 'exactly one')}>exactly one more head</Mark> than Max?
      </QCard>
      <Rows x={760} y1={560} y2={730} n={3} pitch={130} r={52} start={wf(scene, 0, 'your turn')} label={500} />
      <TR x={1250} y={620} tex={T`\text{Lena} = \text{Max} + 1`} size={64} start={wf(scene, 1, 'exactly one')} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const head = wf(scene, 0, 'three coins');
  const ways = [wf(scene, 0, 'in one'), wf(scene, 0, 'one three', 1), wf(scene, 0, 'three three', 1), wf(scene, 0, 'and one', 1)];
  const rows: TRow[] = [
    { label: 'heads', color: C.muted, vals: [0, 1, 2, 3], at: range(4).map((k) => head + k * 3), bg: HEADBG, show: head, dy: 0 },
    { label: "Max's ways", color: MAX, vals: [1, 3, 3, 1], at: ways, bg: C.card, show: head, dy: 112 },
    { label: "Lena's ways", color: LENA, vals: [1, 3, 3, 1], at: ways, bg: C.card, show: head, dy: 332 },
  ];
  const arrows = [wf(scene, 1, 'lena gets'), wf(scene, 2, 'lena gets'), wf(scene, 3, 'lena gets')];
  const rev = wf(scene, 5, 'fifteen over');
  const ans = ease(f, rev, 14);
  const ay1 = 140 + 112 + 90 + 4;
  const ay2 = 140 + 332 - 4;
  return (
    <>
      <div style={{ opacity: out(f, rev, 10) }}>
        <Tab y={140} rows={rows} />
        <Stage>
          {arrows.map((a, k) => {
            const p = ease(f, a, 14) * 0.9; // the head covers the last tenth
            const x1 = COLX(k) + 95;
            const x2 = COLX(k + 1) + 95;
            const ex = x1 + (x2 - x1) * p;
            const ey = ay1 + (ay2 - ay1) * p;
            return (
              <g key={k} opacity={p > 0 ? 1 : 0}>
                <line x1={x1} y1={ay1} x2={ex} y2={ey} stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
                {p > 0.88 && <polygon points={`${x2},${ay2} ${x2 - 34},${ay2 - 1} ${x2 - 18},${ay2 - 29}`} fill={GOLD} />}
              </g>
            );
          })}
        </Stage>
        <TR x={130} y={620} tex={T`3 \times 1 = 3`} size={72} start={wf(scene, 1, 'three times')} />
        <TR x={680} y={620} tex={T`3 \times 3 = 9`} size={72} start={wf(scene, 2, 'three times')} />
        <TR x={1230} y={620} tex={T`1 \times 3 = 3`} size={72} start={wf(scene, 3, 'one times')} />
        <TR x={130} y={745} tex={T`3 + 9 + 3`} size={72} start={wf(scene, 4, 'three plus')} />
        <TR x={560} y={745} tex={T`= 15`} size={72} start={wf(scene, 4, 'fifteen')} color={DKG} />
        <TR x={960} y={745} tex={T`2^6 = 64`} size={72} start={wf(scene, 4, 'sixty four')} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', opacity: ans, transform: `scale(${0.85 + 0.15 * ans})` }}>
        <Tex tex={T`\dfrac{15}{64}`} size={180} color={DKG} />
      </div>
      <Chime start={lineEnd(scene, 5) - 20} />
      <Confetti x={960} y={430} start={lineEnd(scene, 5)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = scene.lines[1].from;
  const t2 = scene.lines[2].from;
  const sq = [1, 16, 36, 16, 1];
  const a0 = wf(scene, 0, 'split');
  const rows: TRow[] = [
    { label: 'heads', color: C.muted, vals: [0, 1, 2, 3, 4], at: range(5).map((k) => a0 + k * 3), bg: HEADBG, show: a0, dy: 0 },
    { label: 'ways × ways', color: DKG, vals: sq, at: range(5).map((k) => wf(scene, 0, 'square') + k * 4), bg: GREENBG, vc: DKG, show: wf(scene, 0, 'square'), dy: 112 },
  ];
  const base = 800;
  return (
    <>
      <div style={{ opacity: out(f, t2, 12) }}>
        <Tab y={150} rows={rows} />
        <Stage>
          {sq.map((v, k) => {
            const h = (v / 36) * 400 * ease(f, t1 + k * 4, 18);
            return h > 0 ? <rect key={k} x={COLX(k)} y={base - h} width={190} height={h} rx={8} fill={k === 2 ? GOLD : '#9fb0d0'} /> : null;
          })}
        </Stage>
        <Note x={90} y={560} w={360} start={wf(scene, 1, 'middle')} color="#b36b00">middle: most ways</Note>
      </div>
      <SignOff start={t2 + 6} />
      <Confetti x={960} y={380} start={t2 + 12} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-counts': Counts,
  'sol1-match': Match,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumb: 4 green coins over 4 violet coins, all faces hidden, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Score?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={120} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={LENA}>Lena: 4 coins</text>
      {range(4).map((i) => <FC key={`a${i}`} f={0} x={340 + (i - 1.5) * 150} y={225} r={62} rim={LENA} from="N" />)}
      <text x={340} y={390} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={MAX}>Max: 4 coins</text>
      {range(4).map((i) => <FC key={`b${i}`} f={0} x={340 + (i - 1.5) * 150} y={495} r={62} rim={MAX} from="N" />)}
    </svg>
  </ThumbFrame>
);
