import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-gift-cards-exactly-hundred';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const GREY = '#cfd4e2';
/** Colour of a card or block: smallest teal, middle purple, biggest amber (blue in the variant). */
const COL: Record<number, string> = { 2: C.primary, 3: VIO, 5: '#f5a524', 4: C.blue, 10: C.primary, 15: VIO, 25: '#f5a524', 20: C.primary, 30: VIO, 40: C.blue };

const toksOf = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Index just after a spoken phrase; a phrase that isn't there throws. */
const find = (s: Scene, i: number, phrase: string) => {
  const ws = WS(s, i), t = toksOf(phrase);
  for (let k = 0; k + t.length <= ws.length; k++) if (t.every((w, j) => ws[k + j][0] === w)) return k + t.length;
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Scene-relative frame where a spoken phrase starts in line i. */
const wf = (s: Scene, i: number, phrase: string) => s.lines[i].from + WS(s, i)[find(s, i, phrase) - toksOf(phrase).length][1];
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = after ? find(s, i, after) : 0;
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
type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const c = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.84), fontWeight: 800, color: c }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -20, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** One gift card, centred on its own box. */
const CardFace: React.FC<{ v: number; w: number; txt?: string; bg?: string }> = ({ v, w, txt, bg }) => {
  const h = w * 0.64;
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: w * 0.09, background: bg ?? COL[v], border: `${Math.max(4, w * 0.022)}px solid #fff`, boxSizing: 'border-box', boxShadow: '0 8px 22px rgba(30,40,80,0.20)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: Math.max(48, w * 0.32), fontWeight: 900 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h * 0.14, background: 'rgba(255,255,255,0.35)' }} />
      <span>{txt ?? `$${v}`}</span>
    </div>
  );
};
const GCard: React.FC<{ v: number; x: number; y: number; w?: number; start?: number; end?: number; rot?: number; txt?: string; flip?: [number, string] }> = ({ v, x, y, w = 240, start = -99, end = INF, rot = 0, txt, flip }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = flip ? ease(f, flip[0], 14) : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - w * 0.32, transform: `rotate(${rot}deg) scale(${Math.min(1.08, pop(f, start))}) scaleX(${flip ? Math.max(0.04, Math.abs(1 - 2 * p)) : 1})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <CardFace v={v} w={w} txt={flip && p > 0.5 ? flip[1] : txt} />
    </div>
  );
};
/** The goal: a dashed tag. */
const Goal: React.FC<{ x: number; y: number; txt: string; start?: number; end?: number; flip?: [number, string]; w?: number }> = ({ x, y, txt, start = -99, end = INF, flip, w = 270 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = flip ? ease(f, flip[0], 14) : 0;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 77, width: w, height: 154, boxSizing: 'border-box', border: `7px dashed ${INK}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))}) scaleX(${flip ? Math.max(0.04, Math.abs(1 - 2 * p)) : 1})` }}>{flip && p > 0.5 ? flip[1] : txt}</div>
  );
};

// ---------- block rows (true scale: an n-block is n units wide) ----------
/** [block size, how many, frame]. Blocks that go past the goal are red. */
type Run = [number, number, number];
const total = (runs: Run[]) => runs.reduce((a, [n, k]) => a + n * k, 0);
/** Adds the twos that fill the row to `goal`; throws if they can't. */
const fill = (goal: number, runs: Run[], t: number): Run[] => {
  const k = (goal - total(runs)) / 2;
  if (k < 0 || k % 1) throw new Error(`twos can't fill ${goal} after ${JSON.stringify(runs)}`);
  return k ? [...runs, [2, k, t]] : runs;
};
const BX = 1040;
const BlockRow: React.FC<{ runs: Run[]; goal: number; x?: number; y: number; u: number; h?: number; start: number; end?: number; size?: number }> = ({ runs, goal, x = BX, y, u, h = 72, start, end = INF, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let pos = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: -4, top: -4, width: goal * u + 8, height: h + 8, boxSizing: 'border-box', border: `4px solid ${GREY}`, borderRadius: 14, background: '#fff' }} />
      {runs.flatMap(([n, k, t], r) => Array.from({ length: k }, (_, i) => {
        const l = pos;
        pos += n;
        return <div key={`${r}-${i}`} style={{ position: 'absolute', left: l * u + 2, top: 0, width: n * u - 4, height: h, borderRadius: 10, background: pos > goal ? RED : COL[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: ease(f, t + i * 2, 6) }}>{n}</div>;
      }))}
    </div>
  );
};
/** The dashed "full" line with its number on top. */
const FullLine: React.FC<{ goal: number; u: number; start: number; end?: number; bottom?: number }> = ({ goal, u, start, end = INF, bottom = 660 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: BX + goal * u - 80, top: 124, width: 160, textAlign: 'center', fontSize: 52, lineHeight: '60px', fontWeight: 900 }}>{goal}</div>
      <div style={{ position: 'absolute', left: BX + goal * u, top: 186, height: bottom - 186, borderLeft: `6px dashed ${INK}` }} />
    </div>
  );
};
const RY = (i: number) => 206 + i * 92;
/** The sorted card's blocks alone, with "N left" in the gap; lies under the first full row, whose own first blocks are ready 20 frames early, so the change doesn't blink. */
const StartRow: React.FC<{ n: number; k: number; goal: number; u: number; start: number; tLeft: number; next: number }> = ({ n, k, goal, u, start, tLeft, next }) => (
  <>
    <BlockRow runs={k ? [[n, k, start]] : []} goal={goal} y={RY(0)} u={u} start={start} end={next + 20} />
    {k > 0 && <Label x={BX + ((goal + n * k) / 2) * u} y={RY(0) + 5} start={tLeft} end={next + 4} size={52}>{goal - n * k} left</Label>}
  </>
);

