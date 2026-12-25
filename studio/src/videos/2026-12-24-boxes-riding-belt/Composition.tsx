import { useCurrentFrame } from 'remotion';
import { ease, fadeTo } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, RED, SLUG, TICK, Tick, TexRow, Txt, VIO, cue, cues, spread } from './kit';

export { SLUG };

const L = at;
const X0 = 160, BW = 1600, BY = 520, BS = 70; // belt left, width, top; box size
const CHOICES: [string, string][] = [['A', '5'], ['B', '6'], ['C', '12'], ['D', '13'], ['E', '17']];

/** Belt of `len` metres drawn 1600 px wide; m(x) = pixel of metre x. */
const px = (len: number) => (m: number) => X0 + (BW * m) / len;

const BeltBar: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <FB x={X0 - 10} y={BY} start={start} end={end}>
    <div style={{ width: BW + 20, height: 26, borderRadius: 13, background: '#475569' }} />
  </FB>
);

/** A box centred on x; `go`/`to` slide it from x to `to` between frames `go` and `go + dur`. */
const Box: React.FC<{ x: number; start: number; end?: number; color?: string; size?: number; ghost?: boolean; to?: number; go?: number; dur?: number; ring?: string }> = ({ x, start, end, color = GRN, size = BS, ghost, to, go = 0, dur = 60, ring }) => {
  const f = useCurrentFrame();
  const xx = to === undefined ? x : x + (to - x) * ease(f, go, dur);
  return (
    <FB x={xx - size / 2} y={BY - size} start={start} end={end}>
      <div style={{ width: size, height: size, borderRadius: 12, boxSizing: 'border-box', background: ghost ? 'rgba(239,67,67,0.08)' : color, border: ghost ? `5px dashed ${RED}` : ring ? `7px solid ${ring}` : 'none' }} />
    </FB>
  );
};

const Cloud: React.FC<{ from: number; to: number; start: number; end?: number }> = ({ from, to, start, end }) => (
  <FB x={from} y={BY - 150} start={start} end={end}>
    <div style={{ width: to - from, height: 220, borderRadius: 110, background: '#e5e9f0', boxShadow: '0 6px 24px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: MUTED }}>?</div>
  </FB>
);

const Tag: React.FC<{ x: number; start: number; end?: number; color?: string; solid?: boolean; children: React.ReactNode }> = ({ x, start, end, color = C.ink, solid, children }) => (
  <Chip x={x - 70} y={BY - 170} start={start} end={end} color={color} solid={solid} size={48} pad="2px 22px">{children}</Chip>
);

const Choices: React.FC<{ y: number; start: number | number[]; ring?: boolean }> = ({ y, start }) => (
  <>
    {CHOICES.map(([l, v], i) => (
      <Chip key={l} x={260 + i * 280} y={y} start={Array.isArray(start) ? start[i] : start} color={C.ink} size={48}>{l} · {v}</Chip>
    ))}
  </>
);

const Facts: React.FC<{ start: number | number[]; len?: string; v?: string; gap?: string; y?: number }> = ({ start, len = '50 m', v = '4 m/s', gap = 'every 3 s', y = 600 }) => {
  const s = (i: number) => (Array.isArray(start) ? start[i] : start);
  return (
    <>
      <Chip x={700} y={y} start={s(0)} color={C.blue} size={56}>{len} long</Chip>
      <Chip x={1000} y={y - 310} start={s(1)} color={C.blue} size={56}>{v}</Chip>
      <Chip x={X0 + 60} y={y - 270} start={s(2)} color={VIO} size={56}>{gap}</Chip>
    </>
  );
};

const P50 = px(50);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Cloud from={330} to={1560} start={-30} />
    <Box x={X0} start={L(scene, 0, 0.05)} color={VIO} />
    <Box x={1690} start={-30} to={1860} go={L(scene, 0, 0.45)} dur={60} end={L(scene, 0, 0.8)} />
  </>
);

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Cloud from={330} to={1560} start={-30} />
    <Box x={X0} start={-30} color={VIO} />
    <Txt x={X0} y={150} w={1250} wrap start={L(scene, 4, 0)} size={46} color={C.ink}>Right after a new box is put on, how many boxes are on the belt, counting the new one?</Txt>
    <Chip x={900} y={610} start={L(scene, 1, 0.5)} color={C.blue} size={56}>50 m</Chip>
    <Chip x={1000} y={290} start={L(scene, 1, 0.7)} color={C.blue} size={56}>4 m/s →</Chip>
    <Chip x={X0 + 60} y={330} start={L(scene, 2, 0.2)} color={VIO} size={56}>every 3 s</Chip>
    <Chip x={1420} y={610} start={L(scene, 3, 0.3)} color={RED} size={56}>end: leaves</Chip>
    <Box x={X0} start={L(scene, 4, 0.35)} color={VIO} ring={C.ink} />
    <Txt x={X0} y={700} start={L(scene, 4, 0.5)} size={52} color={VIO}>count the new one too</Txt>
    <Choices y={780} start={cues(scene, 5, ['five', 'six', 'twelve', 'thirteen', 'seventeen'], 2)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Cloud from={330} to={1560} start={-30} />
    <Box x={1690} start={L(scene, 0, 0.1)} to={1860} go={L(scene, 0, 0.35)} dur={50} end={L(scene, 0, 0.75)} />
    <Txt x={1690} y={640} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} size={52} color={MUTED}>gone</Txt>
    <Box x={X0} start={L(scene, 1, 0.3)} color={VIO} />
    <Chip x={X0 + 60} y={330} start={L(scene, 1, 0.5)} color={C.blue} size={56}>freeze!</Chip>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Cloud from={330} to={1560} start={-30} />
    <Box x={X0} start={-30} color={VIO} />
    <Txt x={X0} y={150} w={1250} wrap start={-30} size={46} color={C.ink}>Right after a new box is put on, how many boxes are on the belt, counting the new one?</Txt>
    <Facts start={-30} />
    <Choices y={725} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '1690px 105px' }}><Countdown scene={scene} seconds={5} x={1690} y={365} tick={TICK} /></div>
  </>
);

