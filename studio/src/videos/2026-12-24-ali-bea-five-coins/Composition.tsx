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

export const SLUG = '2026-12-24-ali-bea-five-coins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ALI = C.primary;
const BEA = C.violet;
const PILE = '#9fb0d0';
const GOLD = C.amber;
const DKG = '#0a8a5c';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const comb = (n: number, k: number): number => (k < 0 || k > n ? 0 : k === 0 || k === n ? 1 : comb(n - 1, k - 1) + comb(n - 1, k));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const T = String.raw;
const CHOICES = [T`\dfrac{193}{1024}`, T`\dfrac{63}{256}`, T`\dfrac38`, T`\dfrac{193}{512}`, T`\dfrac12`];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
  op?: number; dashed?: boolean; glow?: number; glowColor?: string; scale?: number;
};
/** A coin that can flip from one face to another (scaleX trick). Static when `start` is omitted. */
const FC: React.FC<FCProps> = ({ f, x, y, r = 35, rim, from, to = from, start = 1e9, dur = 20, spin = 1, op = 1, dashed = false, glow = 0, glowColor = GOLD, scale = 1 }) => {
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
    <g opacity={op} transform={`translate(${x} ${y + dy}) scale(${Math.max(0.05, Math.abs(sx)) * scale} ${scale})`}>
      {glow > 0 && <circle r={r + 7} fill="none" stroke={glowColor} strokeWidth={6} opacity={glow} />}
      {dashed ? (
        <circle r={r} fill="none" stroke={rim} strokeWidth={5} strokeDasharray="10 8" />
      ) : (
        <>
          <circle r={r} fill={fill} stroke={rim} strokeWidth={7} />
          <text y={2} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.05} textAnchor="middle" dominantBaseline="central" fill={lc}>
            {letter}
          </text>
        </>
      )}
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
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, display: 'flex', alignItems: 'center', justifyContent: 'center', width: cw, boxSizing: 'border-box', gap: 12, background: st === 'green' ? 'rgba(33,196,93,0.14)' : C.card, border: `5px solid ${bc}`, borderRadius: 20, padding: '10px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...(() => { const s = fadeUp(f, start(i), 10); return { transform: s.transform, opacity: (s.opacity as number) * (st === 'dim' ? 0.4 : 1) }; })() }}>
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

/** Bars for C(n, k), k = 0..n. */
const Bars: React.FC<{ f: number; n: number; x0: number; base: number; pitch: number; w: number; maxH: number; color: (k: number) => string; op?: (k: number) => number; rise?: (k: number) => number; dx?: (k: number) => number; dy?: (k: number) => number; scaleTo?: number }> = ({ f, n, x0, base, pitch, w, maxH, color, op = () => 1, rise = () => 1, dx = () => 0, dy = () => 0, scaleTo }) => {
  void f;
  const top = scaleTo ?? comb(n, Math.floor(n / 2));
  return (
    <g>
      {range(n + 1).map((k) => {
        const h = Math.max(2, (comb(n, k) / top) * maxH * rise(k));
        return <rect key={k} x={x0 + k * pitch + dx(k)} y={base - h + dy(k)} width={w} height={h} rx={5} fill={color(k)} opacity={op(k)} />;
      })}
    </g>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; opacity: number }> = ({ x1, x2, y, opacity }) => (
  <path d={`M ${x1} ${y - 10} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 10}`} stroke={C.muted} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
);

const out = (f: number, at0: number, dur = 12) => fadeTo(f, at0, 0, dur);
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 10, 10));

