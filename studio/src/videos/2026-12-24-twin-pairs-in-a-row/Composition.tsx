import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-twin-pairs-in-a-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const RED = C.red;
const GOOD = C.green;
const GREY = '#6f7787';
const TEAL = '#0b7f8a';
const VALS = ['144', '192', '240', '288', '480'];
/** Pair look by first letter: line, tint, dark text. */
const PAIR: Record<string, { s: string; f: string; ink: string }> = {
  A: { s: '#f59e0b', f: '#fdeccb', ink: '#b45309' },
  B: { s: '#3b82f6', f: '#dbe8fe', ink: '#1d4ed8' },
  C: { s: '#7b61ff', f: '#e4dfff', ink: '#5b3fd6' },
  D: { s: '#9aa1b0', f: '#eceef3', ink: '#5d6575' },
};
const NAMES = ['Ann', 'Amy', 'Ben', 'Bob', 'Cal', 'Cam'];

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = count from the phrase's n-th word. Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let k = -1;
  return words.split(' ').map((w) => {
    k = ws.findIndex(([v], j) => j > k && v === w);
    if (k < 0) throw new Error(`word "${w}" of "${words}" not in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k][1];
  });
};
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 16);
};
const bump = (f: number, s: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- kids ----------
const Over: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const HAIR: Record<string, React.ReactNode> = {
  A: <><circle cx={-43} cy={-28} r={15} /><circle cx={43} cy={-28} r={15} /><path d="M -36 -32 A 36 36 0 0 1 36 -32 Q 20 -52 0 -50 Q -20 -52 -36 -32 Z" /></>,
  B: <path d="M -37 -34 L -36 -60 L -22 -58 L -12 -78 L 2 -62 L 16 -78 L 22 -58 L 36 -60 L 37 -34 Q 0 -60 -37 -34 Z" />,
  C: <>{[[-33, -44], [-20, -60], [0, -66], [20, -60], [33, -44]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={15} />)}</>,
  D: <path d="M -36 -46 A 36 36 0 0 1 36 -46 L 56 -46 L 56 -38 L -36 -38 Z" />,
};
/** One kid, centred on (x, y): head and hair (top y − 80), name tag (y + 6 … y + 68). `body` = a tall shirt without a name. */
const Kid: React.FC<{ x: number; y: number; n: string; s?: number; o?: number; name?: number; body?: number }> = ({ x, y, n, s = 1, o = 1, name = 1, body }) => {
  if (o <= 0) return null;
  const p = PAIR[n[0]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle cy={-32} r={34} fill="#f7d7b8" stroke={p.ink} strokeWidth={4} />
      <g fill={p.ink}>{HAIR[n[0]]}</g>
      <circle cx={-12} cy={-28} r={4.5} fill={C.ink} />
      <circle cx={12} cy={-28} r={4.5} fill={C.ink} />
      <path d="M -11 -16 Q 0 -5 11 -16" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <rect x={-63} y={6} width={126} height={body ?? 62} rx={18} fill={body ? p.s : p.f} stroke={body ? p.ink : p.s} strokeWidth={6} />
      {!body && <text y={54} textAnchor="middle" fontFamily={NUNITO} fontSize={48} fontWeight={900} fill={C.ink} opacity={name}>{n}</text>}
    </g>
  );
};

const KW = 136;
const GAP = 22;
const PITCH = KW + GAP;
/** Centre of spot i in a row of n. */
const SX = (i: number, n = 6) => 960 + (i - (n - 1) / 2) * PITCH;
const Slot: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => <rect x={x - 73} y={y - 86} width={146} height={166} rx={24} fill={C.card} stroke="#cfd4e0" strokeWidth={5} strokeDasharray="14 10" opacity={o} />;
const XMark: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 60, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = s * 0.4;
  return <path transform={`translate(${cx} ${cy}) scale(${pop(f, start)})`} d={`M ${-h} ${-h} L ${h} ${h} M ${h} ${-h} L ${-h} ${h}`} stroke={RED} strokeWidth={s * 0.18} strokeLinecap="round" />;
};
/** Red bracket under two neighbours. */
const Brk: React.FC<{ a: number; b: number; y: number; start: number }> = ({ a, b, y, start }) => {
  const f = useCurrentFrame();
  return <path d={`M ${a} ${y} v 20 H ${b} v -20`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 6)} />;
};
const Num: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <text transform={`translate(${x} ${y}) scale(${pop(f, start)})`} textAnchor="middle" fontFamily={NUNITO} fontSize={64} fontWeight={900} fill={TEAL}>{children}</text>;
};

/** "Cal Ann+Amy Bob": a row centred on x 960; "+" = one glued block. `touch` brackets twins side by side, `count` numbers the pieces, `flip` swaps a block (and back). */
const Line: React.FC<{ seq: string; y: number; start?: number; step?: number; touch?: Record<string, number>; count?: number; glueAt?: number; flip?: Record<string, number[]> }> = ({ seq, y, start = -99, step = 0, touch, count, glueAt = -99, flip }) => {
  const f = useCurrentFrame();
  const n = seq.split(/[ +]/).length;
  let k = 0;
  const ps = seq.split(' ').map((t) => {
    const ks = t.split('+');
    const cx = (SX(k, n) + SX(k + ks.length - 1, n)) / 2;
    k += ks.length;
    return { ks, cx };
  });
  const g = ease(f, glueAt, 10);
  return (
    <g>
      {ps.map(({ ks, cx }, i) => {
        const pr = PAIR[ks[0][0]];
        const e = ease(f, start + step * i, 9);
        const [t1, t2] = flip?.[ks[0][0]] ?? [];
        const p = (t1 === undefined ? 0 : ease(f, t1, 20)) - (t2 === undefined ? 0 : ease(f, t2, 20));
        const d = lerp(PITCH, KW, g) / 2;
        const hop = Math.sin(Math.PI * p) * 40;
        return (
          <g key={i} opacity={e} transform={`translate(0 ${(1 - e) * -30})`}>
            {ks.length === 1 ? <Kid x={cx} y={y} n={ks[0]} /> : (
              <>
                <rect x={cx - 150} y={y - 90} width={300} height={172} rx={34} fill={pr.f} stroke={pr.ink} strokeWidth={8} opacity={g} />
                <Kid x={cx - d + 2 * d * p} y={y - hop} n={ks[0]} />
                <Kid x={cx + d - 2 * d * p} y={y + hop} n={ks[1]} />
              </>
            )}
            {count !== undefined && <Num x={cx} y={y + 140} start={count + 5 * i}>{i + 1}</Num>}
          </g>
        );
      })}
      {touch && ps.map(({ ks, cx }, i) => {
        const nx = ps[i + 1];
        const s = touch[ks[0][0]];
        return nx && s !== undefined && nx.ks[0][0] === ks[0][0] ? <Brk key={`t${i}`} a={cx} b={nx.cx} y={y + 82} start={s} /> : null;
      })}
    </g>
  );
};
/** The kids in pairs, before they line up (index 6 = Dan). */
const gx = (i: number, x0: number) => x0 + 70 + i * 140 + Math.floor(i / 2) * 60;

// ---------- maths and labels ----------
type Part = [tex: string, start: number, color?: string, box?: boolean];
/** KaTeX parts on one line, each fading in when it is spoken; a leading operator gets `{}` so KaTeX spaces it on both sides. */
const Eq: React.FC<{ x: number; y: number; size?: number; o?: number; gap?: number; center?: boolean; parts: Part[] }> = ({ x, y, size = 60, o = 1, gap = 0, center, parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 2 * x : undefined, justifyContent: center ? 'center' : undefined, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([tex, s, color, box], i) => (
        <div key={i} style={{ ...fadeUp(f, s, 9), ...(box && { border: `6px solid ${GOOD}`, borderRadius: 22, padding: '4px 24px', marginLeft: gap ? 0 : 18, background: '#fff' }) }}><Tex tex={/^(\\times|[-+=]) /.test(tex) ? `{}${tex}` : tex} size={size} color={color} /></div>
      ))}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at }) => <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>;

/** Answer choices A–E. `ok` = [index, frame] turns green. */
const ChRow: React.FC<{ x: number; y: number; w?: number; gap?: number; pulse?: number[]; ok?: [number, number] }> = ({ x, y, w = 210, gap = 18, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const good = ok && ok[0] === i && f >= ok[1];
        const p = pulse ? bump(f, pulse[i]) : 0;
        return (
          <div key={v} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 92, boxSizing: 'border-box', borderRadius: 20, background: good ? '#e8f9ee' : C.card, border: `5px solid ${good ? GOOD : p > 0.01 ? C.violet : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 54, fontWeight: 900, transform: `scale(${1 + 0.08 * p + (good ? 0.08 * pop(f, ok![1]) : 0)})` }}>
            <span style={{ color: good ? GOOD : GREY, fontSize: 48 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </>
  );
};
/** A glued pair as a small name pill. */
const PP: React.FC<{ l: string }> = ({ l }) => <span style={{ display: 'inline-block', background: PAIR[l].f, border: `6px solid ${PAIR[l].ink}`, color: PAIR[l].ink, borderRadius: 26, padding: '6px 18px', fontSize: 50, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{NAMES.filter((n) => n[0] === l).join(' ')}</span>;
/** Children centred on x, popping in. */
const At: React.FC<{ x: number; y: number; start: number; o?: number; children: React.ReactNode }> = ({ x, y, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center', gap: 14, opacity: ease(f, start, 8) * o, transform: `scale(${pop(f, start)})` }}>{children}</div>;
};
const PROMPT = 'Three pairs of twins stand in a row. No one may stand next to their own twin. How many orders are possible?';

// =====================================================================================
const Corners: React.FC<{ x: number; y: number; w: number; h: number; sw?: number; c?: string }> = ({ x, y, w, h, sw = 10, c = GREY }) => {
  const k = 70;
  return <path d={`M ${x} ${y + k} V ${y} H ${x + k} M ${x + w - k} ${y} H ${x + w} V ${y + k} M ${x + w} ${y + h - k} V ${y + h} H ${x + w - k} M ${x + k} ${y + h} H ${x} V ${y + h - k}`} stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const order = ['Ann', 'Ben', 'Cal', 'Cam', 'Bob', 'Amy'];
  const X = (i: number) => 960 + (i - 2.5) * 228;
  const [tw, photo, hit, own] = [wf(scene, 0, 'pairs'), wf(scene, 0, 'one photo'), wf(scene, 0, 'nobody'), wf(scene, 0, 'own twin')];
  const p = ease(f, own, 22); // Cam and Bob trade places
  return (
    <Over>
      <g transform={`translate(960 470) scale(${1 + 0.05 * bump(f, photo, 20)}) translate(-960 -470)`}><Corners x={210} y={180} w={1500} h={580} /></g>
      {order.map((n, i) => {
        const x = i === 3 ? lerp(X(3), X(4), p) : i === 4 ? lerp(X(4), X(3), p) : X(i);
        const dy = i === 3 ? -122 * Math.sin(Math.PI * p) : i === 4 ? 122 * Math.sin(Math.PI * p) : 0;
        return <Kid key={n} x={x} y={470 + dy + (1 - ease(f, i * 3 - 8, 12)) * 60} n={n} s={1.55 + 0.16 * bump(f, tw + 10 * 'ABC'.indexOf(n[0]), 20)} name={0} o={ease(f, i * 3 - 8, 8)} />;
      })}
      {f < own + 8 && (
        <g opacity={1 - ease(f, own, 8)}>
          <Brk a={X(2)} b={X(3)} y={600} start={hit} />
          <XMark cx={(X(2) + X(3)) / 2} cy={685} s={100} start={hit + 4} />
        </g>
      )}
    </Over>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wf(scene, 1, 'three pairs');
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 100, top: 135, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '26px 42px', fontSize: 54, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Three pairs of twins stand in a row. <Mark on={wf(scene, 2, 'no one')}>No one may stand next to their own twin.</Mark> <Mark on={wf(scene, 2, 'how many')}>How many orders are possible?</Mark>
      </div>
      <Over>{NAMES.map((n, i) => <Kid key={n} x={gx(i, 480)} y={520} n={n} name={0} s={1 + 0.14 * bump(f, tw + 8 * Math.floor(i / 2))} />)}</Over>
      <ChRow x={345} y={690} w={230} gap={20} pulse={['a', 'b', 'c', 'd', 'e'].map((c) => wf(scene, 3, `choice ${c}`))} />
    </AbsoluteFill>
  );
};

const NameRow: React.FC<{ s: string }> = ({ s }) => <>{s.split(' ').map((n) => <span key={n} style={{ color: PAIR[n[0]].ink }}>{n}</span>)}</>;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const order = ['Ann', 'Ben', 'Cal', 'Amy', 'Bob', 'Cam'];
  const at = sq(scene, 0, 'ann amy ben bob cal cam');
  const p = ease(f, L(scene, 1), 22);
  const sw = ease(f, wf(scene, 1, 'trade places'), 28);
  const wasAt = wf(scene, 1, 'if ann');
  const now = wf(scene, 1, 'a new', 1);
  return (
    <AbsoluteFill>
      <Text x={100} y={125} w={1720} size={54} weight={800}>{PROMPT}</Text>
      <Over>
        {NAMES.map((n, i) => {
          const j = order.indexOf(n);
          const to = n === 'Ann' ? lerp(SX(0), SX(3), sw) : n === 'Amy' ? lerp(SX(3), SX(0), sw) : SX(j);
          const hop = n === 'Ann' ? -66 : n === 'Amy' ? 66 : 0;
          return <Kid key={n} x={lerp(gx(i, 480), to, p)} y={395 + hop * Math.sin(Math.PI * sw)} n={n} name={ease(f, at[i], 6)} s={1 + 0.14 * bump(f, at[i])} />;
        })}
      </Over>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 535, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <div style={{ display: 'flex', gap: 16, opacity: ease(f, wasAt, 8) }}><NameRow s="Ann Ben Cal Amy Bob Cam" /></div>
        <div style={{ color: RED, fontSize: 72, lineHeight: 1, opacity: ease(f, now, 8) }}>≠</div>
        <div style={{ display: 'flex', gap: 16, opacity: ease(f, now, 8) }}><NameRow s="Amy Ben Cal Ann Bob Cam" /></div>
      </div>
      <ChRow x={100} y={690} w={226} gap={18} />
      <Pill x={1400} y={700} color={C.violet} style={{ fontSize: 54, whiteSpace: 'nowrap', opacity: ease(f, now, 8), transform: `scale(${pop(f, now)})` }}>NEW order</Pill>
    </AbsoluteFill>
  );
};

const VPROMPT = 'Three pairs of twins and their friend Dan stand in a row. No one may stand next to their own twin. How many orders are possible?';
const NoTwin: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = -99 }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={240} align="center" size={48} weight={800} color={GREY} style={{ opacity: ease(f, start, 8) }}>no twin</Text>;
};
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Text x={100} y={125} w={1720} size={54} weight={800}>{PROMPT}</Text>
    <Over>{NAMES.map((n, i) => <Kid key={n} x={gx(i, 180)} y={430} n={n} />)}</Over>
    <ChRow x={100} y={610} w={212} gap={16} />
    <Countdown scene={scene} seconds={5} x={1590} y={590} tick={TICK} />
  </AbsoluteFill>
);
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Text x={100} y={125} w={1720} size={54} weight={800}>{VPROMPT}</Text>
    <Over>{[...NAMES, 'Dan'].map((n, i) => <Kid key={n} x={gx(i, 100)} y={500} n={n} />)}</Over>
    <NoTwin x={gx(6, 100)} y={585} />
    <Countdown scene={scene} seconds={5} x={1590} y={590} tick={TICK} />
  </AbsoluteFill>
);