// ================================================================ sol1
const Ride: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Box x={X0} start={-30} color={VIO} to={P50(50)} go={L(scene, 1, 0.05)} dur={170} end={L(scene, 2, 0.2)} />
    <Box x={X0} start={L(scene, 3, 0)} color={VIO} />
    <Chip x={X0 + 40} y={380} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} color={VIO} size={56}>4 m each second</Chip>
    <TexRow x={560} y={640} tex="50 \div 4 = 12.5 \text{ s}" size={72} start={L(scene, 1, 0.45)} />
    <Txt x={1690} y={400} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} size={52} color={MUTED}>gone</Txt>
    <Chip x={X0 + 50} y={340} start={L(scene, 3, 0.55)} color={C.blue} size={56}>How long ago?</Chip>
  </>
);

const AGES = [0, 3, 6, 9, 12];
const Count: SceneComponent = ({ scene }) => {
  const t1 = cues(scene, 1, ['says three', 'six', 'nine', 'twelve'], 2);
  const t5 = cues(scene, 5, ['zero', 'three', 'six', 'nine', 'twelve'], 2);
  const st = [L(scene, 0, 0.3), ...t1];
  return (
    <>
      <BeltBar start={-30} />
      {AGES.map((a, i) => <Box key={a} x={P50(4 * a)} start={st[i]} color={i === 0 ? VIO : GRN} />)}
      {AGES.map((a, i) => <Tag key={a} x={P50(4 * a)} start={st[i] + 4} color={i >= 1 && i === 4 ? C.ink : C.ink}>{a} s</Tag>)}
      {/* L5: tags light up one by one, no counter */}
      {AGES.map((a, i) => <Tag key={`g${a}`} x={P50(4 * a)} start={t5[i]} color={C.green} solid>{a} s</Tag>)}
      {AGES.slice(1).map((a, i) => <Txt key={a} x={P50(4 * a) - 60} y={BY + 40} start={st[i + 1] + 8} size={44} color={MUTED}>{4 * a} m</Txt>)}
      <TexRow x={560} y={640} tex="12 < 12.5" size={72} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
      <Txt x={560} y={740} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} size={52} color={GRN}>still riding, just barely</Txt>
      <Box x={1836} start={L(scene, 3, 0.15)} end={L(scene, 4, 0)} ghost size={56} />
      <Chip x={1720} y={BY - 270} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} color={RED} size={48} pad="2px 20px">15 s</Chip>
      <Cross x={1804} y={BY - 140} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} />
      <Txt x={560} y={640} start={L(scene, 3, 0.5)} end={L(scene, 4, 0)} size={52} color={RED}>15 s is too long: it has left</Txt>
      <Txt x={560} y={640} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} size={52} color={RED}>18 s, 21 s, 24 s ... all older: gone</Txt>
      <Chip x={560} y={680} start={L(scene, 6, 0.1)} color={C.green} solid size={110}>5 boxes</Chip>
      <Chip x={1100} y={700} start={L(scene, 6, 0.4)} color={C.green} size={64}>A · 5</Chip>
      <Tick x={1380} y={710} start={L(scene, 6, 0.55)} />
      <Chime at={L(scene, 6, 0.7)} />
    </>
  );
};

