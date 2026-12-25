import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at as L, type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-cam-avoids-the-ends';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const SLATE = '#94a3b8';
const RED = C.red;
const OK = '#21c45d';
const VAL = ['900', '1800', '2400', '3600', '5040'];

// ---------------------------------------------------------------- row of spots + tokens
type Row = { n: number; x: number; y: number; s: number; p: number };
const BIG = (n = 7): Row => ({ n, x: 258 + (7 - n) * 102, y: 420, s: 180, p: 204 });
const MINI = (x: number, y: number): Row => ({ n: 7, x, y, s: 100, p: 116 });
const cx = (r: Row, i: number) => r.x + i * r.p + r.s / 2;
const cy = (r: Row) => r.y + r.s / 2;

const Spots: React.FC<{ r: Row; start?: number; cross?: number[]; crossAt?: number; glow?: number[]; glowAt?: number }> = ({ r, start = -20, cross = [], crossAt = 0, glow = [], glowAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(r.n).map((i) => {
        const g = glow.includes(i) ? ease(f, glowAt, 12) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: r.x + i * r.p, top: r.y, width: r.s, height: r.s, borderRadius: r.s * 0.16, background: g ? `rgba(33,196,93,${0.1 + 0.12 * g})` : '#e6e9f0', border: g ? `6px solid rgba(33,196,93,${g})` : '6px solid transparent', boxSizing: 'border-box', opacity: ease(f, start, 10) }}>
            {cross.includes(i) && (
              <svg width={r.s} height={r.s} viewBox="0 0 100 100" style={{ position: 'absolute', left: -6, top: -6, opacity: ease(f, crossAt, 10) }}>
                <path d="M26 26 L74 74 M74 26 L26 74" stroke={RED} strokeWidth={11} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

type Kind = 'ali' | 'bea' | 'cam' | 'o' | 'dict' | 'blue' | 'red' | 'book';
const KIND: Record<Kind, { c: string; t: string }> = {
  ali: { c: C.primary, t: 'Ali' },
  bea: { c: C.blue, t: 'Bea' },
  cam: { c: C.violet, t: 'Cam' },
  o: { c: SLATE, t: '' },
  dict: { c: '#7d8798', t: 'Dict' },
  blue: { c: C.blue, t: 'Blue' },
  red: { c: RED, t: 'Red' },
  book: { c: '#c2c9d6', t: '' },
};

const Tok: React.FC<{ x: number; y: number; d: number; kind: Kind; start?: number; op?: number; ring?: string; book?: boolean }> = ({ x, y, d, kind, start = -20, op = 1, ring, book }) => {
  const f = useCurrentFrame();
  const k = KIND[kind];
  const w = book ? d * 0.7 : d;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - d / 2, width: w, height: d, borderRadius: book ? d * 0.12 : '50%', background: k.c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * (book ? 0.24 : d < 100 ? 0.42 : 0.3), fontWeight: 900, opacity: ease(f, start, 10) * op, boxShadow: ring ? `0 0 0 8px ${ring}` : '0 4px 12px rgba(30,40,80,0.18)' }}>
      {k.t}
    </div>
  );
};

const Lineup: React.FC<{ r: Row; kinds: Kind[]; start?: number; pos?: Record<number, number>; dy?: Record<number, number>; book?: boolean; op?: number; skip?: number[]; ring?: Record<number, string> }> = ({ r, kinds, start = -20, pos = {}, dy = {}, book, op = 1, skip = [], ring = {} }) => (
  <>
    {kinds.map((k, i) => (skip.includes(i) ? null : <Tok key={i} x={cx(r, pos[i] ?? i)} y={cy(r) + (dy[i] ?? 0)} d={r.s * 0.83} kind={k} start={start} op={op} book={book} ring={ring[i]} />))}
  </>
);

/** Two tokens trade spots i and j between frames a and a+dur, one hopping over the other. */
const swap = (f: number, a: number, dur: number, i: number, j: number, hop: number) => {
  const p = ease(f, a, dur);
  const h = Math.sin(Math.PI * p) * hop;
  return { pos: { [i]: i + (j - i) * p, [j]: j + (i - j) * p }, dy: { [i]: -h, [j]: h } };
};

const Arrows: React.FC<{ r: Row; i: number; j: number; start: number }> = ({ r, i, j, start }) => {
  const f = useCurrentFrame();
  const x1 = cx(r, i), x2 = cx(r, j), t = r.y - 10, b = r.y + r.s + 10, m = (x1 + x2) / 2, h = r.s * 0.5;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) }}>
      <defs>
        <marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={C.amber} /></marker>
      </defs>
      <path d={`M${x1} ${t} Q${m} ${t - h * 2} ${x2} ${t}`} stroke={C.amber} strokeWidth={9} fill="none" markerEnd="url(#ah)" />
      <path d={`M${x2} ${b} Q${m} ${b + h * 2} ${x1} ${b}`} stroke={C.amber} strokeWidth={9} fill="none" markerEnd="url(#ah)" />
    </svg>
  );
};