const RY = 225; // working row
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = sq(scene, 1, 'six five four three two one');
  const w = sq(scene, 2, 'six five four three two one');
  const order = ['Cal', 'Ann', 'Amy', 'Bob', 'Cam', 'Ben'];
  return (
    <AbsoluteFill>
      <Over>
        {range(6).map((i) => <g key={i}><Slot x={SX(i)} y={RY} /><Num x={SX(i)} y={375} start={d[i]}>{6 - i}</Num></g>)}
        {order.map((n, i) => {
          const p = ease(f, d[i] + 9, 14);
          return <Kid key={n} x={lerp(SX(NAMES.indexOf(n)), SX(i), p)} y={lerp(510, RY, p)} n={n} />;
        })}
      </Over>
      <Eq center x={960} y={490} size={80} parts={[['6', w[0]], ...[5, 4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w[i + 1]]), ['= 720', wf(scene, 2, 'seven hundred'), TEAL]]} />
      <At x={960} y={660} start={wf(scene, 0, 'no rules')}><Pill x={0} y={0} color={TEAL} style={{ position: 'static', fontSize: 54 }}>every order, no rules yet</Pill></At>
    </AbsoluteFill>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const glue = wf(scene, 0, 'glue');
  const w = sq(scene, 2, 'five four three two one');
  const f = useCurrentFrame();
  const pairs = wf(scene, 3, 'three pairs');
  return (
    <AbsoluteFill>
      <Over>
        {f < glue
          ? <Line seq="Cal Ann Amy Bob Cam Ben" y={RY} touch={{ A: wf(scene, 0, 'bad') }} />
          : <Line seq="Cal Ann+Amy Bob Cam Ben" y={RY} glueAt={glue} count={wf(scene, 1, 'five pieces')} flip={{ A: [wf(scene, 3, 'or amy')] }} />}
      </Over>
      <Eq center x={960} y={400} size={72} parts={[['5', w[0]], ...[4, 3, 2, 1].map((n, i): Part => [T`\times ${n}`, w[i + 1]]), ['= 120', wf(scene, 2, 'one hundred'), TEAL]]} />
      <Eq center x={960} y={520} size={72} parts={[['120', L(scene, 3)], [T`\times 2`, wf(scene, 3, 'times two')], [T`\times 3`, wf(scene, 3, 'times three')]]} />
      {['A', 'B', 'C'].map((l, i) => <At key={l} x={560 + 400 * i} y={680} start={pairs + 8 * i}><PP l={l} /></At>)}
    </AbsoluteFill>
  );
};