// ---------- the case table ----------
type Tok = [string, number];
type CaseRow = { key: Tok; left: Tok; picks: Tok[]; ways: number; until: number };
const CX = [145, 330, 565, 815];
const Table: React.FC<{ head: string[]; start: number; rows: CaseRow[]; rh: number; pulses?: number[] }> = ({ head, start, rows, rh, pulses = [] }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const cell = (key: string, cx: number, w: number, node: React.ReactNode, color = INK) => <div key={key} style={{ position: 'absolute', left: cx - w / 2, width: w, top: 0, height: rh - 10, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', color }}>{node}</div>;
  const tok = ([t, s]: Tok, sc = 1) => <span style={{ display: 'inline-block', opacity: ease(f, s, 6), transform: `scale(${(0.7 + 0.3 * Math.min(1.1, pop(f, s))) * sc})` }}>{t}</span>;
  return (
    <div style={{ opacity: ease(f, start, 10), fontSize: 52, fontWeight: 900 }}>
      {head.map((h, i) => <div key={h} style={{ position: 'absolute', left: CX[i] - 110, width: 220, top: 126, textAlign: 'center', fontSize: 48, lineHeight: '60px', fontWeight: 800, color: '#667085' }}>{h}</div>)}
      {rows.map((r, i) => {
        if (f < r.key[1]) return null;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: 196 + i * rh, opacity: ease(f, r.key[1], 6) }}>
            <div style={{ position: 'absolute', left: 60, top: 0, width: 860, height: rh - 10, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${f < r.until ? VIO : '#e3e6ee'}` }} />
            {cell('k', CX[0], 160, tok(r.key))}
            {cell('l', CX[1], 160, tok(r.left))}
            {cell('p', CX[2], 300, <span style={{ display: 'flex', gap: 14 }}>{r.picks.map((t, k) => <span key={k}>{tok([t[0] + (k < r.picks.length - 1 && f >= r.picks[k + 1][1] ? ',' : ''), t[1]])}</span>)}</span>)}
            {cell('w', CX[3], 160, tok([String(r.picks.length), r.ways], 1 + 0.35 * p), OK)}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1, m2 }) => {
  const f = useCurrentFrame();
  const mk = (on: number | undefined, c: string) => (on === undefined ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Gift cards come in $10, $15 and $25 values. How many {mk(m1, 'different combinations')} of cards are worth {mk(m2, 'exactly $100')}?
    </div>
  );
};
const VCard: React.FC<{ y: number; w: number; sz: number }> = ({ y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now the cards are worth $20, $30 and $40. How many different combinations are worth exactly $160?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pad?: number; gap?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pad = 28, gap = 22, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {['11', '12', '13', '14', '15'].map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        return (
          <div key={v} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: `8px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'gift'), h = wf(scene, 0, 'how');
  return (
    <>
      <Goal x={1500} y={470} txt="$100" w={380} start={wf(scene, 0, 'one hundred') + 2} />
      {[10, 15, 25].flatMap((v, r) => [0, 1, 2].map((k) => {
        const p = ease(f, g + 8 + r * 4, 26);
        return <GCard key={`${v}-${k}`} v={v} x={260 + k * (18 + 150 * p)} y={270 + r * 215} w={270} start={2 + r * 3} rot={(k - 1) * 9 * p} />;
      }))}
      <Label x={1500} y={600} start={h} size={150} color={VIO}>?</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 850 470 H 1220 M 1180 430 L 1225 470 L 1180 510" pathLength={1} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, h, 10)} />
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const [t10, t15, t25] = sq(scene, 1, 'ten fifteen twenty');
  return (
    <>
      <QCard y={130} w={1800} sz={58} m1={wf(scene, 2, 'different combinations')} m2={wf(scene, 2, 'exactly')} />
      <GCard v={10} x={260} y={490} w={300} start={t10} />
      <GCard v={15} x={620} y={490} w={300} start={t15} />
      <GCard v={25} x={980} y={490} w={300} start={t25} />
      <Label x={1240} y={440} start={wf(scene, 2, 'worth')} size={80}>→</Label>
      <Goal x={1520} y={490} txt="$100" w={330} start={wf(scene, 2, 'one hundred')} />
      <ChoiceRow x={60} y={680} size={62} pulses={sq(scene, 3, 'eleven twelve thirteen fourteen fifteen')} />
    </>
  );
};

/** The same two cards in both orders. */
const TwoHands: React.FC<{ y: number; t1: number; t2: number; end?: number }> = ({ y, t1, t2, end }) => (
  <>
    <GCard v={10} x={250} y={y} w={220} start={t1} end={end} />
    <GCard v={15} x={490} y={y} w={220} start={t1 + 4} end={end} />
    <GCard v={15} x={870} y={y} w={220} start={t2} end={end} />
    <GCard v={10} x={1110} y={y} w={220} start={t2 + 4} end={end} />
    <Label x={680} y={y - 60} start={t2} end={end} size={96}>=</Label>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const four = wf(scene, 1, 'four');
  const skip = wf(scene, 0, 'you may skip');
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={60} y={320} size={50} />
      <TwoHands y={540} t1={wf(scene, 0, 'how many')} t2={wf(scene, 0, 'not the order')} end={four} />
      <Chip x={1290} y={500} start={wf(scene, 0, 'order')} end={four} color={OK} size={54}>same</Chip>
      <div style={{ opacity: 0.4 }}><GCard v={25} x={250} y={740} w={220} start={skip} end={four} /></div>
      <Label x={400} y={705} center={false} start={wf(scene, 0, 'skip')} end={four} size={56}>0 of a kind is OK</Label>
      {[0, 1, 2, 3].map((k) => <GCard key={k} v={25} x={250 + k * 300} y={560} w={270} start={four + k * 6} />)}
      <Eq x={120} y={710} size={76} lastColor={OK} parts={[[T`4 \times \$25`, wf(scene, 1, 'twenty five')], [T`= \$100`, wf(scene, 1, 'one hundred')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1260} sz={52} />
    <ChoiceRow x={60} y={450} size={54} />
    {[10, 15, 25].map((v, i) => <GCard key={v} v={v} x={190 + i * 260} y={690} w={230} />)}
    <Label x={900} y={640} size={80} start={-20}>→</Label>
    <Goal x={1110} y={690} txt="$100" w={270} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const five = wf(scene, 0, 'multiples of five');
  const flips = sq(scene, 1, 'two three five twenty');
  const xs = [300, 660, 1020];
  const [b4, , b20] = sq(scene, 2, 'four fives twenty', 'since');
  const fit = wf(scene, 2, 'four of them fit');
  const th = wf(scene, 3, 'threes'), tw = wf(scene, 3, 'twos'), set = wf(scene, 3, 'number of twos');
  const x0 = 160, u = 80, y = 510;
  const big = wf(scene, 2, 'five');
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - big) / 30)));
  return (
    <>
      {[10, 15, 25].map((v, i) => (
        <div key={v} style={{ position: 'absolute', inset: 0, transformOrigin: `${xs[i]}px 250px`, transform: `scale(${v === 25 ? 1 + 0.12 * pulse : 1})` }}>
          <GCard v={v} x={xs[i]} y={250} w={280} flip={[flips[i] - 6, String(v / 5)]} />
        </div>
      ))}
      <Label x={1230} y={200} size={80} start={0}>→</Label>
      <Goal x={1520} y={250} w={330} txt="$100" flip={[flips[3] - 6, '20']} />
      {[...xs, 1520].map((x, i) => <Eq key={x} x={x} y={360} center size={64} color="#667085" parts={[[T`\div\, 5`, five + i * 4]]} />)}
      <BlockRow runs={[[5, 4, fit]]} goal={20} x={x0} y={y} u={u} h={110} size={64} start={at(scene, 2, 0.35)} end={L4} />
      <BlockRow runs={fill(20, [[5, 1, L4], [3, 3, th]], tw)} goal={20} x={x0} y={y} u={u} h={110} size={64} start={L4} />
      <Eq x={x0} y={700} size={68} parts={[[W('at most 4 fives:'), fit], [T`4 \times 5`, b4], [T`= 20`, b20]]} end={wf(scene, 3, 'once')} />
      <Chip x={x0 + 9.5 * u} y={690} center start={wf(scene, 3, 'pick')} color={VIO} size={54}>pick the threes</Chip>
      <Chip x={x0 + 17 * u} y={690} center start={set} color={C.primary} size={54}>twos are set</Chip>
    </>
  );
};

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const u = 32;
  const p0 = sq(scene, 1, 'zero two four six'), p1 = sq(scene, 3, 'one three five'), p2 = sq(scene, 4, 'zero two', 'ten');
  const [e8, e24] = sq(scene, 1, 'eight twenty'), e7 = wf(scene, 3, 'seven threes');
  const [e4, e12] = sq(scene, 4, 'four twelve');
  const [r3, l3, t3, , w3, r4] = sq(scene, 5, 'three five one three one four');
  const l4 = wf(scene, 5, 'nothing'), each = wf(scene, 5, 'one way');
  const toks = (n: number[], t: number[]): Tok[] => n.map((v, i) => [String(v), t[i]]);
  const rows: CaseRow[] = [
    { key: ['0', wf(scene, 0, 'no fives')], left: ['20', wf(scene, 0, 'twenty')], picks: toks([0, 2, 4, 6], p0), ways: wf(scene, 1, 'four ways'), until: L[2] },
    { key: ['1', wf(scene, 2, 'one five')], left: ['15', wf(scene, 2, 'fifteen')], picks: toks([1, 3, 5], p1), ways: wf(scene, 3, 'three ways'), until: L[4] },
    { key: ['2', wf(scene, 4, 'two fives')], left: ['10', wf(scene, 4, 'ten')], picks: toks([0, 2], p2), ways: wf(scene, 4, 'two ways'), until: L[5] },
    { key: ['3', r3], left: ['5', l3], picks: [['1', t3]], ways: each, until: L[6] },
    { key: ['4', r4], left: ['0', l4], picks: [['0', l4]], ways: each, until: L[6] },
  ];
  const sum = sq(scene, 6, 'four three two one one');
  const ans = wf(scene, 7, 'eleven');
  return (
    <>
      <Confetti x={1450} y={370} start={ans} seed={11} />
      <Table head={['fives', 'left', 'threes', 'ways']} start={0} rows={rows} rh={100} pulses={sum} />
      <FullLine goal={20} u={u} start={wf(scene, 0, 'twenty')} end={ans} bottom={f < L[1] || (f >= L[2] && f < L[3]) ? 292 : 660} />
      <Win to={L[1]}>
        <BlockRow runs={[]} goal={20} y={RY(0)} u={u} start={wf(scene, 0, 'twenty')} />
        <BlockRow runs={[[2, 10, wf(scene, 0, 'twos')]]} goal={20} y={RY(0)} u={u} start={wf(scene, 0, 'twos')} />
        <Label x={BX} y={360} center={false} start={wf(scene, 0, 'even numbers')} size={56} color={C.primary}>twos: always even</Label>
        <Label x={BX} y={460} center={false} start={wf(scene, 0, 'so we need')} size={56} color={VIO}>so threes: an even number</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        {[0, 2, 4, 6].map((n, i) => <BlockRow key={n} runs={fill(20, [[3, n, p0[i]]], p0[i] + 6)} goal={20} y={RY(i)} u={u} start={p0[i]} />)}
        <BlockRow runs={[[3, 8, e8]]} goal={20} y={RY(4)} u={u} start={e8} />
        <Eq x={BX} y={690} size={60} color={RED} parts={[[W('8 threes'), e8], [T`= 24,`, e24], [W('too much'), wf(scene, 1, 'too much')]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <BlockRow runs={[[5, 1, wf(scene, 2, 'one five')]]} goal={20} y={RY(0)} u={u} start={wf(scene, 2, 'one five')} />
        <Label x={BX + 12.5 * u} y={RY(0) + 5} start={wf(scene, 2, 'fifteen')} size={52}>15 left</Label>
        <Label x={BX} y={360} center={false} start={wf(scene, 2, "that's odd")} size={56}>15 is odd</Label>
        <Label x={BX} y={460} center={false} start={wf(scene, 2, 'so we need')} size={56} color={VIO}>so threes: an odd number</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        {[1, 3, 5].map((n, i) => <BlockRow key={n} runs={fill(20, [[5, 1, p1[i]], [3, n, p1[i] + 4]], p1[i] + 8)} goal={20} y={RY(i)} u={u} start={p1[i]} />)}
        <BlockRow runs={[[5, 1, e7], [3, 7, e7]]} goal={20} y={RY(3)} u={u} start={e7} />
        <Eq x={BX} y={690} size={60} color={RED} parts={[[W('7 threes:'), e7], [W('too much'), wf(scene, 3, 'too much')]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <StartRow n={5} k={2} goal={20} u={u} start={rows[2].key[1]} tLeft={rows[2].left[1]} next={p2[0]} />
        {[0, 2].map((n, i) => <BlockRow key={n} runs={fill(20, [[5, 2, p2[i] - (i ? 0 : 20)], [3, n, p2[i] + 4]], p2[i] + 8)} goal={20} y={RY(i)} u={u} start={p2[i]} />)}
        <BlockRow runs={[[5, 2, e4], [3, 4, e4]]} goal={20} y={RY(2)} u={u} start={e4} />
        <Eq x={BX} y={690} size={60} color={RED} parts={[[W('4 threes'), e4], [T`= 12,`, e12], [W('too much'), wf(scene, 4, 'too much')]]} />
      </Win>
      <Win from={L[5]} to={ans}>
        <BlockRow runs={fill(20, [[5, 3, r3], [3, 1, t3]], w3)} goal={20} y={RY(0)} u={u} start={r3} />
        <BlockRow runs={[[5, 4, r4]]} goal={20} y={RY(1)} u={u} start={r4} />
      </Win>
      <Eq x={90} y={730} size={72} lastColor={OK} parts={[['4', sum[0]], ['+\\,3', sum[1]], ['+\\,2', sum[2]], ['+\\,1', sum[3]], ['+\\,1', sum[4]], ['=', wf(scene, 6, 'is')], ['11', ans]]} />
      <Badge x={1450} y={370} value="11" start={ans} />
      <ChoiceRow x={975} y={620} size={50} pad={16} gap={12} start={ans + 14} greenAt={wf(scene, 8, 'choice a')} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const u = 32;
  const picks = [sq(scene, 2, 'zero two four'), sq(scene, 3, 'one three', 'left'), sq(scene, 4, 'zero two', 'fourteen')];
  const vals = [[0, 2, 4], [1, 3], [0, 2]];
  const k6 = sq(scene, 5, 'three four five six'), l6 = sq(scene, 5, 'eleven eight five two', 'leave');
  const one = wf(scene, 6, 'one five'), none = wf(scene, 6, 'none'), each = wf(scene, 6, 'one way'), four = wf(scene, 6, 'four ways');
  const row = (i: number, key: number, left: string): CaseRow => ({ key: [String(i), key], left: [String(20 - 3 * i), wf(scene, i + 2, left)], picks: vals[i].map((v, k): Tok => [String(v), picks[i][k]]), ways: wf(scene, i + 2, ['three ways', 'two ways', 'two ways'][i]), until: L[i + 3] });
  const rows: CaseRow[] = [
    row(0, wf(scene, 2, 'no threes'), 'twenty'), row(1, wf(scene, 3, 'one three'), 'seventeen'), row(2, wf(scene, 4, 'two threes'), 'fourteen'),
    ...[3, 4, 5, 6].map((n, i): CaseRow => { const left = 20 - 3 * n; return { key: [String(n), k6[i]], left: [String(left), l6[i]], picks: [left % 2 ? ['1', one] : ['0', none]], ways: each, until: L[7] }; }),
  ];
  const sum = sq(scene, 7, 'three two two four', 'much');
  const seven = wf(scene, 7, 'seven');
  const ans = wf(scene, 7, 'eleven');
  return (
    <>
      <Confetti x={1450} y={560} start={ans} seed={5} />
      <Table head={['threes', 'left', 'fives', 'ways']} start={wf(scene, 0, 'threes')} rows={rows} rh={79} pulses={sum.slice(0, 3)} />
      <FullLine goal={20} u={u} start={L[2]} end={ans} bottom={f < picks[0][0] ? 292 : 660} />
      <Win to={L[2]}>
        <Eq x={BX} y={200} size={60} parts={[[W('first:'), wf(scene, 0, 'threes')], [<CardBlock key="3" n={3} />, wf(scene, 0, 'threes')]]} />
        <Eq x={BX} y={320} size={60} parts={[[W('then:'), wf(scene, 0, 'fives')], [<CardBlock key="5" n={5} />, wf(scene, 0, 'fives')], [<CardBlock key="2" n={2} />, wf(scene, 0, 'twos')]]} />
      </Win>
      <Win to={picks[0][0]}>
        <Eq x={BX} y={480} size={58} lastColor="#b8730a" parts={[[W('even left'), wf(scene, 1, 'even amount')], [W('→ even number of fives'), wf(scene, 1, 'even number')]]} />
        <Eq x={BX} y={590} size={58} lastColor="#b8730a" parts={[[W('odd left'), wf(scene, 1, 'odd amount')], [W('→ odd number of fives'), wf(scene, 1, 'odd number')]]} />
      </Win>
      {vals.map((v, i) => (
        <Win key={i} from={L[i + 2]} to={L[i + 3]}>
          <StartRow n={3} k={i} goal={20} u={u} start={rows[i].key[1]} tLeft={rows[i].left[1]} next={picks[i][0]} />
          {v.map((n, k) => <BlockRow key={n} runs={fill(20, [[3, i, picks[i][k] - (k ? 0 : 20)], [5, n, picks[i][k] + 4]], picks[i][k] + 8)} goal={20} y={RY(k)} u={u} start={picks[i][k]} />)}
        </Win>
      ))}
      <Win from={L[5]} to={L[7]}>
        {[3, 4, 5, 6].map((n, i) => { const odd = (20 - 3 * n) % 2; return <BlockRow key={n} runs={fill(20, [[3, n, k6[i]], [5, odd, one]], (odd ? one : none) + 8)} goal={20} y={RY(i)} u={u} start={k6[i]} />; })}
      </Win>
      <Win from={L[7]} to={ans}>
        <BlockRow runs={[[3, 7, seven]]} goal={20} y={RY(0)} u={u} start={seven} />
        <Label x={BX} y={RY(1) + 20} center={false} size={56} color={RED} start={wf(scene, 7, 'too much')}>7 threes: too much</Label>
      </Win>
      {f >= four && (
        <div style={{ opacity: ease(f, four, 8) }}>
          <div style={{ position: 'absolute', left: 930, top: 196 + 3 * 79, width: 22, height: 4 * 79 - 10, boxSizing: 'border-box', border: `6px solid ${OK}`, borderLeft: 'none', borderRadius: '0 14px 14px 0' }} />
          <div style={{ position: 'absolute', left: 966, top: 196 + 5 * 79 - 40, fontSize: 60, lineHeight: '70px', fontWeight: 900, color: OK }}>4</div>
        </div>
      )}
      <Eq x={90} y={762} size={64} lastColor={OK} parts={[['3', sum[0]], ['+\\,2', sum[1]], ['+\\,2', sum[2]], ['+\\,4', sum[3]], ['=', wf(scene, 7, 'is eleven')], ['11', ans]]} />
      <Badge x={1450} y={450} value="11" start={ans} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};
const CardBlock: React.FC<{ n: number }> = ({ n }) => <span style={{ display: 'flex', width: n * 40, height: 80, borderRadius: 12, background: COL[n], color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>{n}</span>;

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const g = sq(scene, 0, 'five four three two one', 'pattern');
  const r = sq(scene, 1, 'four three two one one');
  const [b, c, d] = sq(scene, 2, 'b c d'), [n12, n13, n14] = sq(scene, 2, 'twelve thirteen fourteen');
  const out = wf(scene, 3, 'a repeat'), hand = wf(scene, 3, 'the same cards');
  const strike = at(scene, 1);
  const letter = (x: number, l: string, v: string, a: number, t: number) => (
    <Win key={l} from={a}>
      <div style={{ position: 'absolute', left: x, top: 190, width: 300, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900 }}>
        <span style={{ color: RED }}>{l}</span><span style={{ opacity: ease(f, t, 6) }}>{v}</span>
      </div>
    </Win>
  );
  return (
    <>
      <Win to={L3}>
        {letter(120, 'E', '15', wf(scene, 0, 'choice e'), wf(scene, 0, 'fifteen'))}
        <Label x={500} y={180} center={false} start={wf(scene, 0, 'guessed')} size={56} color={RED}>a guessed pattern</Label>
        <Eq x={500} y={265} size={84} parts={[['5', g[0]], ['+\\,4', g[1]], ['+\\,3', g[2]], ['+\\,2', g[3]], ['+\\,1', g[4]]]} />
        <div style={{ position: 'absolute', left: 490, top: 322, width: 712 * ease(f, strike, 14), height: 10, borderRadius: 5, background: RED }} />
        <Label x={500} y={480} center={false} start={wf(scene, 1, 'the real counts')} size={56} color="#15914a">the real counts</Label>
        <Eq x={500} y={565} size={84} color="#15914a" parts={[['4', r[0]], ['+\\,3', r[1]], ['+\\,2', r[2]], ['+\\,1', r[3]], ['+\\,1', r[4]]]} />
        <Chip x={500} y={715} start={wf(scene, 1, 'and one')} color={VIO} size={56}>check every case</Chip>
      </Win>
      <Win from={L3} to={out}>
        {letter(290, 'B', '12', b, n12)}{letter(810, 'C', '13', c, n13)}{letter(1330, 'D', '14', d, n14)}
        <Label x={960} y={400} start={wf(scene, 2, 'too many')} size={72} color={RED}>too many</Label>
        <Chip x={560} y={570} center soft start={wf(scene, 2, 'both')} color={INK} size={56}>by fives</Chip>
        <Chip x={1360} y={570} center soft start={wf(scene, 2, 'both')} color={INK} size={56}>by threes</Chip>
        <Label x={960} y={575} start={wf(scene, 2, 'both')} size={56}>both lists</Label>
        <Label x={560} y={690} start={wf(scene, 2, 'eleven')} size={90} color={OK}>11</Label>
        <Label x={1360} y={690} start={wf(scene, 2, 'eleven')} size={90} color={OK}>11</Label>
      </Win>
      <Win from={out}>
        <Label x={960} y={170} start={out} size={72} color={RED}>Look for a repeat</Label>
        <div style={{ position: 'absolute', inset: 0, transform: 'translateX(280px)' }}>
          <TwoHands y={440} t1={hand} t2={wf(scene, 3, 'in a new order')} />
        </div>
        <Chip x={960} y={640} center start={wf(scene, 3, 'one combination')} color={OK} size={68}>1 combination</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'twenty thirty forty');
  return (
    <>
      <VCard y={150} w={1800} sz={60} />
      {[20, 30, 40].map((v, i) => <GCard key={v} v={v} x={260 + i * 360} y={590} w={300} start={t[i]} />)}
      <Label x={1240} y={540} start={wf(scene, 1, 'worth')} size={80}>→</Label>
      <Goal x={1520} y={590} w={330} txt="$160" start={wf(scene, 1, 'one hundred')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={170} w={1260} sz={54} />
    {[20, 30, 40].map((v, i) => <GCard key={v} v={v} x={190 + i * 260} y={620} w={230} />)}
    <Label x={900} y={570} size={80} start={-20}>→</Label>
    <Goal x={1110} y={620} txt="$160" w={270} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const u = 40, G = 16;
  const flips = sq(scene, 0, 'two three four sixteen');
  const tens = wf(scene, 0, 'tens');
  const picks = [sq(scene, 2, 'zero two four'), sq(scene, 3, 'zero two four'), sq(scene, 4, 'zero two')];
  const vals = [[0, 2, 4], [0, 2, 4], [0, 2]];
  const [e6, e18] = sq(scene, 2, 'six eighteen');
  const [r3, l3, w3, , r4] = sq(scene, 5, 'three four two twos four');
  const l4 = wf(scene, 5, 'nothing'), each = wf(scene, 5, 'one way');
  const row = (i: number, key: string, left: string, ways: string): CaseRow => ({ key: [String(i), wf(scene, i + 2, key)], left: [String(G - 4 * i), wf(scene, i + 2, left)], picks: vals[i].map((v, k): Tok => [String(v), picks[i][k]]), ways: wf(scene, i + 2, ways), until: L[i + 3] });
  const rows: CaseRow[] = [
    row(0, 'no fours', 'sixteen', 'three ways'), row(1, 'one four', 'twelve', 'three ways'), row(2, 'two fours', 'eight', 'two ways'),
    { key: ['3', r3], left: ['4', l3], picks: [['0', w3]], ways: each, until: L[6] },
    { key: ['4', r4], left: ['0', l4], picks: [['0', l4]], ways: each, until: L[6] },
  ];
  const sum = sq(scene, 6, 'three three two one one');
  const ans = wf(scene, 7, 'ten');
  const xs = [300, 660, 1020];
  return (
    <>
      <Confetti x={1450} y={420} start={ans} seed={9} />
      <Win to={L[1]}>
        {[20, 30, 40].map((v, i) => <GCard key={v} v={v} x={xs[i]} y={330} w={280} flip={[flips[i] - 6, String(v / 10)]} />)}
        <Label x={1230} y={280} size={80} start={0}>→</Label>
        <Goal x={1520} y={330} w={330} txt="$160" flip={[flips[3] - 6, '16']} />
        {[...xs, 1520].map((x, i) => <Eq key={x} x={x} y={450} center size={64} color="#667085" parts={[[T`\div\, 10`, tens + i * 4]]} />)}
      </Win>
      <Chip x={960} y={640} center start={wf(scene, 0, 'sort by')} end={L[1] + 30} color={C.blue} size={60}>sort by the fours</Chip>
      <Table head={['fours', 'left', 'threes', 'ways']} start={L[1]} rows={rows} rh={100} pulses={sum} />
      <Win from={L[1]} to={L[2]}>
        <Eq x={BX} y={240} size={64} parts={[[<CardBlock key="2" n={2} />, wf(scene, 1, 'twos')], [<CardBlock key="4" n={4} />, wf(scene, 1, 'fours')], [W('always even'), wf(scene, 1, 'even numbers')]]} />
      </Win>
      <Win from={L[1]} to={picks[0][0]}>
        <Eq x={BX} y={390} size={64} parts={[[W('number of'), wf(scene, 1, 'number of threes')], [<CardBlock key="3" n={3} />, wf(scene, 1, 'number of threes')], [W('→ even'), wf(scene, 1, 'even every')]]} />
      </Win>
      <FullLine goal={G} u={u} start={L[2]} end={ans} bottom={f < picks[0][0] ? 292 : 660} />
      {vals.map((v, i) => (
        <Win key={i} from={L[i + 2]} to={L[i + 3]}>
          <StartRow n={4} k={i} goal={G} u={u} start={rows[i].key[1]} tLeft={rows[i].left[1]} next={picks[i][0]} />
          {v.map((n, k) => <BlockRow key={n} runs={fill(G, [[4, i, picks[i][k] - (k ? 0 : 20)], [3, n, picks[i][k] + 4]], picks[i][k] + 8)} goal={G} y={RY(k)} u={u} start={picks[i][k]} />)}
        </Win>
      ))}
      <Win from={L[2]} to={L[3]}>
        <BlockRow runs={[[3, 6, e6]]} goal={G} y={RY(3)} u={u} start={e6} />
        <Eq x={BX} y={690} size={60} color={RED} parts={[[W('6 threes'), e6], [T`= 18,`, e18], [W('too much'), wf(scene, 2, 'too much')]]} />
      </Win>
      <Win from={L[5]} to={ans}>
        <BlockRow runs={fill(G, [[4, 3, r3]], w3)} goal={G} y={RY(0)} u={u} start={r3} />
        <BlockRow runs={[[4, 4, r4]]} goal={G} y={RY(1)} u={u} start={r4} />
      </Win>
      <Eq x={90} y={730} size={72} lastColor={OK} parts={[['3', sum[0]], ['+\\,3', sum[1]], ['+\\,2', sum[2]], ['+\\,1', sum[3]], ['+\\,1', sum[4]], ['=', wf(scene, 6, 'is')], ['10', ans]]} />
      <Badge x={1450} y={420} value="10" start={ans} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tile = (x: number, start: number, title: string, kids: React.ReactNode) => (
    <Win from={start}>
      <div style={{ position: 'absolute', left: x, top: 210, width: 860, height: 520, boxSizing: 'border-box', background: '#fff', borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '40px 30px', textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.25 }}>{title}</div>
      {kids}
    </Win>
  );
  const d = wf(scene, 0, 'divide'), g = wf(scene, 0, 'case by case');
  return (
    <>
      {tile(80, d, 'Divide by the common factor', <>
        {[10, 15, 25].map((v, i) => <GCard key={v} v={v} x={250 + i * 260} y={490} w={220} start={d + 4} flip={[wf(scene, 0, 'factor'), String(v / 5)]} />)}
        <Eq x={510} y={600} center size={72} parts={[[T`\div\, 5`, wf(scene, 0, 'common')]]} />
      </>)}
      {tile(980, g, 'Biggest card first', <>
        {[1, 2, 3].map((k, i) => <BlockRow key={k} runs={[[5, k, g + 6 + i * 8]]} goal={20} x={1090} y={370 + i * 110} u={32} start={g + 4} />)}
      </>)}
      <SignOff start={at(scene, 1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-shrink': Shrink, 'sol1-list': List, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Three fanned gift cards and a goal tag with a "?". No list, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Make', 'Exactly', <span key="r" style={{ color: RED }}>$100</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      {[[10, 0, 100, -10], [15, 209, 70, 0], [25, 418, 100, 10]].map(([v, x, y, r]) => (
        <div key={v} style={{ position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)` }}><CardFace v={v} w={222} /></div>
      ))}
      <div style={{ position: 'absolute', left: 170, top: 370, width: 300, height: 220, boxSizing: 'border-box', border: `10px dashed ${INK}`, borderRadius: 32, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: VIO }}>?</div>
    </div>
  </ThumbFrame>
);