/** White box with a coloured border; `title` on top, `sub` under it (fades in at `subAt`). */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; start: number; title: string; sub?: React.ReactNode; subAt?: number; op?: number }> = ({ x, y, w = 540, h = 250, color, start, title, sub, subAt = 0, op = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `7px solid ${color}`, borderRadius: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', transform: s.transform, opacity: (s.opacity as number) * op }}>
      <div style={{ fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{title}</div>
      {sub !== undefined && <div style={{ fontSize: 56, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, subAt, 10) }}>{sub}</div>}
    </div>
  );
};

/** Two rows of n unflipped coins with names. */
const Rows: React.FC<{ x: number; y1: number; y2: number; n: number; pitch?: number; r?: number; start?: number; label?: number }> = ({ x, y1, y2, n, pitch = 100, r = 38, start = 0, label = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {range(n).map((i) => <FC key={`a${i}`} f={f} x={x + i * pitch} y={y1} r={r} rim={ALI} from="N" op={ease(f, start + i * 3, 10)} />)}
        {range(n).map((i) => <FC key={`b${i}`} f={f} x={x + i * pitch} y={y2} r={r} rim={BEA} from="N" op={ease(f, start + 6 + i * 3, 10)} />)}
      </Stage>
      <RowLabel x={label} y={y1 - 34} color={ALI} start={start} w={200}>Ali</RowLabel>
      <RowLabel x={label} y={y2 - 34} color={BEA} start={start} w={200}>Bea</RowLabel>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, wf(scene, 0, 'how often'), 14);
  const spin = wf(scene, 0, 'five coins');
  return (
    <>
      <Stage>
        {range(5).map((i) => <FC key={`a${i}`} f={f} x={420 + i * 150} y={300} r={58} rim={ALI} from="N" start={spin + i * 5} dur={60} spin={3} />)}
        {range(5).map((i) => <FC key={`b${i}`} f={f} x={420 + i * 150} y={560} r={58} rim={BEA} from="N" start={wf(scene, 0, 'against') + i * 5} dur={60} spin={3} />)}
      </Stage>
      <RowLabel x={150} y={266} color={ALI} start={0} w={200} size={64}>Ali</RowLabel>
      <RowLabel x={150} y={526} color={BEA} start={0} w={200} size={64}>Bea</RowLabel>
      <Text x={1300} y={200} w={400} size={280} weight={900} color={C.violet} align="center" style={{ opacity: q, transform: `scale(${0.7 + 0.3 * q})`, lineHeight: 1.1 }}>?</Text>
      <Text x={1350} y={560} w={400} size={64} weight={900} align="center" style={fadeUp(f, wf(scene, 0, 'more heads'))}>more heads?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1000} size={52} style={fadeUp(f, 6)}>
        Ali flips <b>5</b> fair coins and Bea flips <b>5</b> fair coins. What is the probability that Ali gets <Mark on={wf(scene, 1, 'more heads')}>more heads</Mark> than Bea?
      </QCard>
      <Rows x={1330} y1={240} y2={420} n={5} start={8} label={1150} />
      <Chips x={120} y={600} vals={CHOICES} start={(i) => 30 + i * 6} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = scene.lines[1].from;
  return (
    <>
      <QCard w={1800} size={50} style={{ padding: '18px 40px' }}>
        Ali flips 5 fair coins and Bea flips 5 fair coins. What is the probability that Ali gets <Mark on={wf(scene, 1, 'more')}>MORE heads</Mark> than Bea?
      </QCard>
      <Rows x={260} y1={410} y2={550} n={5} label={60} />
      <div style={{ opacity: out(f, t1, 10) }}>
        <Text x={760} y={350} w={1100} size={56} weight={900} style={{ ...fadeUp(f, wf(scene, 0, 'every coin')), whiteSpace: 'nowrap' }}>Heads and tails: equally likely</Text>
        <div style={{ position: 'absolute', left: 860, top: 450, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, wf(scene, 0, 'is fair')) }}>
          <svg width={100} height={100} viewBox="-50 -50 100 100"><circle r={42} fill={C.primary} stroke={C.ink} strokeWidth={6} /><text y={3} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central" fill="#fff">H</text></svg>
          <Tex tex={T`\dfrac12`} size={72} />
          <div style={{ width: 80 }} />
          <svg width={100} height={100} viewBox="-50 -50 100 100"><circle r={42} fill="#e6e9f0" stroke={C.ink} strokeWidth={6} /><text y={3} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central" fill={C.ink}>T</text></svg>
          <Tex tex={T`\dfrac12`} size={72} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 880, top: 390, display: 'flex', gap: 46, alignItems: 'center', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, ...fadeUp(f, t1 + 4) }}>
        <span style={{ color: ALI }}>Ali's heads</span>
        <Tex tex=">" size={120} />
        <span style={{ color: BEA }}>Bea's heads</span>
      </div>
      <Chips x={120} y={665} vals={CHOICES} start={() => 0} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const n = variant ? 4 : 5;
  return (
    <>
      <QCard w={1340} size={52} style={fadeUp(f, 6)}>
        Ali flips <b>{n}</b> fair coins and Bea flips <b>{n}</b> fair coins. What is the probability that Ali gets more heads than Bea?
      </QCard>
      {!variant && <Chips x={60} y={400} vals={CHOICES} start={() => 4} pitch={280} cw={255} />}
      <Rows x={350} y1={650} y2={780} n={n} start={8} label={120} />
      <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
    </>
  );
};

