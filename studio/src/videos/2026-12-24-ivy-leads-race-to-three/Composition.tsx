import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ivy-leads-race-to-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const IVY = C.violet;
const JON = '#e8730c';
const RED = C.red;
const OK = C.green;
const INK = C.ink;

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frames of spoken words in line i, in order (words in between are skipped). `after` = start behind this phrase. Throws if missing. */
const sq = (s: Scene, i: number, words: string, after?: string): number[] => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let cur = 0;
  if (after) {
    const a = after.split(' ');
    const k = ws.findIndex((_, j) => a.every((t, m) => ws[j + m]?.[0] === t));
    if (k < 0) throw new Error(`after "${after}" not in ${s.id}:${i}`);
    cur = k + a.length;
  }
  return words.split(' ').map((w) => {
    const k = ws.findIndex(([x], j) => j >= cur && x === w);
    if (k < 0) throw new Error(`"${w}" not in ${s.id}:${i}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const wd = (s: Scene, i: number, word: string, after?: string) => sq(s, i, word, after)[0];

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};
const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, size = 54, color = INK, center, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `translateX(${center ? '-50%' : '0'})` }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start?: number; color: string; soft?: boolean; center?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start = -99, color, soft, center, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) scale(${start < 0 ? 1 : pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', lineHeight: 1.3, fontSize: size, fontWeight: 900 }}>{children}</div>
  );
};
/** KaTeX pieces on one baseline, each at its own frame (space is reserved, so nothing shifts). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; gap?: number }> = ({ x, y, parts, size = 60, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s, c], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={c ?? INK} /></span>)}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- coins ----------
/** H = gold with Ivy's violet rim, T = silver with Jon's orange rim. Letters are 0.58 × size, so 84 is the smallest coin. */
const Coin: React.FC<{ ch: string; x: number; y: number; size?: number; start?: number; squash?: number }> = ({ ch, x, y, size = 84, start = -99, squash = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = ch === 'H';
  const p = start < 0 ? 1 : pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: h ? '#ffd257' : '#dde2e8', border: `${Math.round(size * 0.075)}px solid ${h ? IVY : JON}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, lineHeight: 1, fontWeight: 900, color: h ? '#5b3f00' : '#3d4653', transform: `scale(${p}) scaleX(${squash})` }}>{ch}</div>
  );
};
const Spin: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => {
  const c = Math.cos(((useCurrentFrame() + 4) * Math.PI) / 26);
  return <Coin ch={c >= 0 ? 'H' : 'T'} x={x} y={y} size={size} squash={Math.max(0.05, Math.abs(c))} />;
};
const Slot: React.FC<{ x: number; y: number; size?: number; color?: string }> = ({ x, y, size = 84, color = '#aab1c0' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', border: `5px dashed ${color}` }} />
);
/** One list of flips. at(i) = frame coin i lands. */
const Flips: React.FC<{ s: string; x: number; y: number; at?: (i: number) => number; gap?: number }> = ({ s, x, y, at: a = () => -99, gap = 8 }) => (
  <>{[...s].map((ch, i) => <Coin key={i} ch={ch} x={x + i * (84 + gap)} y={y} start={a(i)} />)}</>
);

// ---------- the race: one row of numbered point circles per player ----------
const Track: React.FC<{ who: 'Ivy' | 'Jon'; x: number; y: number; n?: number; fills?: number[]; size?: number; goal?: number; pulse?: number; grow?: number }> = ({ who, x, y, n = 3, fills = [], size = 100, goal = INF, pulse = INF, grow = -99 }) => {
  const f = useCurrentFrame();
  const col = who === 'Ivy' ? IVY : JON;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y + size / 2 - 40, width: 140, height: 80, borderRadius: 40, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{who}</div>
      {range(n).map((k) => {
        const s = k === 3 ? grow : -99; // the variant's fourth circle pops in
        if (f < s) return null;
        const on = fills[k] !== undefined && f >= fills[k];
        const pt = Math.max(0, Math.min(1, (f - pulse) / 50));
        const bump = on ? (fills[k] < 0 ? 1 : 0.7 + 0.3 * pop(f, fills[k])) : 1 + 0.1 * Math.abs(Math.sin(pt * Math.PI * 2));
        const g = k === n - 1 ? ease(f, goal, 10) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: x + 170 + k * (size + 18), top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: on ? col : '#fff', border: `6px solid ${on ? col : '#cfd4e2'}`, color: on ? '#fff' : '#aab1c0', boxShadow: g > 0 ? `0 0 0 ${8 * g}px ${C.amber}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(50, size * 0.54), fontWeight: 900, transform: `scale(${s < 0 ? bump : pop(f, s)})` }}>{k + 1}</div>
        );
      })}
    </>
  );
};
const Race: React.FC<{ x: number; y: number; n?: number; ivy: number[]; jon?: number[]; size?: number; dy?: number; goal?: number; pulse?: [number, number]; grow?: number }> = ({ x, y, n, ivy, jon = [], size = 100, dy = 18, goal, pulse = [INF, INF], grow }) => (
  <>
    <Track who="Ivy" x={x} y={y} n={n} fills={ivy} size={size} goal={goal} pulse={pulse[0]} grow={grow} />
    <Track who="Jon" x={x} y={y + size + dy} n={n} fills={jon} size={size} goal={goal} pulse={pulse[1]} grow={grow} />
  </>
);

// ---------- question card and choices ----------
const HL: React.FC<{ on?: number; children: React.ReactNode }> = ({ on = INF, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', borderRadius: 8 }}>{children}</span>;
};
const cardCss = (w: number, y: number, sz: number): React.CSSProperties => ({ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36 });
const QCard: React.FC<{ w: number; sz: number; m?: number[]; fade?: boolean }> = ({ w, sz, m = [], fade }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardCss(w, 126, sz), ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      Ivy and Jon play a game. Each round a <HL on={m[0]}>fair coin</HL> is flipped: <HL on={m[1]}>heads gives Ivy a point</HL>, <HL on={m[2]}>tails gives Jon a point</HL>. <HL on={m[3]}>The first to reach 3 points wins.</HL> <HL on={m[4]}>Ivy leads 1&nbsp;to&nbsp;0.</HL> <HL on={m[5]}>What is the probability that Ivy wins?</HL>
    </div>
  );
};
const VAL: [number, number][] = [[1, 2], [5, 8], [2, 3], [11, 16], [3, 4]];
const Choices: React.FC<{ y: number; gap?: number; x?: number; pulse?: number; active?: number; struck?: number }> = ({ y, x = 60, gap = 26, pulse = INF, active = -1, struck = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VAL.map(([a, b], i) => {
        const p = Math.sin(Math.PI * Math.max(0, Math.min(1, (f - pulse - i * 5) / 22)));
        const act = i === active;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (222 + gap), top: y, width: 222, height: 156, boxSizing: 'border-box', background: act ? '#fff0f0' : C.card, border: `5px solid ${act ? RED : '#fff'}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.07 * p})` }}>
            <span style={{ fontSize: 52, fontWeight: 900, color: act ? RED : IVY }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${a}}{${b}}`} size={50} />
            {act && f >= struck && <div style={{ position: 'absolute', left: 8, top: 70, width: 196 * ease(f, struck, 10), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- the question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 0, 'will');
  return (
    <>
      <Race x={260} y={330} ivy={[-99]} size={170} dy={50} goal={wd(scene, 0, 'race')} pulse={[wd(scene, 0, 'hold'), INF]} />
      <Spin x={1240} y={400} size={280} />
      {f >= q && <Label x={1690} y={420} start={q} size={200} color={RED} center>?</Label>}
    </>
  );
};
const PointRules: React.FC<{ h?: number; t?: number }> = ({ h = -99, t = -99 }) => (
  <>
    <Coin ch="H" x={800} y={565} size={90} start={h} /><Label x={910} y={578} start={h}>= 1 point for Ivy</Label>
    <Coin ch="T" x={800} y={687} size={90} start={t} /><Label x={910} y={700} start={t}>= 1 point for Jon</Label>
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const m = [wd(scene, 0, 'fair'), wd(scene, 1, 'heads'), wd(scene, 1, 'tails'), wd(scene, 1, 'first'), wd(scene, 2, 'ivy'), wd(scene, 2, 'what')];
  return (
    <>
      <QCard w={1800} sz={50} m={m} fade />
      <Choices y={372} x={353} pulse={wd(scene, 2, 'choices')} />
      <Race x={120} y={560} ivy={[wd(scene, 2, 'one')]} goal={wd(scene, 1, 'three')} dy={22} />
      <PointRules h={m[1]} t={m[2]} />
      <Spin x={1540} y={585} size={180} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} m={[INF, INF, INF, INF, wd(scene, 0, 'ivy'), wd(scene, 0, 'chance')]} />
    <Choices y={372} x={353} />
    <Race x={120} y={560} ivy={[-99]} goal={-99} dy={22} pulse={[wd(scene, 0, 'gets'), INF]} />
    <PointRules />
    <Label x={1610} y={574} start={wd(scene, 0, 'one')} size={60} color={IVY} center>1 point</Label>
    <Label x={1610} y={696} start={wd(scene, 0, 'none')} size={60} color={JON} center>0 points</Label>
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <Choices y={436} gap={32} />
    <Race x={60} y={626} ivy={[-99]} size={84} dy={24} goal={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

// ---------- how long can the race last (solution 1 and the variant) ----------
type NeedCues = { ivy: number; jon: number; yet: number; h: number; t: number; open?: number; next: number; done: number };
const Need: React.FC<{ n: number; lead: number; c: NeedCues }> = ({ n, lead, c }) => {
  const tn = n - 1; // tails with no winner yet
  const f = useCurrentFrame();
  const cx = (i: number) => 640 + i * 150;
  const size = 104;
  return (
    <>
      <Race x={120} y={140} n={n} size={size} dy={22} goal={-99} pulse={[c.ivy, c.jon]}
        ivy={[...range(lead).map(() => -99), c.h]} jon={range(tn).map((i) => c.t + i * 8)} />
      <Win to={c.h}><Chip x={960} y={156} start={c.ivy} color={IVY}>needs {n - lead} more heads</Chip></Win>
      <Win from={c.h}><Chip x={960} y={156} color={IVY} soft>still needs 1 more</Chip></Win>
      <Win to={c.t}><Chip x={960} y={282} start={c.jon} color={JON}>needs {n} tails</Chip></Win>
      <Win from={c.t}><Chip x={960} y={282} color={JON} soft>still needs 1 more</Chip></Win>
      <Win to={c.yet}>
        <Label x={120} y={466} start={c.ivy} size={60} color={IVY}>Ivy wins with</Label>
        {range(n - lead).map((i) => <Coin key={i} ch="H" x={cx(i)} y={440} size={130} start={c.ivy + i * 8} />)}
        <Label x={120} y={636} start={c.jon} size={60} color={JON}>Jon wins with</Label>
        {range(n).map((i) => <Coin key={i} ch="T" x={cx(i)} y={610} size={130} start={c.jon + i * 8} />)}
      </Win>
      <Label x={120} y={476} start={c.yet} size={56}>No winner yet:</Label>
      <Label x={120} y={546} start={c.yet} size={56}>at most</Label>
      {f >= c.yet && range(n).map((i) => <Slot key={i} x={cx(i)} y={470} size={130} />)}
      <Coin ch="H" x={cx(0)} y={470} size={130} start={c.h} />
      {range(tn).map((i) => <Coin key={i} ch="T" x={cx(i + 1)} y={470} size={130} start={c.t + i * 8} />)}
      <Label x={cx(0) + 65} y={612} start={c.h} color={IVY} center>1 H</Label>
      <Label x={cx(1) + 65 + (tn - 1) * 75} y={612} start={c.t} color={JON} center>{tn} T</Label>
      {c.open !== undefined && <Chip x={640 + (n * 150 - 20) / 2} y={710} start={c.open} color={INK} soft center>at most {n} flips</Chip>}
      {f >= c.next && (
        <>
          <Slot x={cx(n) + 60} y={470} size={130} color={C.primary} />
          <Label x={cx(n) + 125} y={492} start={c.next} size={70} color={C.primary} center>?</Label>
          <Label x={cx(n) + 125} y={612} start={c.next} color={C.primary} center>flip {n + 1}</Label>
        </>
      )}
      <Chip x={cx(n) + 125} y={710} start={c.done} color={C.primary} center>settles it</Chip>
    </>
  );
};
const SolNeed: SceneComponent = ({ scene }) => (
  <Need n={3} lead={1} c={{ ivy: wd(scene, 0, 'two', 'so'), jon: wd(scene, 0, 'three', 'three points so'), yet: wd(scene, 1, 'nobody'), h: wd(scene, 1, 'one'), t: wd(scene, 1, 'two'), open: wd(scene, 2, 'three'), next: wd(scene, 2, 'four'), done: wd(scene, 2, 'race') }} />
);

// ---------- solution 1: always flip four times ----------
const SX = (i: number) => 300 + i * 230;
const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(5).map((i) => at(scene, i));
  const [h1, h2] = sq(scene, 0, 'flip four');
  const [e3, e4] = sq(scene, 1, 'extra flips');
  const land = [h1, h2, e3, e4];
  const twos = sq(scene, 2, 'two two two two');
  const eq = wd(scene, 2, 'sixteen');
  const panel = (x: number, col: string): React.CSSProperties => ({ position: 'absolute', left: x, top: 470, width: 860, height: 350, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 32 });
  const [w2, wg, wt, wj] = [wd(scene, 3, 'two'), wd(scene, 3, 'gets'), wd(scene, 3, 'most'), wd(scene, 3, 'never')];
  const [z2, zt, zw] = [wd(scene, 4, 'fewer'), wd(scene, 4, 'least'), wd(scene, 4, 'then')];
  return (
    <>
      {range(4).map((i) => <Label key={i} x={SX(i) + 65} y={128} size={50} color="#7a8294" center>flip {i + 1}</Label>)}
      <Win to={L[2]}>
        {range(4).map((i) => <Slot key={i} x={SX(i)} y={190} size={130} />)}
        {[...'HHTH'].map((ch, i) => <Coin key={i} ch={ch} x={SX(i)} y={190} size={130} start={land[i]} />)}
        <Race x={300} y={440} size={120} dy={30} ivy={[-99, h1, h2]} goal={-99} />
        <Win to={wd(scene, 1, 'change')}><Chip x={960} y={462} start={wd(scene, 0, 'someone')} color={IVY} size={54}>3 points: Ivy has won</Chip></Win>
        <Chip x={960} y={462} start={wd(scene, 1, 'change')} color={IVY} size={54}>Ivy is still the winner</Chip>
        <Chip x={960} y={612} start={wd(scene, 1, 'every')} color={INK} soft size={54}>every list: 4 flips long</Chip>
      </Win>
      <Win from={L[2]}>
        {range(4).map((i) => <div key={i}><Coin ch="H" x={SX(i) - 22} y={196} /><Coin ch="T" x={SX(i) + 68} y={196} /></div>)}
        {range(4).map((i) => <Label key={i} x={SX(i) + 65} y={300} start={twos[i]} size={86} color={IVY} center>2</Label>)}
        {range(3).map((i) => <Label key={i} x={SX(i) + 180} y={308} start={twos[i + 1] - 14} size={72} center>×</Label>)}
        <Label x={SX(3) + 175} y={300} start={eq} size={86}>= 16 lists</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={960} y={480} size={64} center>Every flip: heads or tails</Label>
        <Chip x={960} y={610} start={wd(scene, 2, 'all')} color={C.primary} size={64} center>all equally likely</Chip>
      </Win>
      {f >= L[3] && (
        <>
          <div style={panel(70, IVY)} />
          <Label x={500} y={500} start={w2} size={66} color={IVY} center>2 or more heads</Label>
          <Label x={500} y={600} start={wt} center>at most 2 tails</Label>
          <Win to={wj}><Label x={500} y={705} start={wg} size={56} color={IVY} center>Ivy gets her points</Label></Win>
          <Chip x={500} y={700} start={wj} color={IVY} size={60} center>Ivy wins</Chip>
        </>
      )}
      {f >= L[4] && (
        <>
          <div style={panel(990, JON)} />
          <Label x={1420} y={500} start={z2} size={66} color={JON} center>0 heads or 1 head</Label>
          <Label x={1420} y={600} start={zt} center>at least 3 tails</Label>
          <Chip x={1420} y={700} start={zw} color={JON} size={60} center>Jon wins</Chip>
        </>
      )}
    </>
  );
};

// ---------- solution 1: count ----------
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const mk = (n: number, heads: number[]) => range(n).map((i) => (heads.includes(i) ? 'H' : 'T')).join('');
const TWO = PAIRS.map((p) => mk(4, p));
const THREE = range(4).map((k) => mk(4, range(4).filter((i) => i !== k)));
const RY = (r: number) => 272 + r * 94;
const SolCount: SceneComponent = ({ scene }) => {
  const L = range(7).map((i) => at(scene, i));
  const p = sq(scene, 1, 'one two one three one four two three two four three four');
  const any = wd(scene, 2, 'any');
  const plus = sq(scene, 3, 'six plus four plus one');
  const h = wd(scene, 0, 'lists');
  const c4 = wd(scene, 2, 'four', 'four lists');
  const head = (x: number, t: string, n: string, a: number) => (
    <>
      <Chip x={x} y={126} start={h} color={IVY} soft size={48}>{t}</Chip>
      <Label x={x + 285} y={120} start={a} size={72} color={IVY}>{n}</Label>
    </>
  );
  return (
    <>
      <Confetti x={1230} y={620} start={L[6]} seed={5} />
      <Win to={wd(scene, 0, 'start')}><Label x={960} y={400} size={80} color={IVY} center>Ivy wins: at least 2 heads</Label></Win>
      {head(80, '2 heads', '6', wd(scene, 1, 'six'))}
      {head(560, '3 heads', '4', wd(scene, 2, 'four', 'places'))}
      {head(1040, '4 heads', '1', wd(scene, 2, 'one', 'four heads'))}
      <Win from={wd(scene, 0, 'start')}>
        {range(4).map((i) => <Label key={i} x={80 + i * 92 + 42} y={208} size={48} color="#7a8294" center>{i + 1}</Label>)}
        {range(4).map((i) => <Win key={i} to={p[0]}><Slot x={80 + i * 92} y={RY(0)} /></Win>)}
      </Win>
      {TWO.map((s, r) => <Flips key={s} s={s} x={80} y={RY(r)} at={(i) => (i === PAIRS[r][0] ? p[2 * r] : i === PAIRS[r][1] ? p[2 * r + 1] : p[2 * r + 1] + 6)} />)}
      {THREE.map((s, r) => <Flips key={s} s={s} x={560} y={RY(r)} at={() => any - 24 + r * 20} />)}
      <Flips s="HHHH" x={1040} y={RY(0)} at={() => c4} />
      <Eq x={1040} y={385} size={84} gap={20} parts={[['6', plus[0]], ['+', plus[1]], ['4', plus[2]], ['+', plus[3]], ['1', plus[4]], [T`= 11`, L[4], IVY]]} />
      <Win from={wd(scene, 5, 'sixteen')} to={L[6]}><Eq x={1130} y={535} size={108} parts={[[T`\dfrac{?}{16}`, wd(scene, 5, 'sixteen')]]} /></Win>
      <Win from={L[6]}><Eq x={1130} y={535} size={108} parts={[[T`\dfrac{11}{16}`, -99, OK]]} /></Win>
      <Chip x={1400} y={628} start={wd(scene, 6, 'choice')} color={OK} size={72}>D ✓</Chip>
      <Chime start={at(scene, 6, 1) - 8} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const y = [190, 357, 524]; // fractions are about 136 tall: 15 px clear of the lines on both sides
  const m1 = sq(scene, 1, 'one two times one two is one', 'heads heads');
  const six = sq(scene, 4, 'four plus four plus three eleven');
  const l3 = sq(scene, 2, 'one two', 'just');
  const l4 = sq(scene, 3, 'one first three', 'just');
  const col = 1450;
  const sk = -99; // the table's rows are there from the start
  const f = useCurrentFrame();
  return (
    <>
      <Race x={60} y={120} ivy={[-99, wd(scene, 0, 'gets'), wd(scene, 0, 'second')]} size={84} dy={999} />
      <Chip x={545} y={122} start={wd(scene, 0, 'stop')} color={IVY} size={50}>Stop at her 2nd head</Chip>
      {[342, 509, 676].map((v) => <div key={v} style={{ position: 'absolute', left: 60, top: v, width: 1760, height: 3, background: '#d5d9e4', opacity: ease(f, sk, 10) }} />)}
      <Label x={60} y={y[0] + 36} start={sk}>flip 2</Label>
      <Flips s="HH" x={260} y={y[0] + 26} at={(i) => sq(scene, 1, 'heads heads')[i]} />
      <Eq x={1165} y={y[0]} size={56} parts={[[T`\dfrac12`, m1[0]], [T`\times`, m1[2]], [T`\dfrac12`, m1[3]], ['=', m1[5]]]} />
      <Eq x={col + 22} y={y[0]} size={56} parts={[[T`\dfrac14`, m1[6]]]} />
      <Label x={60} y={y[1] + 36} start={sk}>flip 3</Label>
      {['HTH', 'THH'].map((s, i) => <Flips key={s} s={s} x={260 + i * 388} y={y[1] + 26} at={() => l3[i]} />)}
      <Eq x={col - 88} y={y[1]} size={56} parts={[[T`2\,\times`, wd(scene, 2, 'two', 'heads')], [T`\dfrac18`, wd(scene, 2, 'one', 'each')]]} />
      <Label x={60} y={y[2] + 36} start={sk}>flip 4</Label>
      {['HTTH', 'THTH', 'TTHH'].map((s, i) => <Flips key={s} s={s} x={225 + i * 372} y={y[2] + 26} at={() => l4[0] + i * 19} gap={3} />)}
      <Eq x={col - 88} y={y[2]} size={56} parts={[[T`3\,\times`, wd(scene, 3, 'three', 'heads')], [T`\dfrac{1}{16}`, wd(scene, 3, 'one', 'each')]]} />
      {['4', '4', '3'].map((v, i) => <Eq key={i} x={1590} y={y[i]} size={56} parts={[[T`= \dfrac{${v}}{16}`, six[i * 2], IVY]]} />)}
      <Eq x={960} y={690} size={56} parts={[[T`\dfrac{4}{16}`, six[0]], ['+', six[1]], [T`\dfrac{4}{16}`, six[2]], ['+', six[3]], [T`\dfrac{3}{16}`, six[4]], [T`= \dfrac{11}{16}`, six[5], OK], [T`\checkmark`, six[5], OK]]} />
      <Chip x={60} y={722} start={wd(scene, 5, 'list')} color={C.primary}>Good for a short list of endings</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(7).map((i) => at(scene, i));
  const active = f < L[2] ? 0 : f < L[3] ? 1 : f < L[5] ? 2 : 4;
  const real = wd(scene, 6, 'she');
  const struck = [wd(scene, 1, 'so'), wd(scene, 2, 'if'), wd(scene, 3, "can't"), 0, real][active];
  const split = ease(f, wd(scene, 4, 'split'), 16);
  const fair = wd(scene, 0, 'zero');
  const led = wd(scene, 1, 'starts');
  const [two, one] = sq(scene, 5, 'two one', 'leads');
  const only = wd(scene, 5, 'only');
  const five8 = wd(scene, 2, 'five');
  const LISTS = [...TWO, ...THREE];
  const lx = (i: number) => 130 + (i % 4) * 430, ly = (i: number) => 330 + Math.floor(i / 4) * 96;
  return (
    <>
      <Choices y={126} x={353} active={active} struck={struck} />
      <Win to={L[2]}>
        <Race x={160} y={370} ivy={[led]} size={150} dy={40} goal={-99} />
        <Win to={led}>
          <Label x={960} y={405} start={wd(scene, 0, 'forgot')} size={64} color={RED}>Ivy’s lead is missing</Label>
          <Label x={960} y={595} start={fair} size={64}>0 to 0: a fair race</Label>
        </Win>
        <Label x={960} y={405} start={led} size={64} color={IVY}>She starts 1 point ahead</Label>
        <Eq x={960} y={560} size={64} parts={[[T`\text{chance} > \dfrac12`, wd(scene, 1, 'so'), IVY]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        {LISTS.map((s, i) => <Flips key={s} s={s} x={lx(i)} y={ly(i)} />)}
        <Win from={struck}>
          <Flips s="HHHH" x={lx(10)} y={ly(10)} at={() => struck} />
          <div style={{ position: 'absolute', left: lx(10) - 12, top: ly(10) - 6, width: 384, height: 96, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 48 }} />
          <Label x={lx(11) + 10} y={ly(11) + 10} start={struck} color={RED}>left out</Label>
        </Win>
        <Eq x={740} y={640} size={66} parts={[[T`\dfrac58`, five8], ['=', wd(scene, 2, 'ten')], [T`\dfrac{10}{16}`, wd(scene, 2, 'ten')]]} />
      </Win>
      <Win from={L[3]} to={L[5]}>
        {range(16).map((i) => {
          const g = Math.floor(i / 5);
          return <div key={i} style={{ position: 'absolute', left: 170 + i * 92 + split * g * 40, top: 370, width: 78, height: 78, borderRadius: 16, background: g === 3 && split > 0.5 ? RED : IVY }} />;
        })}
        <Win to={L[4]}><Eq x={620} y={540} size={72} parts={[[T`\text{every chance} = \dfrac{\text{?}}{16}`, wd(scene, 3, 'every')]]} /></Win>
        <Win from={L[4]}>
          <Label x={170} y={610} size={64}>16 lists, 3 equal parts?</Label>
          <Label x={1745} y={472} start={wd(scene, 4, 'split') + 8} size={60} color={RED} center>1 extra</Label>
          <Label x={1020} y={610} start={wd(scene, 4, 'split') + 8} size={64} color={RED}>No!</Label>
        </Win>
      </Win>
      <Win from={L[5]}>
        <Race x={160} y={370} size={150} dy={40} goal={-99} ivy={f < real ? [-99, two] : [-99]} jon={f < real ? [one] : []} />
        <Win to={real}>
          <Label x={960} y={405} start={two} size={64} color={RED}>if Ivy leads 2 to 1</Label>
          <Flips s="TT" x={960} y={595} at={() => only} />
          <Label x={1165} y={600} start={only} size={64} color={JON}>only this beats her</Label>
        </Win>
        <Win from={real}>
          <Label x={960} y={405} size={64} color={IVY}>Really: 1 to 0</Label>
          <Label x={960} y={595} size={64}>just 1 point so far</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- the variant ----------
const VCard: React.FC<{ w: number; sz: number; y: number; t?: number[] }> = ({ w, sz, y, t = [-99, -99, -99] }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardCss(w, y, sz)}>
      Same coin: heads gives Ivy a point, tails gives Jon a point. <span style={{ opacity: ease(f, t[0], 8) }}>The first to reach <b style={{ color: RED }}>4 points</b> wins. </span><span style={{ opacity: ease(f, t[1], 8) }}>Ivy leads 2&nbsp;to&nbsp;0. </span><span style={{ opacity: ease(f, t[2], 8) }}>What is the probability that Ivy wins?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const four = wd(scene, 0, 'four');
  const two = wd(scene, 0, 'two');
  return (
    <>
      <VCard w={1800} sz={58} y={140} t={[wd(scene, 0, 'first'), wd(scene, 0, 'leads'), at(scene, 1)]} />
      <Race x={200} y={480} n={4} size={130} dy={28} ivy={[two, two + 8]} grow={four} goal={four} />
      <Spin x={1360} y={505} size={230} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={54} y={140} />
    <Race x={100} y={530} n={4} size={120} dy={20} ivy={[-99, -99]} goal={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);
const ONE = range(5).map((k) => mk(5, [k]));
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = range(6).map((i) => at(scene, i));
  const count = wd(scene, 2, "let's");
  const few = wd(scene, 2, 'fewer');
  const one = wd(scene, 3, 'one', 'list');
  const [m32, m, m6, , m26] = sq(scene, 4, 'thirty-two minus six is twenty-six');
  const X = 1200;
  const lost = wd(scene, 3, 'six');
  return (
    <>
      <Win to={L[2]}>
        <Need n={4} lead={2} c={{ ivy: wd(scene, 0, 'two'), jon: wd(scene, 0, 'four'), yet: wd(scene, 1, 'no'), h: wd(scene, 1, 'one'), t: wd(scene, 1, 'three'), next: wd(scene, 1, 'five'), done: wd(scene, 1, 'settles') }} />
      </Win>
      <Win from={L[2]}>
        <Confetti x={1660} y={650} start={L[5]} seed={9} />
        <Win to={count}>
          {range(5).map((i) => (
            <div key={i}>
              <Label x={132 + i * 190} y={250} size={50} color="#7a8294" center>flip {i + 1}</Label>
              <Coin ch="H" x={90 + i * 190} y={330} /><Coin ch="T" x={90 + i * 190} y={430} />
            </div>
          ))}
        </Win>
        <Win to={few}><Chip x={80} y={126} start={count} color={JON} size={52}>Ivy’s losses</Chip></Win>
        <Win from={few}><Chip x={80} y={126} color={JON} size={52}>Ivy’s losses: fewer than 2 heads</Chip></Win>
        <Label x={80} y={230} start={few} color={JON}>0 heads</Label>
        <Label x={640} y={230} start={few} color={JON}>1 head</Label>
        <Win from={count} to={L[3]}>{range(5).map((i) => <div key={i}><Slot x={80 + i * 90} y={310} /><Slot x={640 + i * 90} y={310} /></div>)}</Win>
        <Flips s="TTTTT" x={80} y={310} gap={6} at={() => L[3]} />
        {ONE.map((s, r) => <Flips key={s} s={s} x={640} y={310 + r * 94} gap={6} at={() => one + r * 18} />)}
        <Label x={360} y={222} start={wd(scene, 3, 'one')} size={66} color={JON}>1</Label>
        <Label x={880} y={222} start={wd(scene, 3, 'five', 'so')} size={66} color={JON}>5</Label>
        <Eq x={X} y={130} size={64} parts={[[T`2^5`, wd(scene, 2, 'two')], [T`= 32 \text{ lists}`, wd(scene, 2, 'thirty-two')]]} />
        <Eq x={X} y={240} size={60} parts={[[T`\text{losses: } 1 + 5 = 6`, lost, JON]]} />
        <Eq x={X} y={350} size={60} parts={[[T`\text{wins: }`, m32, IVY], ['32', m32, IVY], ['-', m, IVY], ['6', m6, IVY], ['= 26', m26, IVY]]} />
        <Eq x={X} y={500} size={110} gap={30} parts={[[T`\dfrac{26}{32}`, wd(scene, 4, 'twenty-six', 'lists')], [T`= \dfrac{13}{16}`, L[5], OK]]} />
      </Win>
      <Chime start={at(scene, 5, 1) - 4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const step = (y: number, n: number, t: string, a: number, c: string) => <Chip x={960} y={y} start={a} color={c} size={64} center>{n}. {t}</Chip>;
  return (
    <>
      <Label x={960} y={150} size={76} center>The big idea</Label>
      {step(290, 1, 'How many flips settle it for sure?', wd(scene, 0, 'find'), INK)}
      {step(430, 2, 'Play them all', wd(scene, 0, 'play'), C.primary)}
      {step(570, 3, 'Count the wins', wd(scene, 0, 'count'), IVY)}
      <Spin x={300} y={470} size={200} /><Spin x={1420} y={470} size={200} />
      <SignOff start={wd(scene, 1, 'and')} text="Challenge a friend to a coin race!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause,
  'sol1-need': SolNeed, 'sol1-four': SolFour, 'sol1-count': SolCount, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'Gets', <span key="u" style={{ color: RED }}>3?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Race x={10} y={270} ivy={[-99]} size={130} dy={34} goal={-99} />
      <Coin ch="H" x={210} y={0} size={210} squash={0.8} />
    </div>
  </ThumbFrame>
);