const SolBoth: SceneComponent = ({ scene }) => {
  const S = scene;
  const f = useCurrentFrame();
  const l = range(7).map((i) => L(S, i));
  const O = (a: number, b: number) => ease(f, l[a], 8) * (b > 6 ? 1 : 1 - ease(f, l[b] - 8, 8));
  const four = sq(S, 2, 'pieces four three two one').slice(1);
  const [, tw1, tw2] = sq(S, 3, 'twenty-four two two');
  const ways = [wf(S, 4, 'three ways'), wf(S, 4, 'pick'), wf(S, 4, 'two pairs')];
  const six = sq(S, 6, 'ways six two two two').slice(1);
  const [, flip6] = sq(S, 6, 'each flip');
  const flip3 = wf(S, 3, 'flip');
  const tallies: [string, string, string, number][] = [
    ['−3', RED, 'taken away', wf(S, 5, 'taken away')],
    ['+3', GOOD, 'added back', wf(S, 5, 'added back')],
    ['−1', RED, 'once more', wf(S, 5, 'once more')],
  ];
  const twice = wf(S, 1, 'twice');
  const until = (at: number) => 1 - ease(f, at - 8, 8);
  const add = wf(S, 1, 'add them');
  return (
    <AbsoluteFill>
      {/* L1 */}
      <div style={{ opacity: O(0, 1) }}>
        <Eq center x={960} y={230} size={84} parts={[['120', l[0]], [T`\times 2`, wf(S, 0, 'times two')], [T`\times 3`, wf(S, 0, 'times three')], ['= 720', wf(S, 0, 'seven hundred'), RED]]} />
      </div>
      <div style={{ opacity: until(wf(S, 1, 'two glued')) }}>
        <Eq center x={960} y={430} size={110} parts={[['720', wf(S, 0, 'take that')], ['- 720', wf(S, 0, 'away'), RED], ['= 0', wf(S, 0, 'nothing')]]} />
        <Text x={1440} y={385} w={150} size={150} weight={900} color={RED} style={{ opacity: ease(f, wf(S, 0, 'nothing') + 6, 8) }}>?</Text>
      </div>
      <Over>
        {f >= l[1] && f < l[2] && <Line seq="Cal Ann Amy Ben Bob Cam" y={RY} start={l[1]} touch={{ A: wf(S, 1, 'two glued'), B: wf(S, 1, 'glued pairs') }} />}
        {f >= l[2] && f < l[5] && <Line seq="Cal Ann+Amy Ben+Bob Cam" y={RY} glueAt={l[2]} count={wf(S, 2, 'four pieces')} flip={{ A: [flip3, flip3 + 32], B: [flip3 + 10, flip3 + 42] }} />}
        {f >= l[5] && <Line seq="Ann+Amy Cal+Cam Ben+Bob" y={RY} start={l[5]} count={wf(S, 6, 'three blocks')} flip={{ A: [flip6], C: [flip6 + 8], B: [flip6 + 16] }} />}
      </Over>
      {/* L2 (stays until the pieces are counted) */}
      <div style={{ opacity: until(wf(S, 2, 'four pieces')) }}>
        {(['A', 'B'] as const).map((p, i) => (
          <div key={p}>
            <At x={740 + 440 * i} y={385} start={wf(S, 1, 'taken away')}><PP l={p} /></At>
            <At x={740 + 440 * i} y={475} start={i ? wf(S, 1, 'pair') : wf(S, 1, 'once')}><span style={{ fontSize: 96, fontWeight: 900, color: RED, lineHeight: 1.1 }}>−1</span></At>
          </div>
        ))}
        <At x={600} y={650} start={twice}><Pill x={0} y={0} color={RED} style={{ position: 'static', fontSize: 54 }}>taken away twice</Pill></At>
        <At x={1320} y={650} start={add}><Pill x={0} y={0} color={GOOD} style={{ position: 'static', fontSize: 54 }}>add them back: +</Pill></At>
      </div>
      {/* L3-L5 */}
      <div style={{ opacity: O(2, 5) }}>
        <Eq x={200} y={410} size={64} parts={[['4', four[0]], ...[3, 2, 1].map((n, i): Part => [T`\times ${n}`, four[i + 1]]), ['= 24', wf(S, 2, 'twenty-four'), TEAL]]} />
        <Eq x={1080} y={410} size={64} parts={[['24', wf(S, 3, 'twenty-four')], [T`\times 2`, tw1], [T`\times 2`, tw2], ['= 96', wf(S, 3, 'ninety-six'), TEAL]]} />
        {['AB', 'AC', 'BC'].map((p, i) => <At key={p} x={360 + 600 * i} y={560} start={ways[i]}><PP l={p[0]} /><PP l={p[1]} /></At>)}
      </div>
      <Eq center x={960} y={700} size={76} o={until(tallies[0][3])} parts={[['3', wf(S, 4, 'three times')], [T`\times 96`, wf(S, 4, 'times ninety-six')], ['= 288', wf(S, 4, 'two hundred'), GOOD]]} />
      {/* L6-L7 */}
      {tallies.map(([t, c, lab, s], i) => (
        <At key={t} x={560 + 400 * i} y={400} start={s}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 116, fontWeight: 900, color: c, lineHeight: 1.1 }}>{t}</div>
            <div style={{ fontSize: 50, fontWeight: 800, color: GREY }}>{lab}</div>
          </div>
        </At>
      ))}
      <Eq center x={960} y={608} size={64} parts={[[T`3 \times 2 \times 1`, wf(S, 6, 'line up')], ['= 6', wf(S, 6, 'six ways'), TEAL]]} />
      <Eq center x={960} y={710} size={84} parts={[['6', six[0]], ...[1, 2, 3].map((k): Part => [T`\times 2`, six[k]]), ['= 48', wf(S, 6, 'forty-eight'), RED]]} />
    </AbsoluteFill>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, m, b, p, c, n, d, e] = sq(scene, 0, "seven minus seven plus two minus forty-eight that's");
  const end = lineEnd(scene, 1);
  const cols: [string, number, string, string, number][] = [
    ['720', a, C.ink, 'all', 210], ['-', m, RED, '', 104], ['720', b, C.ink, '1 pair', 210], ['+', p, GOOD, '', 104], ['288', c, C.ink, '2 pairs', 210], ['-', n, RED, '', 104], ['48', d, C.ink, '3 pairs', 190], ['=', e, C.ink, '', 150],
  ];
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 240, display: 'flex', justifyContent: 'center' }}>
        {cols.map(([t, s, col, lab, w], i) => (
          <div key={i} style={{ width: w, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, s, 9) }}>
            <Tex tex={t} size={100} color={col} />
            <div style={{ fontSize: 50, fontWeight: 800, color: GREY, height: 70 }}>{lab}</div>
          </div>
        ))}
        <div style={{ border: `7px solid ${GOOD}`, borderRadius: 26, background: '#fff', padding: '0 26px', height: 150, marginTop: -8, boxSizing: 'border-box', ...fadeUp(f, L(scene, 1), 9) }}><Tex tex="240" size={100} color={GOOD} /></div>
      </div>
      <ChRow x={365} y={590} w={222} gap={20} ok={[2, wf(scene, 1, 'choice c')]} />
      <Confetti x={1760} y={670} start={end} seed={7} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const CX = [70, 670, 1270];