const Fair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, wf(scene, 1, 'traded'), 30);
  const same = wf(scene, 2, 'exactly as often');
  const ties = wf(scene, 2, 'take out');
  const half = wf(scene, 2, 'split');
  const y1 = 600;
  const y2 = 740;
  return (
    <>
      <Box x={90} y={150} color={ALI} start={wf(scene, 0, 'three ways')} title="Ali more heads" sub={f >= half ? 'half the rest' : 'same chance'} subAt={f >= half ? half : same} />
      <Box x={690} y={150} color={GOLD} start={wf(scene, 0, 'three ways') + 16} title="Tie" sub="take it out" subAt={ties} op={1 - 0.55 * ease(f, ties + 20, 14)} />
      <Box x={1290} y={150} color={BEA} start={wf(scene, 0, 'three ways') + 8} title="Bea more heads" sub={f >= half ? 'half the rest' : 'same chance'} subAt={f >= half ? half : same} />
      <Stage>
        {range(5).map((i) => <FC key={`a${i}`} f={f} x={460 + i * 100} y={y1} r={38} rim="#8d9ab3" from="N" op={ease(f, 10 + i * 3, 10)} />)}
        {range(5).map((i) => <FC key={`b${i}`} f={f} x={460 + i * 100} y={y2} r={38} rim="#8d9ab3" from="N" op={ease(f, 16 + i * 3, 10)} />)}
      </Stage>
      <div style={{ opacity: ease(f, 10, 10) }}>
        <Text x={250 - Math.sin(sw * Math.PI) * 120} y={lerp(y1, y2, sw) - 36} w={140} size={56} weight={900} color={ALI}>Ali</Text>
        <Text x={250 + Math.sin(sw * Math.PI) * 60} y={lerp(y2, y1, sw) - 36} w={140} size={56} weight={900} color={BEA}>Bea</Text>
      </div>
      <TR x={1100} y={590} tex={T`2^{10}`} size={80} start={wf(scene, 3, 'two to the')} />
      <TR x={1290} y={590} tex={T`= 1024`} size={80} start={wf(scene, 3, 'one thousand')} />
      <Text x={1100} y={720} w={700} size={52} weight={800} color={C.muted} style={{ ...fadeUp(f, wf(scene, 3, 'equally likely')), whiteSpace: 'nowrap' }}>all equally likely</Text>
    </>
  );
};