// ================================================================ sol2
const Scale: React.FC<{ len: number; step: number; start: number }> = ({ len, step, start }) => {
  const f = px(len);
  const ms = Array.from({ length: Math.floor(len / step) + 1 }, (_, k) => k * step);
  return (
    <>
      {ms.map((m) => <Txt key={m} x={f(m)} y={BY + 40} start={start} size={48} color={MUTED} w={48} align="center">{m}</Txt>)}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const s2 = cues(scene, 2, ['twelve', 'twenty-four', 'thirty-six', 'forty-eight'], 2);
  return (
    <>
      <BeltBar start={-30} />
      <Scale len={50} step={10} start={-30} />
      <FB x={P50(0)} y={BY - 130} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)}>
        <div style={{ width: P50(12) - P50(0), height: 36, borderRadius: 8, border: `6px solid ${RED}`, borderBottom: 'none' }} />
      </FB>
      <TexRow x={X0 + 60} y={640} tex="3 \times 4 = 12 \text{ m}" size={72} start={L(scene, 0, 0.55)} end={L(scene, 2, 0)} />
      <Box x={P50(0)} start={L(scene, 1, 0.5)} color={VIO} />
      {[12, 24, 36, 48].map((m, i) => <Box key={m} x={P50(m)} start={s2[i]} />)}
      {[12, 24, 36, 48].map((m, i) => <Txt key={m} x={P50(m)} y={BY - 170} start={s2[i] + 4} size={48} color={GRN} w={80} align="center">{m}</Txt>)}
      <Box x={1836} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} ghost size={56} />
      <Chip x={1720} y={BY - 270} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} color={RED} size={48} pad="2px 20px">60</Chip>
      <Cross x={1804} y={BY - 140} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} />
      <Txt x={X0 + 60} y={660} start={L(scene, 3, 0.5)} end={L(scene, 4, 0)} size={52} color={RED}>60 is past the end at 50</Txt>
      <Chip x={X0 + 60} y={680} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} color={C.green} solid size={72}>5 spots</Chip>
      <FB x={P50(48)} y={BY + 130} start={L(scene, 4, 0.6)} end={L(scene, 5, 0)}>
        <div style={{ width: P50(50) - P50(48), height: 20, borderRadius: 6, border: `6px solid ${VIO}`, borderTop: 'none' }} />
      </FB>
      <Txt x={P50(48) - 90} y={BY + 170} start={L(scene, 4, 0.65)} end={L(scene, 5, 0)} size={48} color={VIO}>2 m left</Txt>
      <Card x={260} y={700} w={1100} start={L(scene, 5, 0.4)} size={52} color={C.blue}>draw the belt, mark the spots</Card>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => L(scene, i, 0);
  return (
    <>
      {/* B */}
      <Card x={260} y={150} w={1300} start={L(scene, 0, 0.2)} end={e(2)} size={56} color={RED}>B · 6: also counted the 15 s box</Card>
      <TexRow x={260} y={380} tex="15 \text{ s} \times 4 = 60 \text{ m}" size={72} start={L(scene, 1, 0.3)} end={e(2)} />
      <TexRow x={260} y={500} tex="60 \text{ m} > 50 \text{ m}" size={72} start={L(scene, 1, 0.6)} end={e(2)} color={RED} />
      {/* D, C */}
      <Card x={260} y={150} w={1300} start={L(scene, 2, 0.2)} end={e(5)} size={56} color={RED}>D · 13: 12.5 s rounded up</Card>
      <Card x={260} y={310} w={1300} start={L(scene, 3, 0.2)} end={e(5)} size={56} color={RED}>C · 12: 12.5 s rounded down</Card>
      <Txt x={260} y={500} start={L(scene, 4, 0.1)} end={e(5)} size={56} color={RED}>seconds, not boxes</Txt>
      <Txt x={260} y={600} start={L(scene, 4, 0.45)} end={e(5)} size={52}>a new box comes every 3 s</Txt>
      {/* E */}
      <Card x={260} y={150} w={1300} start={L(scene, 5, 0.2)} size={56} color={RED}>E · 17: 50 ÷ 3, rounded up</Card>
      <TexRow x={260} y={400} tex="3 \text{ s}" size={80} start={L(scene, 6, 0.2)} />
      <Txt x={560} y={415} start={L(scene, 6, 0.3)} size={56} color={RED}>not 3 m</Txt>
      <Txt x={260} y={540} start={L(scene, 6, 0.55)} size={52}>boxes are 12 m apart</Txt>
    </>
  );
};