// ---------------------------------------------------------------- small pieces
const Card: React.FC<{ x: number; y: number; w: number; start: number; color: string; lit?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, color, lit, size = 54, children }) => {
  const f = useCurrentFrame();
  const g = lit === undefined ? 0 : ease(f, lit, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', ...fadeUp(f, start), background: C.card, borderRadius: 22, padding: '12px 26px', fontSize: size, fontWeight: 900, textAlign: 'center', border: `8px solid ${g ? color : 'transparent'}`, borderLeft: `14px solid ${color}`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', color }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, size = 42, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', ...fadeUp(f, start), background: C.card, borderRadius: 22, padding: '14px 28px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...(color ? { borderLeft: `12px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string }> = ({ x, y, start, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 46, color = C.ink, w = 900, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, ...fadeUp(f, start) }}>{children}</div>;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** Shows its children only between the starts of lines a and b of the scene (b omitted = until the end). */
const W: React.FC<{ s: Scene; a: number; b?: number; children: React.ReactNode }> = ({ s, a, b, children }) => {
  const f = useCurrentFrame();
  if (f < L(s, a) || (b !== undefined && f >= L(s, b))) return null;
  return <>{children}</>;
};

const ChoiceRow: React.FC<{ x: number; y: number; start: number; lit?: number; litAt?: number }> = ({ x, y, start, lit, litAt = 0 }) => {
  const f = useCurrentFrame();
  const g = ease(f, litAt, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start) }}>
      {VAL.map((v, i) => (
        <div key={i} style={{ background: lit === i && g ? `rgba(33,196,93,${0.18 * g})` : C.card, border: `6px solid ${lit === i && g ? `rgba(33,196,93,${g})` : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

/** A token walking spot to spot: index list, one hop every `per` frames from `start`. */
const walk = (f: number, start: number, per: number, list: number[]) => {
  const t = Math.max(0, (f - start) / per);
  const k = Math.min(Math.floor(t), list.length - 1);
  if (k === list.length - 1) return list[k];
  return list[k] + (list[k + 1] - list[k]) * Math.max(0, Math.min(1, (t - k - 0.5) * 2));
};

const L7: Kind[] = ['o', 'ali', 'cam', 'o', 'bea', 'o', 'o'];
const ENDS = [0, 6];

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene: s }) => {
  const R = BIG();
  const kinds: Kind[] = ['ali', 'bea', 'cam', 'o', 'o', 'o', 'o'];
  return (
    <>
      <Spots r={R} />
      {kinds.map((k, i) => (
        <Tok key={i} x={cx(R, i)} y={740} d={136} kind={k} />
      ))}
      <Card x={258} y={150} w={640} start={L(s, 0, 0.2)} color={C.primary}>Ali left of Bea</Card>
      <Card x={1000} y={150} w={662} start={L(s, 0, 0.5)} color={C.violet}>Cam not at an end</Card>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const R = BIG();
  return (
    <>
      <Box x={258} y={120} w={1404} start={2} size={40}>
        Seven people line up in a row. <Mark on={L(s, 1, 0.1)}>Ali must stand somewhere to the left of Bea</Mark>, and <Mark on={L(s, 1, 0.55)}>Cam must not stand at either end</Mark>. <Mark on={L(s, 2, 0.1)}>How many lineups are possible?</Mark>
      </Box>
      <Spots r={R} />
      <Lineup r={R} kinds={['o', 'ali', 'o', 'cam', 'o', 'bea', 'o']} />
      <Mk x={cx(R, 1) - 32} y={618} ok start={L(s, 1, 0.2)} size={56} />
      <Mk x={cx(R, 3) - 32} y={618} ok start={L(s, 1, 0.6)} size={56} />
      <Choices x={258} y={720} start={(i) => L(s, 2, 0.3 + i * 0.1)} items={VAL} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R = BIG();
  const far = ease(f, L(s, 0, 0.5), 16);
  const a = 2 - 2 * far, b = 3 + 2 * far;
  const vis = 1 - ease(f, L(s, 1, 0), 8);
  return (
    <>
      <Spots r={R} cross={ENDS} crossAt={L(s, 1, 0.2)} glow={[1, 2, 3, 4, 5]} glowAt={L(s, 1, 0.45)} />
      <Tok x={cx(R, a)} y={cy(R)} d={150} kind="ali" op={vis} />
      <Tok x={cx(R, b)} y={cy(R)} d={150} kind="bea" op={vis} />
      <W s={s} a={0} b={1}>
        <Lbl x={258} y={660} start={L(s, 0, 0.15)} color={OK}>Ali next to Bea, on her left</Lbl>
        <Mk x={1000} y={650} ok start={L(s, 0, 0.3)} />
        <Lbl x={258} y={750} start={L(s, 0, 0.6)} color={OK}>Ali far left of Bea</Lbl>
        <Mk x={1000} y={740} ok start={L(s, 0, 0.8)} />
      </W>
      <W s={s} a={1}>
        <Lbl x={258} y={680} start={L(s, 1, 0.2)} color={C.violet} w={1400}>Cam: any middle spot, never an end</Lbl>
        <Lbl x={258} y={770} start={L(s, 1, 0.6)} color={SLATE} w={1400} size={44}>Other 4 people: any spot</Lbl>
      </W>
    </>
  );
};

const PQ: React.FC<{ v?: boolean }> = ({ v }) => (
  <>
    {v ? 'Six books on a shelf. The dictionary is not at either end. The blue book is left of the red book. How many orders?' : 'Seven people in a row. Ali is left of Bea. Cam is not at either end. How many lineups?'}
  </>
);

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <Box x={258} y={130} w={1060} start={2} size={42}><PQ /></Box>
    <ChoiceRow x={258} y={470} start={6} />
    <Countdown scene={s} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

const Cam1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R = BIG();
  const w0 = L(s, 0, 0.3);
  const camPos = f < L(s, 1, 0) ? walk(f, w0, 18, [1, 2, 3, 4, 5]) : 2 + (walk(f, w0, 18, [1, 2, 3, 4, 5]) - 2) * (1 - ease(f, L(s, 1, 0.05), 14));
  const others: Kind[] = ['o', 'ali', 'cam', 'o', 'bea', 'o', 'o'];
  return (
    <>
      <Spots r={R} cross={f < L(s, 1, 0) ? ENDS : []} crossAt={0} glow={[0, 1, 3, 4, 5, 6]} glowAt={L(s, 1, 0.3)} />
      <div style={{ opacity: 1 - ease(f, L(s, 1, 0), 8) }}>
        <Tok x={cx(R, camPos)} y={cy(R)} d={150} kind="cam" start={w0} />
      </div>
      {f >= L(s, 1, 0) && (
        <>
          <Tok x={cx(R, 2)} y={cy(R)} d={150} kind="cam" />
          <Lineup r={R} kinds={others} start={L(s, 1, 0.1)} skip={[2]} />
        </>
      )}
      <W s={s} a={0}>
        <Eq x={258} y={640} start={L(s, 0, 0.7)} tex="7 - 2 = 5" color={C.violet} />
      </W>
      <W s={s} a={1} b={2}>
        <Lbl x={258} y={740} start={L(s, 1, 0.1)}>6 people, 6 open spots</Lbl>
      </W>
      <W s={s} a={2}>
        <Eq x={258} y={730} start={L(s, 2, 0.3)} tex="6 \times 5 \times 4 \times 3 \times 2 \times 1 = 720" />
        <Lbl x={640} y={650} start={L(s, 2, 0.1)} size={40} w={1200} color={SLATE}>6 choices for the first open spot, then 5, then 4...</Lbl>
      </W>
    </>
  );
};

const PairRow: React.FC<{ r: Row; kinds: Kind[]; ok: boolean; start: number; label: string }> = ({ r, kinds, ok, start, label }) => (
  <>
    <Spots r={r} start={start} />
    <Lineup r={r} kinds={kinds} start={start} />
    <Mk x={r.x + 7 * r.p + 20} y={r.y + 18} ok={ok} start={start + 10} />
    <Lbl x={r.x + 7 * r.p + 100} y={r.y + 24} start={start + 10} size={40} color={ok ? OK : RED} w={420}>{label}</Lbl>
  </>
);

const Swap1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R = BIG();
  const sw = swap(f, L(s, 0, 0.45), 28, 1, 4, 90);
  const A = MINI(200, 200), B = MINI(200, 340), A2 = MINI(200, 520), B2 = MINI(200, 660);
  return (
    <>
      <W s={s} a={0} b={1}>
        <Spots r={R} />
        <Lineup r={R} kinds={L7} pos={sw.pos} dy={sw.dy} />
        <Arrows r={R} i={1} j={4} start={L(s, 0, 0.4)} />
      </W>
      <W s={s} a={1} b={3}>
        <PairRow r={A} kinds={L7} ok start={L(s, 1, 0.05)} label="Ali left" />
        <PairRow r={B} kinds={['o', 'bea', 'cam', 'o', 'ali', 'o', 'o']} ok={false} start={L(s, 1, 0.35)} label="Bea left" />
      </W>
      <W s={s} a={2} b={3}>
        <PairRow r={A2} kinds={['o', 'o', 'ali', 'o', 'cam', 'bea', 'o']} ok start={L(s, 2, 0.25)} label="Ali left" />
        <PairRow r={B2} kinds={['o', 'o', 'bea', 'o', 'cam', 'ali', 'o']} ok={false} start={L(s, 2, 0.4)} label="Bea left" />
        <Lbl x={1450} y={400} start={L(s, 2, 0.1)} size={44} w={420} color={C.amber}>one good lineup in every pair</Lbl>
      </W>
      <W s={s} a={3}>
        <Eq x={420} y={340} start={L(s, 3, 0.15)} tex="720 \div 2 = 360" size={110} color={C.violet} />
      </W>
    </>
  );
};

const Total1: SceneComponent = ({ scene: s }) => (
  <>
    <Eq x={258} y={230} start={L(s, 0, 0.3)} tex="5 \times 360" size={110} />
    <Lbl x={258} y={400} start={L(s, 0, 0.5)} color={C.violet} w={560} size={42}>5 spots for Cam</Lbl>
    <Lbl x={720} y={400} start={L(s, 0, 0.6)} color={C.primary} w={640} size={42}>360 ways for the others</Lbl>
    <Eq x={820} y={230} start={L(s, 1, 0.4)} tex="= 1800" size={110} color={OK} />
    <Lbl x={1250} y={262} start={L(s, 1, 0.55)} color={OK} size={60} w={300}>lineups</Lbl>
    <ChoiceRow x={258} y={640} start={4} lit={1} litAt={L(s, 1, 0.95)} />
    <Answer x={1700} y={330} value="B" start={L(s, 1, 0.95)} chime={CHIME} />
  </>
);

const Sol2: SceneComponent = ({ scene: s }) => {
  const R = MINI(120, 270);
  const f = useCurrentFrame();
  const sw = swap(f, L(s, 2, 0.2), 26, 1, 4, 60);
  const calm: Kind[] = ['o', 'ali', 'o', 'cam', 'bea', 'o', 'o'];
  return (
    <>
      <Spots r={R} />
      <W s={s} a={0} b={3}>
        <Lineup r={R} kinds={calm} pos={sw.pos} dy={sw.dy} />
        <Arrows r={R} i={1} j={4} start={L(s, 2, 0.15)} />
      </W>
      <W s={s} a={3} b={5}><Lineup r={R} kinds={['cam', 'ali', 'o', 'o', 'bea', 'o', 'o']} ring={{ 0: RED }} /></W>
      <W s={s} a={5}><Lineup r={R} kinds={['o', 'ali', 'o', 'o', 'bea', 'o', 'cam']} ring={{ 6: RED }} /></W>
      <Eq x={980} y={190} start={L(s, 1, 0.35)} tex="7 \times 6 \times 5 \times 4 \times 3 \times 2 \times 1 = 5040" size={48} />
      <Eq x={980} y={280} start={L(s, 2, 0.6)} tex="5040 \div 2 = 2520" size={56} />
      <Eq x={980} y={400} start={L(s, 4, 0.5)} tex="\text{left end: } 720 \div 2 = 360" size={50} color={RED} />
      <Eq x={980} y={485} start={L(s, 5, 0.3)} tex="\text{right end: } 360" size={50} color={RED} />
      <Eq x={980} y={570} start={L(s, 5, 0.7)} tex="360 + 360 = 720" size={56} color={RED} />
      <Eq x={980} y={690} start={L(s, 6, 0.4)} tex="2520 - 720 = 1800" size={64} color={OK} />
      <Mk x={1640} y={690} ok start={L(s, 6, 0.8)} />
      <W s={s} a={3} b={7}>
        <Lbl x={120} y={430} start={L(s, 3, 0.2)} color={RED} w={800} size={44}>Cam at an end: take these away</Lbl>
      </W>
      <W s={s} a={7}>
        <Box x={120} y={450} w={800} start={L(s, 7, 0.4)} color={C.violet} size={44}>Pick it when the banned spots are quick to count.</Box>
      </W>
    </>
  );
};

const Cc: React.FC<{ x: number; y: number; letter: string; val: string; start: number }> = ({ x, y, letter, val, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 560, boxSizing: 'border-box', ...fadeUp(f, start), background: C.card, borderRadius: 24, padding: '16px 30px', display: 'flex', alignItems: 'center', gap: 28, border: `8px solid ${RED}`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>{letter}</span>
      <span style={{ fontSize: 96, fontWeight: 900 }}>{val}</span>
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const M = MINI(900, 330);
  const R = MINI(900, 330);
  const f = useCurrentFrame();
  const sw = swap(f, L(s, 3, 0.55), 26, 1, 4, 60);
  const barW = 800;
  return (
    <>
      <W s={s} a={0} b={1}>
        <Cc x={258} y={160} letter="D" val="3600" start={2} />
        <Eq x={900} y={170} start={L(s, 0, 0.35)} tex="5 \times 720 = 3600" size={70} />
        <Spots r={M} start={L(s, 0, 0.5)} />
        <Lineup r={M} kinds={['o', 'bea', 'cam', 'o', 'ali', 'o', 'o']} start={L(s, 0, 0.5)} />
        <Mk x={1750} y={348} ok={false} start={L(s, 0, 0.7)} />
        <Lbl x={900} y={470} start={L(s, 0, 0.7)} color={RED} size={44}>Bea is left of Ali: rule broken</Lbl>
      </W>
      <W s={s} a={1} b={2}>
        <Cc x={258} y={160} letter="E" val="5040" start={2} />
        <Card x={900} y={180} w={760} start={L(s, 1, 0.3)} color={C.primary} size={46}>Ali left of Bea</Card>
        <Mk x={1700} y={190} ok={false} start={L(s, 1, 0.4)} />
        <Card x={900} y={330} w={760} start={L(s, 1, 0.5)} color={C.violet} size={46}>Cam not at an end</Card>
        <Mk x={1700} y={340} ok={false} start={L(s, 1, 0.6)} />
      </W>
      <W s={s} a={2} b={4}>
        <Cc x={258} y={160} letter="A" val="900" start={2} />
        <Eq x={900} y={170} start={L(s, 2, 0.4)} tex="3600 \div 2 \div 2 = 900" size={70} />
      </W>
      <W s={s} a={3} b={4}>
        <Mk x={1750} y={186} ok={false} start={L(s, 3, 0.15)} />
        <Spots r={R} start={L(s, 3, 0.35)} />
        <Lineup r={R} kinds={L7} pos={sw.pos} dy={sw.dy} start={L(s, 3, 0.35)} />
        <Arrows r={R} i={1} j={4} start={L(s, 3, 0.5)} />
        <Lbl x={900} y={560} start={L(s, 3, 0.6)} color={C.amber} size={48}>one rule, one half</Lbl>
      </W>
      <W s={s} a={4}>
        <Cc x={258} y={160} letter="C" val="2400" start={2} />
        <Eq x={900} y={170} start={L(s, 4, 0.3)} tex="\dfrac{2}{3} \times 3600 = 2400" size={64} />
        <div style={{ position: 'absolute', left: 900, top: 390, width: barW, height: 90, borderRadius: 14, background: '#e6e9f0', overflow: 'hidden', opacity: ease(f, L(s, 4, 0.2), 10) }}>
          <div style={{ width: (barW * 2) / 3 * ease(f, L(s, 4, 0.5), 18), height: '100%', background: f >= L(s, 5, 0.1) ? 'rgba(239,67,67,0.45)' : C.violet }} />
        </div>
        <Lbl x={900} y={490} start={L(s, 4, 0.2)} size={40} color={C.muted}>all 3600 lineups with Cam placed</Lbl>
      </W>
      <W s={s} a={5}>
        <div style={{ position: 'absolute', left: 900 + barW / 2 - 3, top: 375, width: 6, height: 115, background: C.ink, opacity: ease(f, L(s, 5, 0.2), 10) }} />
        <Lbl x={900} y={540} start={L(s, 5, 0.35)} color={OK} size={50}>good: exactly one half</Lbl>
        <Eq x={900} y={625} start={L(s, 5, 0.5)} tex="\dfrac{1}{2} \times 3600 = 1800" size={60} color={OK} />
      </W>
    </>
  );
};

const BOOKS: Kind[] = ['book', 'blue', 'dict', 'book', 'red', 'book'];
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R = BIG(6);
  return (
    <>
      <Spots r={R} cross={f < L(s, 1, 0) ? [0, 5] : []} crossAt={L(s, 0, 0.5)} />
      <Lineup r={R} kinds={BOOKS} book ring={{ 2: C.violet }} skip={f < L(s, 1, 0) ? [0, 5] : []} />
      <W s={s} a={0} b={1}>
        {[0, 5].map((i) => <Tok key={i} x={cx(R, i)} y={cy(R)} d={150} kind="dict" book start={L(s, 0, 0.5)} op={0.3} />)}
      </W>
      <Card x={360} y={170} w={760} start={L(s, 0, 0.2)} color={C.violet} size={46}>Dictionary: not at an end</Card>
      <Card x={1160} y={170} w={520} start={L(s, 1, 0.3)} color={C.blue} size={46}>Blue left of red</Card>
      <Lbl x={360} y={660} start={L(s, 0, 0.1)} color={C.muted} size={44} w={1200}>6 different books, 6 spots on a shelf</Lbl>
    </>
  );
};

const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <Box x={258} y={130} w={1060} start={2} size={42}><PQ v /></Box>
    <Countdown scene={s} seconds={5} x={1660} y={430} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R = BIG(6);
  const w0 = L(s, 0, 0.3);
  const dpos = f < L(s, 1, 0) ? walk(f, w0, 22, [1, 2, 3, 4]) : 2;
  const sw = swap(f, L(s, 2, 0.35), 26, 1, 4, 90);
  const legal = f >= L(s, 3, 0);
  return (
    <>
      <Spots r={R} cross={f < L(s, 1, 0) ? [0, 5] : []} crossAt={0} />
      <W s={s} a={0} b={1}><Tok x={cx(R, dpos)} y={cy(R)} d={150} kind="dict" book start={w0} /></W>
      <W s={s} a={1}>
        <Lineup r={R} kinds={BOOKS} book start={L(s, 1, 0.1)} pos={legal ? {} : sw.pos} dy={legal ? {} : sw.dy} />
        <Tok x={cx(R, 2)} y={cy(R)} d={150} kind="dict" book />
      </W>
      <W s={s} a={2} b={3}><Arrows r={R} i={1} j={4} start={L(s, 2, 0.3)} /></W>
      {!(f >= L(s, 2, 0) && f < L(s, 3, 0)) && <Eq x={360} y={640} start={L(s, 0, 0.7)} tex="6 - 2 = 4" color={C.violet} />}
      <W s={s} a={1} b={2}><Eq x={360} y={730} start={L(s, 1, 0.45)} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" /></W>
      <W s={s} a={2} b={3}><Eq x={360} y={730} start={L(s, 2, 0.6)} tex="120 \div 2 = 60" /></W>
      {f >= L(s, 3, 0) && f < L(s, 4, 0.4) && <Eq x={360} y={730} start={L(s, 3, 0.4)} tex="4 \times 60" />}
      <W s={s} a={4}>
        <Eq x={360} y={730} start={L(s, 4, 0.4)} tex="4 \times 60 = 240" color={OK} />
        <Answer x={1480} y={730} value="240" start={L(s, 4, 0.7)} chime={CHIME} />
        <Lbl x={1630} y={705} start={L(s, 4, 0.7)} color={OK} size={44} w={250}>orders</Lbl>
      </W>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R = BIG();
  const sw = swap(f, L(s, 1, 0.4), 28, 1, 4, 90);
  return (
    <>
      <Spots r={R} />
      <Lineup r={R} kinds={L7} pos={sw.pos} dy={sw.dy} ring={{ 2: f < L(s, 1, 0) ? C.amber : 'transparent' }} />
      <W s={s} a={0} b={1}><Card x={258} y={170} w={1100} start={L(s, 0, 0.2)} color={C.violet} size={50}>Place the one with banned spots first</Card></W>
      <W s={s} a={1}>
        <Card x={258} y={170} w={1100} start={L(s, 1, 0.1)} color={C.amber} size={50}>Ali left of Bea? Swap them: exactly half</Card>
        <Arrows r={R} i={1} j={4} start={L(s, 1, 0.35)} />
      </W>
      <SignOff start={L(s, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cam': Cam1,
  'sol1-swap': Swap1,
  'sol1-total': Total1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

/** Thumb: seven spots, red crosses on both ends, Cam looking at them. No Ali-Bea swap, no numbers. */
export const Thumb: React.FC = () => {
  const R: Row = { n: 7, x: 0, y: 190, s: 84, p: 92 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Anywhere</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>but <span style={{ color: RED }}>here!</span></span>]}>
      <div style={{ position: 'relative', width: 650, height: 420 }}>
        <Spots r={R} cross={ENDS} crossAt={-20} />
        <Tok x={325} y={80} d={170} kind="cam" />
      </div>
    </ThumbFrame>
  );
};