/** Table: number of heads / ways / ways × ways, each cell shown at its own frame. */
const Ways: React.FC<{ n: number; y: number; head: number; at_: number[]; label: number; prodAt: number[] }> = ({ n, y, head, at_, label, prodAt }) => {
  const f = useCurrentFrame();
  const cell = (k: number, cy: number, v: number, start: number, bg: string, color: string = C.ink) => (
    <div style={{ position: 'absolute', left: 470 + k * 220, top: cy, width: 190, height: 100, borderRadius: 20, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ opacity: ease(f, start, 8), transform: `scale(${0.6 + 0.4 * ease(f, start, 10)})` }}>{v}</span>
    </div>
  );
  return (
    <div style={{ opacity: ease(f, head, 10) }}>
      <Text x={90} y={y + 18} w={360} size={52} weight={900} color={C.muted}>heads</Text>
      <Text x={90} y={y + 138} w={360} size={52} weight={900} color={C.muted}>ways</Text>
      <Text x={90} y={y + 258} w={420} size={52} weight={900} color={DKG} style={{ opacity: ease(f, label, 10), whiteSpace: 'nowrap' }}>ways × ways</Text>
      {range(n + 1).map((k) => (
        <div key={k}>
          {cell(k, y, k, head + k * 3, '#e8eaf1')}
          {cell(k, y + 120, comb(n, k), at_[k], C.card)}
          <div style={{ opacity: ease(f, label, 10) }}>{cell(k, y + 240, comb(n, k) ** 2, prodAt[k], 'rgba(33,196,93,0.14)', DKG)}</div>
        </div>
      ))}
    </div>
  );
};

const Ties: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const at_ = [wf(scene, 1, 'one way'), wf(scene, 1, 'five ways'), wf(scene, 2, 'ten ways'), wf(scene, 3, 'ten again'), wf(scene, 3, 'four heads five ways', 2), wf(scene, 3, 'one way')];
  const prodAt = [wf(scene, 5, 'one'), wf(scene, 5, 'twenty five'), wf(scene, 5, 'one hundred'), wf(scene, 5, 'one hundred', 0, 0, 1), wf(scene, 5, 'twenty five', 0, 0, 1), wf(scene, 5, 'and one', 1)];
  return (
    <>
      <Ways n={5} y={150} head={6} at_={at_} label={wf(scene, 4, 'multiply')} prodAt={prodAt} />
      <div style={{ opacity: win(f, t(2), t(3)) }}>
        <Text x={500} y={600} w={400} size={52} weight={900} color={C.muted} style={{ whiteSpace: 'nowrap' }}>2 heads:</Text>
        <TR x={820} y={560} tex={T`\dfrac{5\cdot 4}{2}`} size={80} start={wf(scene, 2, 'five times four')} />
        <TR x={1020} y={590} tex={T`= 10`} size={80} start={wf(scene, 2, 'ten ways')} />
      </div>
      <Text x={960} y={660} w={1600} size={56} weight={800} align="center" style={{ opacity: win(f, wf(scene, 4, 'multiply'), t(6)), whiteSpace: 'nowrap' }}>same number of heads: Ali's ways × Bea's ways</Text>
      <TR x={960} y={600} center tex={T`1+25+100+100+25+1`} size={72} start={wf(scene, 6, 'add')} />
      <TR x={960} y={720} center tex={T`= 252 \text{ ties}`} size={84} start={wf(scene, 6, 'two hundred')} color={DKG} />
    </>
  );
};

const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = wf(scene, 3, 'choice d');
  const rev = wf(scene, 3, 'one hundred');
  return (
    <>
      <TR x={200} y={140} tex={T`1024 - 252`} size={80} start={wf(scene, 0, 'one thousand')} />
      <TR x={700} y={140} tex={T`= 772`} size={80} start={wf(scene, 0, 'seven hundred')} />
      <TR x={200} y={255} tex={T`772 \div 2`} size={80} start={wf(scene, 1, 'half')} />
      <TR x={700} y={255} tex={T`= 386`} size={80} start={wf(scene, 1, 'three hundred')} />
      <TR x={200} y={410} tex={T`\dfrac{386}{1024}`} size={80} start={wf(scene, 1, 'out of')} />
      <TR x={520} y={445} tex={T`\xrightarrow{\ \div 2\ }`} size={80} start={wf(scene, 2, 'divide')} />
      <TR x={800} y={410} tex={T`\dfrac{193}{512}`} size={80} start={rev} color={DKG} />
      <Chips x={120} y={650} vals={CHOICES} start={() => 4} state={(i) => (f >= end ? (i === 3 ? 'green' : 'dim') : 'none')} />
      <Answer x={1500} y={300} value="D" start={end} chime={CHIME} />
    </>
  );
};