// ================================================================ variant
const P75 = px(75);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Cloud from={330} to={1560} start={-30} />
    <Box x={X0} start={-30} color={VIO} />
    <Chip x={700} y={610} start={L(scene, 0, 0.5)} color={C.blue} size={56}>75 m long</Chip>
    <Chip x={1100} y={610} start={L(scene, 0, 0.75)} color={C.blue} size={56}>2 m/s</Chip>
    <Chip x={X0 + 60} y={330} start={L(scene, 1, 0.2)} color={VIO} size={56}>every 5 s</Chip>
    <Txt x={X0} y={740} start={L(scene, 2, 0.4)} size={52} color={VIO}>count the new one too</Txt>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <BeltBar start={-30} />
    <Cloud from={330} to={1560} start={-30} />
    <Box x={X0} start={-30} color={VIO} />
    <Txt x={X0} y={150} w={1250} wrap start={-30} size={46} color={C.ink}>Right after a new box is put on, how many boxes are on the belt, counting the new one?</Txt>
    <Facts start={-30} len="75 m" v="2 m/s" gap="every 5 s" />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.65)', transformOrigin: '1690px 105px' }}><Countdown scene={scene} seconds={5} x={1690} y={365} tick={TICK} /></div>
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const sp = spread(scene, 1, 8, 0.08, 0.5);
  const ms = [0, 10, 20, 30, 40, 50, 60, 70];
  return (
    <>
      <BeltBar start={-30} />
      <Scale len={75} step={10} start={-30} />
      <FB x={P75(0)} y={BY - 130} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)}>
        <div style={{ width: P75(10) - P75(0), height: 36, borderRadius: 8, border: `6px solid ${RED}`, borderBottom: 'none' }} />
      </FB>
      <TexRow x={X0 + 60} y={640} tex="5 \times 2 = 10 \text{ m}" size={72} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} />
      {ms.map((m, i) => <Box key={m} x={P75(m)} start={sp[i]} color={m === 0 ? VIO : GRN} size={56} />)}
      <Box x={1845} start={L(scene, 1, 0.8)} ghost size={56} end={L(scene, 3, 0)} />
      <Txt x={X0 + 60} y={660} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} size={52} color={RED}>80 is past the end at 75</Txt>
      <TexRow x={X0 + 60} y={660} tex="1 + 7" size={80} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} />
      <Chip x={X0 + 60} y={660} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} color={C.green} solid size={110}>8 boxes</Chip>
      <Tick x={820} y={690} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} />
      <Chime at={L(scene, 3, 0.55)} />
      <TexRow x={X0 + 60} y={640} tex="75 \div 2 = 37.5 \text{ s}" size={60} start={L(scene, 4, 0.2)} />
      <Chip x={1000} y={650} start={L(scene, 4, 0.7)} color={C.blue} size={52}>oldest: 35 s</Chip>
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={260} y={120} w={1300} start={L(scene, 0, 0.1)} size={56} color={C.blue}>how long does one box stay?</Card>
    <Card x={260} y={290} w={1300} start={cue(scene, 0, 'count the arrivals', 2)} size={56} color={GRN}>how many arrive in that time?</Card>
    <BeltBar start={L(scene, 1, 0)} end={L(scene, 2, 0)} />
    <Box x={X0} start={L(scene, 1, 0)} end={L(scene, 2, 0)} color={VIO} ring={C.ink} />
    <Txt x={X0 - 10} y={BY + 40} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} size={52} color={VIO}>the new one, at 0</Txt>
    <SignOff start={L(scene, 2, 0.1)} text="Happy counting!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ride': Ride,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the new box at the start, a cloud with "?" over the rest, "50 m" and "every 3 s". Hook "Fill the belt?" */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Fill the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>belt?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <div style={{ position: 'absolute', left: 0, top: 330, width: 640, height: 22, borderRadius: 11, background: '#475569' }} />
      <div style={{ position: 'absolute', left: 150, top: 180, width: 480, height: 240, borderRadius: 120, background: '#e5e9f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: '#8a91a0' }}>?</div>
      <div style={{ position: 'absolute', left: 20, top: 240, width: 100, height: 100, borderRadius: 16, background: VIO }} />
      <div style={{ position: 'absolute', left: 0, top: 440, background: C.blue, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 60, fontWeight: 900 }}>50 m</div>
      <div style={{ position: 'absolute', left: 250, top: 440, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 60, fontWeight: 900 }}>every 3 s</div>
    </div>
  </ThumbFrame>
);