const Sol2: SceneComponent = ({ scene }) => {
  const S = scene;
  const f = useCurrentFrame();
  const l = range(10).map((i) => L(S, i));
  const cardsAt = l[4] - 8;
  const shift = -390 * ease(f, cardsAt, 16);
  const [annIn, benIn] = [wf(S, 1, 'spot two'), wf(S, 2, 'ann') + 14];
  const cyc: [number, string][] = [[wf(S, 2, 'start works'), 'Cal Ann'], [wf(S, 2, 'the same'), 'Bob Cam'], [l[3] - 4, 'Ann Ben']];
  const poolO = (1 - ease(f, cyc[0][0] - 8, 8) + ease(f, l[3] - 4, 8)) * (1 - ease(f, cardsAt, 8));
  const twin = wf(S, 1, "kid's twin", 1);
  const cant = wf(S, 3, "can't");
  const okAt: Record<string, number> = { Amy: wf(S, 3, 'amy'), Cal: wf(S, 3, 'cal'), Cam: wf(S, 3, 'cam') };
  const no4 = wf(S, 5, "can't be");
  const [amy4, bob4] = sq(S, 5, 'amy bob');
  const [r1, r2] = [wf(S, 6, 'neither'), wf(S, 6, 'either order')];
  // spots 3–6 of the live row ('.' = empty)
  const live: [number, string][] = [
    [l[4], 'Amy'], [wf(S, 4, 'bob can'), 'Amy . Bob'], [wf(S, 4, 'cal bob'), 'Amy Cal Bob Cam'], [wf(S, 4, 'cam bob'), 'Amy Cam Bob Cal'],
    [l[5], 'Cal'], [wf(S, 5, 'cam'), 'Cal Cam'], [amy4, 'Cal Amy'], [bob4, 'Cal Bob'], [r1, 'Cal Bob Amy Cam'], [r2, 'Cal Bob Cam Amy'], [l[7], 'Cam Bob Cal Amy'],
  ];
  const k = live.filter(([s]) => f >= s).length - 1;
  const now = k < 0 ? [] : live[k][1].split(' ');
  const was = k < 1 ? [] : live[k - 1][1].split(' ');
  const cy = cyc.filter(([s]) => f >= s).pop();
  const c3 = wf(S, 7, 'cam third');
  const more = wf(S, 7, 'four more');
  const cards: { third: string; from: number; rows: [string, number, string, number][] }[] = [
    { third: 'Amy', from: l[4], rows: [['Cal', wf(S, 4, 'cal bob'), 'Bob Cam', wf(S, 4, 'cal bob')], ['Cam', wf(S, 4, 'cam bob'), 'Bob Cal', wf(S, 4, 'cam bob')]] },
    { third: 'Cal', from: l[5], rows: [['Amy', amy4, 'Bob Cam', r1], ['Amy', r2, 'Cam Bob', r2], ['Bob', bob4, 'Amy Cam', r1], ['Bob', r2, 'Cam Amy', r2]] },
    { third: 'Cam', from: c3, rows: (['Amy Bob Cal', 'Amy Cal Bob', 'Bob Amy Cal', 'Bob Cal Amy'].map((s, i) => [s.slice(0, 3), c3 + 14 + 9 * i, s.slice(4), c3 + 14 + 9 * i])) },
  ];
  const act = f >= l[8] ? -1 : f >= c3 ? 2 : f >= l[5] ? 1 : 0;
  const [m1, m2] = [wf(S, 6, 'two times'), wf(S, 6, 'times two')];
  const [s2, s4, s44, s10] = sq(S, 7, 'two four four ten');
  const end = lineEnd(S, 8);
  const when = wf(S, 9, 'when the');
  return (
    <AbsoluteFill>
      <Over>
        <g transform={`translate(${shift} 0)`}>
          {range(6).map((i) => <Slot key={i} x={SX(i)} y={RY} o={ease(f, wf(S, 0, 'left to') + 7 * i - 10, 8) * 0.7 + 0.3} />)}
          {f < l[1] && <path d={`M ${SX(0)} 350 H ${lerp(SX(0) + 10, SX(5), ease(f, wf(S, 0, 'left to'), 30))} m -26 -20 l 26 20 l -26 20`} stroke={TEAL} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wf(S, 0, 'left to'), 6)} />}
          <g opacity={1 - ease(f, cardsAt, 8)}>
            <Num x={SX(0)} y={375} start={wf(S, 1, 'six choices')}>6</Num>
            <Num x={SX(1)} y={375} start={wf(S, 1, 'four choices')}>4</Num>
          </g>
          {cy && cy[1].split(' ').map((n, i) => <Kid key={i} x={SX(i)} y={RY} n={n} o={ease(f, cy[0], 7)} />)}
          {now.map((n, i) => n !== '.' && <Kid key={i} x={SX(i + 2)} y={RY} n={n} o={was[i] === n ? 1 : ease(f, live[k][0], 7)} />)}
          {f >= no4 && f < amy4 && <XMark cx={SX(3)} cy={RY - 20} s={110} start={no4} />}
        </g>
        {/* the kids still waiting */}
        <g opacity={poolO}>
          {NAMES.map((n, i) => {
            const t = n === 'Ann' ? annIn : n === 'Ben' ? benIn : Infinity;
            if (f >= cyc[0][0] && t < Infinity) return null;
            const p = t < Infinity ? ease(f, t, 16) : 0;
            const j = n === 'Ann' ? 0 : 1;
            return <Kid key={n} x={lerp(SX(i), SX(j), p)} y={lerp(530, RY, p)} n={n} s={1 + (n in okAt ? 0.16 * bump(f, okAt[n]) : 0)} />;
          })}
          {NAMES.map((n, i) => n in okAt && f >= okAt[n] && <path key={n} transform={`translate(${SX(i)} 645) scale(${pop(f, okAt[n])})`} d="M -28 0 L -7 21 L 29 -22" stroke={GOOD} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
          {f < l[2] && <XMark cx={SX(1)} cy={510} s={120} start={twin} />}
          <XMark cx={SX(3)} cy={510} s={120} start={cant} />
        </g>
      </Over>
      <Text x={1080} y={185} w={800} size={56} weight={900} color={TEAL} style={{ opacity: ease(f, cardsAt + 8, 8) * (1 - ease(f, when - 8, 8)) }}>one of 6 × 4 starts</Text>
      <Pill x={1080} y={180} color={C.violet} style={{ fontSize: 54, whiteSpace: 'nowrap', opacity: ease(f, when, 10) }}>Good for a short row</Pill>
      {cards.map(({ third, from, rows }, i) => (
        <div key={third} style={{ position: 'absolute', left: CX[i], top: 322, width: 580, height: 404, boxSizing: 'border-box', borderRadius: 26, background: act === i ? '#eefaf9' : '#fff', border: `5px solid ${act === i ? TEAL : C.line}`, padding: '8px 34px', fontSize: 50, fontWeight: 900, lineHeight: '57px', opacity: ease(f, from, 10) }}>
          <div style={{ color: GREY, lineHeight: '66px' }}>third: <span style={{ color: PAIR[third[0]].ink }}>{third}</span></div>
          {rows.map(([a, sa, b, sb], j) => (
            <div key={j} style={{ display: 'flex', gap: 22 }}>
              <span style={{ opacity: ease(f, sa, 7) }}><NameRow s={a} /></span>
              <span style={{ display: 'flex', gap: 22, opacity: ease(f, sb, 7) }}><NameRow s={b} /></span>
            </div>
          ))}
        </div>
      ))}
      <Text x={CX[0] + 36} y={640} w={400} size={56} weight={900} color={TEAL} style={{ opacity: ease(f, wf(S, 4, 'two ways'), 8) }}>2 ways</Text>
      <Eq x={CX[1] + 36} y={635} size={60} parts={[['2', m1], [T`\times 2`, m2], ['= 4', wf(S, 6, 'four ways'), TEAL]]} />
      <Text x={CX[2] + 36} y={640} w={400} size={56} weight={900} color={TEAL} style={{ opacity: ease(f, more, 8) }}>4 ways</Text>
      <Eq x={90} y={738} size={60} parts={[['2', s2], ['+ 4', s4], ['+ 4', s44], ['= 10', s10, TEAL]]} />
      <Eq x={760} y={731} size={60} parts={[['6', wf(S, 8, 'six')], [T`\times 4`, wf(S, 8, 'four')], [T`\times 10`, wf(S, 8, 'ten')], ['{}=', wf(S, 8, 'is')], ['240', wf(S, 8, 'two hundred'), GOOD, true]]} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

/** A wrong choice, struck out at `strike`. */
const Chip: React.FC<{ ch: string; v: string; strike: number }> = ({ ch, v, strike }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', padding: '0 14px' }}>
      <span style={{ color: GREY, fontSize: 52, marginRight: 18 }}>{ch}</span>{v}
      <span style={{ position: 'absolute', left: 0, top: '50%', height: 9, borderRadius: 5, background: RED, width: `${100 * ease(f, strike, 10)}%` }} />
    </span>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const S = scene;
  const f = useCurrentFrame();
  const card = (i: number, x: number, y: number, ch: string, v: string, eq: string, eqAt: number, note?: [string, number]) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: i === 0 ? 350 : 336, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${RED}`, padding: '14px 26px', opacity: ease(f, L(S, i), 9) }}>
      <Chip ch={ch} v={v} strike={L(S, i) + 56} />
      <div style={{ position: 'absolute', left: i === 0 ? 290 : 40, top: i === 0 ? 14 : 108, whiteSpace: 'nowrap', opacity: ease(f, eqAt, 9) }}><Tex tex={eq} size={60} /></div>
      {note && <div style={{ position: 'absolute', left: 40, top: 226, fontSize: 50, fontWeight: 800, color: RED, whiteSpace: 'nowrap', opacity: ease(f, note[1], 9) }}>{note[0]}</div>}
    </div>
  );
  const still = wf(S, 0, 'still touch');
  return (
    <AbsoluteFill>
      {card(0, 60, 122, 'E', '480', T`720 - 120 \times 2`, wf(S, 0, 'takes'))}
      <Over o={ease(f, wf(S, 0, 'the other'), 8)}>
        {['Ann', 'Ben', 'Bob', 'Amy', 'Cal', 'Cam'].map((n, i) => <Kid key={n} x={505 + (i - 2.5) * 139} y={332} n={n} />)}
        <Brk a={505 - 1.5 * 139} b={505 - 0.5 * 139} y={416} start={still} />
        <Brk a={505 + 1.5 * 139} b={505 + 2.5 * 139} y={416} start={still + 6} />
      </Over>
      {card(1, 970, 122, 'D', '288', '720 - 720 + 288', wf(S, 1, 'stops'), ['the last − 48 is missing', wf(S, 1, 'it never')])}
      {card(2, 60, 492, 'B', '192', '288 - 96 = 192', wf(S, 2, 'took'), ['96 is for two glued pairs', wf(S, 2, 'the count')])}
      {card(3, 970, 492, 'A', '144', T`288 - 3 \times 48 = 144`, wf(S, 3, 'took'), ['48 should come off just once', wf(S, 3, 'once')])}
    </AbsoluteFill>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dan = wf(scene, 0, 'dan');
  const p = ease(f, dan - 8, 22);
  const x0 = 960 - 580;
  return (
    <AbsoluteFill>
      <Text x={960} y={165} w={1700} align="center" size={64} weight={900}>Three pairs of twins <span style={{ opacity: ease(f, dan, 8) }}>+ Dan</span></Text>
      <Over>
        {NAMES.map((n, i) => <Kid key={n} x={gx(i, x0)} y={400} n={n} />)}
        <Kid x={gx(6, x0) + 300 * (1 - p)} y={400} n="Dan" o={p} />
      </Over>
      <NoTwin x={gx(6, x0)} y={485} start={dan + 20} />
      <Text x={960} y={610} w={1500} align="center" size={60} weight={600} style={{ opacity: ease(f, L(scene, 1), 9) }}><Mark on={wf(scene, 1, 'no one')}>No one may stand next to their own twin.</Mark><br />How many orders are possible?</Text>
    </AbsoluteFill>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const S = scene;
  const f = useCurrentFrame();
  const l = range(6).map((i) => L(S, i));
  const spot = wf(S, 0, 'seven choices');
  const rest = wf(S, 0, 'seven hundred');
  const Y = [388, 478, 568, 658];
  const lab: [string, number, string][] = [['all orders', l[0], C.ink], ['1 pair glued', l[1], RED], ['2 pairs glued', l[2], '#15803d'], ['3 pairs glued', l[3], RED]];
  const [a, m, b, p, c, n, d, e] = sq(S, 4, "five minus four plus one minus one that's");
  const end = lineEnd(S, 5);
  return (
    <AbsoluteFill>
      <Over>
        {f < l[1] && (
          <>
            <Line seq="Ann Ben Cal Dan Amy Bob Cam" y={215} />
            <Num x={SX(0, 7)} y={362} start={spot}>7</Num>
            <path d={`M ${SX(1, 7) - 60} 292 v 14 H ${SX(6, 7) + 60} v -14`} stroke={TEAL} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, rest, 8)} />
            <Num x={(SX(1, 7) + SX(6, 7)) / 2} y={372} start={rest}>720</Num>
          </>
        )}
        {f >= l[1] && f < l[2] && <Line seq="Ann+Amy Ben Cal Dan Bob Cam" y={215} glueAt={l[1]} count={wf(S, 1, 'six pieces')} flip={{ A: [wf(S, 1, 'two flips')] }} />}
        {f >= l[2] && f < l[3] && <Line seq="Ann+Amy Ben+Bob Cal Dan Cam" y={215} glueAt={l[2]} count={wf(S, 2, 'five pieces')} />}
        {f >= l[3] && <Line seq="Ann+Amy Ben+Bob Cal+Cam Dan" y={215} glueAt={l[3]} count={wf(S, 3, 'four pieces')} />}
      </Over>
      {lab.map(([t, s, col], i) => <Text key={t} x={330} y={Y[i] + 6} w={420} size={52} weight={800} color={col} style={{ opacity: ease(f, s, 8) }}>{t}</Text>)}
      <Eq x={800} y={Y[0]} size={62} parts={[['7', spot], [T`\times 720`, rest], ['= 5040', wf(S, 0, 'five thousand'), TEAL]]} />
      <Eq x={800} y={Y[1]} size={62} parts={[['720', wf(S, 1, 'seven hundred')], [T`\times 2`, wf(S, 1, 'times two')], [T`\times 3`, wf(S, 1, 'times three')], ['= 4320', wf(S, 1, 'four thousand'), TEAL]]} />
      <Eq x={800} y={Y[2]} size={62} parts={[['120', wf(S, 2, 'one hundred')], [T`\times 4`, wf(S, 2, 'times four')], [T`\times 3`, wf(S, 2, 'three ways')], ['= 1440', wf(S, 2, 'one thousand'), TEAL]]} />
      <Eq x={800} y={Y[3]} size={62} parts={[['24', wf(S, 3, 'twenty-four')], [T`\times 8`, wf(S, 3, 'times eight')], ['= 192', wf(S, 3, 'one hundred'), TEAL]]} />
      <Eq center x={960} y={738} size={72} gap={20} parts={[['5040', a], ['-', m, RED], ['4320', b], ['+', p, GOOD], ['1440', c], ['-', n, RED], ['192', d], ['=', e], ['1968', l[5], GOOD, true]]} />
      <Confetti x={1720} y={520} start={end} seed={11} />
      <Chime at={end} />
    </AbsoluteFill>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const signs = [wf(scene, 1, 'take away'), wf(scene, 1, 'add back'), wf(scene, 1, 'away the') - 3];
  const glue = wf(scene, 0, 'glue');
  return (
    <AbsoluteFill>
      <Over>
        <g transform="translate(-470 0)">{f < glue ? <Line seq="Ann Amy" y={300} touch={{ A: 8 }} /> : <Line seq="Ann+Amy" y={300} glueAt={glue} />}</g>
      </Over>
      <Text x={740} y={250} w={1150} size={70} weight={900} style={{ opacity: ease(f, glue, 9) }}>Glue the twins that touch</Text>
      {signs.map((s, i) => (
        <At key={i} x={520 + i * 440} y={500} start={s}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ margin: '0 auto', width: 130, height: 130, borderRadius: '50%', background: i % 2 ? GOOD : RED, color: '#fff', fontSize: 110, fontWeight: 900, lineHeight: '122px' }}>{i % 2 ? '+' : '−'}</div>
            <div style={{ marginTop: 14, fontSize: 54, fontWeight: 800 }}>{['1 pair', '2 pairs', '3 pairs'][i]}</div>
          </div>
        </At>
      ))}
      <SignOff start={wf(scene, 2, 'say cheese')} text="Say cheese!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-all': SolAll,
  'sol1-glue': SolGlue,
  'sol1-both': SolBoth,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: the violet twins stand together ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Keep', 'Them', <span key="c" style={{ color: RED }}>Apart!</span>]}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={520} y={110} width={730} height={500} rx={24} fill="#fff" stroke={C.ink} strokeWidth={12} />
      {['Ann', 'Ben', 'Cal', 'Cam', 'Amy', 'Bob'].map((n, i) => <Kid key={n} x={597 + i * 115} y={330} n={n} s={0.88} body={190} />)}
      <path d="M 827 530 v 34 H 942 v -34" stroke={RED} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 844 160 l 80 80 m 0 -80 l -80 80" stroke={RED} strokeWidth={24} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