const FA: Face[] = ['H', 'H', 'T', 'H', 'H']; // Ali: 4 heads
const FB: Face[] = ['H', 'H', 'H', 'T', 'T']; // Bea: 3 heads, 2 tails

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = wf(scene, 5, 'so ali');
  const merge = ease(f, m, 36);
  const flipAt = wf(scene, 3, 'flip all');
  const ay = 290;
  const by = 540;
  const flipStart = (i: number) => flipAt + 6 + i * 10;
  return (
    <>
      <Stage>
        {FA.map((fc, i) => <FC key={`a${i}`} f={f} x={lerp(150 + i * 100, 510 + i * 100, merge)} y={lerp(ay, 420, merge)} r={38} rim={ALI} from={fc} />)}
        {FB.map((fc, j) => {
          const ring = fc === 'T' ? ease(f, wf(scene, 0, 'two tails'), 10) * (1 - ease(f, m, 8)) : 0;
          return <FC key={`b${j}`} f={f} x={lerp(150 + j * 100, 1010 + j * 100, merge)} y={lerp(by, 420, merge)} r={38} rim={BEA} from={fc} to={opp(fc)} start={flipStart(j)} dur={24} glow={ring} />;
        })}
        <Bracket x1={470} x2={1450} y={500} opacity={merge} />
      </Stage>
      <div style={{ opacity: out(f, m, 10) }}>
        <RowLabel x={112} y={ay - 125} color={ALI} start={6}>Ali (A heads)</RowLabel>
        <RowLabel x={112} y={by - 125} color={BEA} start={6}>Bea<span style={{ opacity: out(f, flipAt, 10) }}> (B heads)</span></RowLabel>
        <Text x={112} y={by + 58} w={600} size={52} weight={900} color={BEA} style={{ opacity: ease(f, wf(scene, 0, 'two tails'), 10) * (1 - ease(f, flipStart(4) + 10, 10)), whiteSpace: 'nowrap' }}>tails T = 2</Text>
        <Text x={112} y={by + 58} w={600} size={52} weight={900} color={DKG} style={{ opacity: ease(f, flipStart(4) + 20, 10), whiteSpace: 'nowrap' }}>tails became heads</Text>
        <TR x={1000} y={150} tex={T`B = 5 - T`} size={68} start={wf(scene, 0, 'five minus')} />
        <TR x={1000} y={250} tex={T`3 = 5 - 2`} size={64} start={wf(scene, 0, 'three heads')} color={C.muted} />
        <TR x={1000} y={360} tex={T`A > 5 - T`} size={68} start={wf(scene, 1, 'beat')} />
        <TR x={1000} y={470} tex={T`A + T > 5`} size={68} start={wf(scene, 2, 'is more')} />
        <TR x={1000} y={580} tex={T`A + T \ge 6`} size={68} start={wf(scene, 2, 'at least')} color={DKG} />
        <Pill x={1000} y={710} color={C.green} style={{ ...fadeUp(f, wf(scene, 4, 'still fair')), fontSize: 50, whiteSpace: 'nowrap' }}>still fair coins ✓</Pill>
      </div>
      <Text x={960} y={525} w={600} size={52} weight={800} color={C.muted} align="center" style={{ opacity: merge }}>10 coins</Text>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 900, ...fadeUp(f, wf(scene, 5, 'exactly when')) }}>
        <span>Ali wins</span>
        <Tex tex={T`\iff`} size={64} />
        <span style={{ color: DKG, opacity: ease(f, wf(scene, 5, 'at least'), 8) }}>at least 6 heads of 10</span>
      </div>
    </>
  );
};

const PX0 = 100;
const PITCH = 86;
const PW = 70;
const BASE = 700;
const bx = (k: number) => PX0 + k * PITCH;

const Piles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const risen = (k: number) => ease(f, 6 + k * 3, 18);
  const tie = wf(scene, 0, 'a tie');
  const mirAt = wf(scene, 2, 'mirror');
  const mir = ease(f, mirAt, 22) * (1 - ease(f, mirAt + 50, 22));
  const hl = ease(f, wf(scene, 4, 'one count'), 12);
  return (
    <>
      <Stage>
        <Bars f={f} n={10} x0={PX0} base={BASE} pitch={PITCH} w={PW} maxH={320} color={(k) => (k === 5 ? (f >= tie ? GOLD : PILE) : PILE)} rise={risen} />
        <Bars f={f} n={10} x0={PX0} base={BASE} pitch={PITCH} w={PW} maxH={320} color={() => C.violet} op={(k) => (k < 5 && mir > 0 ? 0.55 : 0)} dx={(k) => (10 - 2 * k) * PITCH * mir} dy={() => -Math.sin(mir * Math.PI) * 60} />
        <Bracket x1={bx(0)} x2={bx(4) + PW} y={BASE + 22} opacity={ease(f, wf(scene, 2, 'at most'), 10)} />
        <Bracket x1={bx(6)} x2={bx(10) + PW} y={BASE + 22} opacity={ease(f, wf(scene, 2, 'at least'), 10)} />
        {hl > 0 && <rect x={bx(5) - 12} y={355} width={PW + 24} height={BASE + 10 - 355} rx={18} fill="none" stroke={C.ink} strokeWidth={7} opacity={hl} />}
      </Stage>
      <Text x={bx(2) + PW / 2} y={BASE + 36} w={320} size={52} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(scene, 2, 'at most'))}>at most 4</Text>
      <Text x={bx(5) + PW / 2} y={BASE + 36} w={160} size={52} weight={900} color="#b36b00" align="center" style={fadeUp(f, tie)}>tie</Text>
      <Text x={bx(8) + PW / 2} y={BASE + 36} w={320} size={52} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(scene, 2, 'at least'))}>at least 6</Text>
      <div style={{ opacity: win(f, t(2), t(3)) }}>
        <Pill x={bx(0)} y={190} color={C.violet} style={{ ...fadeUp(f, mirAt), fontSize: 50, whiteSpace: 'nowrap' }}>mirror images</Pill>
      </div>
      <div style={{ opacity: win(f, t(3), t(4)) }}>
        <Pill x={bx(0)} y={190} color={C.green} style={{ ...fadeUp(f, wf(scene, 3, 'same answer')), fontSize: 50, whiteSpace: 'nowrap' }}>Same answer! ✓</Pill>
      </div>
      <Pill x={bx(0)} y={190} color={C.primary} style={{ ...fadeUp(f, wf(scene, 4, 'one count')), fontSize: 50, whiteSpace: 'nowrap' }}>one count: all the ties</Pill>
      <TR x={1130} y={135} tex={T`\dbinom{10}{5}`} size={64} start={wf(scene, 0, 'ten choose')} />
      <TR x={1130} y={360} tex={T`\dfrac{10\cdot9\cdot8\cdot7\cdot6}{5\cdot4\cdot3\cdot2\cdot1}`} size={60} start={wf(scene, 1, 'multiply')} />
      <TR x={1615} y={395} tex={T`= 252`} size={64} start={wf(scene, 1, 'two hundred')} color="#b36b00" />
      <TR x={1130} y={545} tex={T`(1024 - 252) \div 2`} size={60} start={wf(scene, 3, "that's")} />
      <TR x={1680} y={545} tex={T`= 386`} size={60} start={wf(scene, 3, 'three hundred')} />
      <TR x={1130} y={665} tex={T`\dfrac{386}{1024} = \dfrac{193}{512}`} size={64} start={wf(scene, 3, 'out of')} color={DKG} />
      <Chime start={wf(scene, 3, 'same answer')} volume={0.15} />
    </>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; children: React.ReactNode }> = ({ x, y, w, start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 22, padding: '14px 0', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
      {children}
      <div style={{ position: 'absolute', left: 30, top: '50%', height: 9, borderRadius: 5, background: C.red, width: (w - 60) * p }} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number) => scene.lines[i].from;
  const hot = [t(2), t(1), t(3), -1, t(0)];
  const off = [t(3), t(2), Infinity, -1, t(1)];
  const state = (i: number): ChipState => (i === 3 ? 'green' : f >= hot[i] && f < off[i] ? 'red' : 'none');
  return (
    <>
      <Chips x={120} y={140} vals={CHOICES} start={(i) => 4 + i * 4} state={state} />
      {/* E */}
      <div style={{ position: 'absolute', inset: 0, opacity: win(f, t(0), t(1)) }}>
        <Box x={180} y={380} w={440} h={220} color={ALI} start={wf(scene, 0, 'one half')} title="Ali more" sub="1 / 2 ?" subAt={wf(scene, 0, 'one half')} />
        <Box x={740} y={380} w={440} h={220} color={GOLD} start={wf(scene, 0, 'one half')} title="Tie" sub="can happen!" subAt={wf(scene, 0, 'forgot')} />
        <Box x={1300} y={380} w={440} h={220} color={BEA} start={wf(scene, 0, 'one half')} title="Bea more" sub="1 / 2 ?" subAt={wf(scene, 0, 'one half')} />
        <Strike x={560} y={680} w={800} start={wf(scene, 0, 'forgot')}>no ties at all</Strike>
      </div>
      {/* B */}
      <div style={{ position: 'absolute', inset: 0, opacity: win(f, t(1), t(2)) }}>
        <TR x={960} y={380} center tex={T`\dfrac{252}{1024} = \dfrac{63}{256}`} size={100} start={wf(scene, 1, 'sixty three')} />
        <Text x={960} y={670} w={1000} size={60} weight={900} color="#b36b00" align="center" style={fadeUp(f, wf(scene, 1, 'chance of a tie'))}>that's the chance of a TIE</Text>
      </div>
      {/* A */}
      <div style={{ position: 'absolute', inset: 0, opacity: win(f, t(2), t(3)) }}>
        <TR x={960} y={330} center tex={T`772 \div 2 = 386`} size={80} start={wf(scene, 2, 'one hundred')} />
        <TR x={960} y={450} center tex={T`386 \div 2 = 193`} size={80} start={wf(scene, 2, 'halved')} />
        <Strike x={610} y={610} w={700} start={wf(scene, 2, 'halved')}>halved twice</Strike>
        <TR x={1580} y={360} center tex={T`\dfrac{193}{1024}`} size={64} start={wf(scene, 2, 'on top')} color={C.red} />
      </div>
      {/* C */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, t(3), 10) }}>
        <div style={{ opacity: out(f, t(4), 10) }}>
          <TR x={960} y={390} center tex={T`\left(1 - \dfrac14\right) \div 2 = \dfrac38`} size={90} start={wf(scene, 3, 'rounded')} />
          <Strike x={610} y={710} w={700} start={wf(scene, 3, 'rounded', 0, 24)}>tie = one quarter</Strike>
        </div>
        <TR x={620} y={420} center tex={T`\dfrac14 = \dfrac{256}{1024}`} size={88} start={wf(scene, 4, 'two hundred fifty six')} color={C.red} />
        <TR x={1360} y={420} center tex={T`\text{ties} = \dfrac{252}{1024}`} size={88} start={wf(scene, 4, 'two hundred fifty two')} color={DKG} />
        <Text x={960} y={680} w={1000} size={72} weight={900} align="center" style={fadeUp(f, wf(scene, 4, 'two hundred fifty two', 0, 14))}>256 is not 252</Text>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1700} size={56} style={fadeUp(f, 6)}>
        Ali flips <b>4</b> fair coins, and Bea flips <b>4</b> fair coins. What is the probability that Ali gets <Mark on={wf(scene, 1, 'more heads')}>more heads</Mark> than Bea?
      </QCard>
      <Rows x={760} y1={520} y2={690} n={4} pitch={130} r={52} start={wf(scene, 0, 'ali flips')} label={500} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const at_ = [wf(scene, 0, 'in one', 1), wf(scene, 0, 'one four', 1), wf(scene, 0, 'four six', 1), wf(scene, 0, 'six four', 1), wf(scene, 0, 'and one', 1)];
  const prodAt = [wf(scene, 1, 'itself one', 1), wf(scene, 1, 'sixteen'), wf(scene, 1, 'thirty six'), wf(scene, 1, 'sixteen', 0, 0, 1), wf(scene, 1, 'and one', 1)];
  const rev = wf(scene, 4, 'ninety three');
  const ans = ease(f, rev, 14);
  return (
    <>
      <div style={{ opacity: out(f, rev, 10) }}>
        <Ways n={4} y={140} head={wf(scene, 0, 'four coins')} at_={at_} label={wf(scene, 1, 'multiply')} prodAt={prodAt} />
        <Text x={1580} y={398} w={300} size={56} weight={900} color={DKG} style={{ ...fadeUp(f, wf(scene, 1, 'seventy')), whiteSpace: 'nowrap' }}>= 70</Text>
        <Text x={1580} y={460} w={300} size={52} weight={900} color={DKG} style={{ ...fadeUp(f, wf(scene, 1, 'seventy')), whiteSpace: 'nowrap' }}>ties</Text>
        <TR x={470} y={560} tex={T`2^8`} size={72} start={wf(scene, 2, 'two to the')} />
        <TR x={580} y={560} tex={T`= 256`} size={72} start={wf(scene, 2, 'two hundred')} />
        <TR x={470} y={700} tex={T`256 - 70`} size={72} start={wf(scene, 3, 'take away')} />
        <TR x={830} y={700} tex={T`= 186`} size={72} start={wf(scene, 3, 'one hundred')} />
        <Text x={1150} y={705} w={600} size={56} weight={900} color={DKG} style={{ ...fadeUp(f, wf(scene, 3, 'half')), whiteSpace: 'nowrap' }}>Ali gets half: ÷ 2</Text>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', opacity: ans, transform: `scale(${0.85 + 0.15 * ans})` }}>
        <Tex tex={T`\dfrac{93}{256}`} size={180} color={DKG} />
      </div>
      <TR x={960} y={730} center tex={T`186 \div 2 = 93`} size={72} start={rev + 8} />
      <Chime start={lineEnd(scene, 4) - 20} />
      <Confetti x={960} y={430} start={lineEnd(scene, 4)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = scene.lines[2].from;
  const eq = wf(scene, 0, 'equally often');
  const lift = ease(f, wf(scene, 1, 'take out'), 20);
  const half = wf(scene, 1, 'in half');
  return (
    <>
      <div style={{ opacity: out(f, t2, 12) }}>
        <Text x={960} y={150} w={1800} size={76} weight={900} color={C.primary} align="center" style={fadeUp(f, 6)}>The big idea</Text>
        <Box x={180} y={380} w={500} color={ALI} start={wf(scene, 0, 'two players')} title="Ali wins" sub={f >= half ? '½ of the rest' : 'equally often'} subAt={f >= half ? half : eq} />
        <Box x={1240} y={380} w={500} color={BEA} start={wf(scene, 0, 'two players') + 6} title="Bea wins" sub={f >= half ? '½ of the rest' : 'equally often'} subAt={f >= half ? half : eq} />
        <div style={{ transform: `translateY(${lift * 90}px)` }}>
          <Box x={760} y={400} w={400} h={210} color={GOLD} start={10} title="Ties" sub="take out" subAt={wf(scene, 1, 'take out')} op={1 - 0.6 * lift} />
        </div>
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
  fair: Fair,
  ties: Ties,
  answer: AnswerScene,
  flip: Flip,
  piles: Piles,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumb: 5 green coins against 5 violet coins, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['More heads', <span style={{ color: C.red }}>wins</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={120} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={ALI}>Ali: 5 coins</text>
      {range(5).map((i) => <FC key={`a${i}`} f={0} x={340 + (i - 2) * 128} y={225} r={55} rim={ALI} from="N" />)}
      <text x={340} y={390} fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" fill={BEA}>Bea: 5 coins</text>
      {range(5).map((i) => <FC key={`b${i}`} f={0} x={340 + (i - 2) * 128} y={495} r={55} rim={BEA} from="N" />)}
    </svg>
  </ThumbFrame>
);
