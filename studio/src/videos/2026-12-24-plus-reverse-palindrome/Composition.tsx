import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-plus-reverse-palindrome';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G = C.primary; // tens digit
const V = C.violet; // ones digit
const R = C.red; // carry / traps
const OK = C.green;

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `nth` picks a later match. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const L0 = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return L0(s, i) + Math.min(s.lines[i].frames - 4, ws[ws.length - 1][1] + 14);
};
const Chime: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- small pieces ----------
/** Absolute block, fades in at `a` and is gone by `b`. */
const Show: React.FC<{ x?: number; y?: number; a: number; b?: number; center?: boolean; children: React.ReactNode }> = ({ x = 0, y = 0, a, b = INF, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 9) * (1 - ease(f, b - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ size = 52, color = C.ink, children, ...p }) => (
  <Show {...p}><div style={{ fontSize: size, fontWeight: 900, color, lineHeight: 1.2 }}>{children}</div></Show>
);
const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ color, size = 52, children, ...p }) => (
  <Show {...p}><div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, lineHeight: 1.2 }}>{children}</div></Show>
);
/** One row of maths, each part fading in at its own frame. Strings are KaTeX. */
const Bits: React.FC<{ x: number; y: number; parts: [React.ReactNode, number, string?][]; size?: number; b?: number; gap?: number }> = ({ x, y, parts, size = 64, b = INF, gap = 16 }) => {
  const f = useCurrentFrame();
  if (f >= b) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', opacity: 1 - ease(f, b - 8, 8) }}>
      {parts.map(([t, s, color = C.ink], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, color, fontSize: size * 0.86, fontWeight: 900 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Mini: React.FC<{ c: string; size?: number; fs?: number; op?: number; hl?: number; dashed?: boolean; children?: React.ReactNode }> = ({ c, size = 92, fs = size * 0.66, op = 1, hl = 0, dashed, children }) => (
  <div style={{ width: size, height: size, flex: 'none', boxSizing: 'border-box', borderRadius: size * 0.2, border: `5px ${dashed ? 'dashed' : 'solid'} ${c}`, background: `${c}26`, color: c, opacity: op, fontSize: fs, fontWeight: 900, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: hl > 0 ? `0 0 0 ${9 * hl}px ${c}55` : 'none', transform: `scale(${1 + 0.07 * hl})` }}>{children}</div>
);
const Cross: React.FC<{ size?: number }> = ({ size = 62 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ flex: 'none' }}><circle cx={30} cy={30} r={30} fill={R} /><path d="M19 19 L41 41 M41 19 L19 41" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></svg>
);
const Arrow: React.FC<{ size?: number }> = ({ size = 60 }) => (
  <svg width={size * 1.4} height={size} viewBox="0 0 84 60" style={{ verticalAlign: 'middle' }}><path d="M6 30 H74 M52 10 L76 30 L52 50" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Tick: React.FC<{ size?: number }> = ({ size = 62 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ flex: 'none' }}><circle cx={30} cy={30} r={30} fill={OK} /><path d="M17 31 L27 41 L44 21" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// ---------- the addition board: columns 0 hundreds, 1 tens, 2 ones ----------
const BW = 130;
const PITCH = 146;
const RY = [122, 264, 422];
const cx = (k: number) => k * PITCH + BW / 2;
type Cell = { t?: React.ReactNode; color?: string; op?: number };
type BoardProps = {
  x: number; y: number; s?: number;
  d?: [React.ReactNode, React.ReactNode]; // tens digit, ones digit of the number
  top?: number; rev?: number; swap?: number; zop?: number; labels?: number;
  sum?: (Cell | null)[]; wide?: boolean; sumOp?: number;
  carries?: { col: number; op: number }[];
  bands?: { col: number; op: number }[];
  link?: number;
  arc?: { a: number; op: number; color?: string; mark?: number };
};
const Board: React.FC<BoardProps> = ({ x, y, s = 1, d = [null, null], top = 1, rev = 1, swap = 1, zop = 1, labels = 1, sum = [null, {}, {}], wide, sumOp = 1, carries = [], bands = [], link = 0, arc }) => {
  const tile = (key: string, col: number, row: number, color: string, op: number, body: React.ReactNode, dy = 0) => op > 0 && (
    <div key={key} style={{ position: 'absolute', left: col * PITCH, top: RY[row] + dy }}>
      <Mini c={color} size={BW} fs={typeof body === 'string' && body.length > 2 ? 48 : 88} op={op}>{body}</Mini>
    </div>
  );
  const hop = Math.sin(Math.PI * swap) * 30;
  const ay = RY[2] + BW + 12;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 3 * PITCH - 16, height: 660, transform: `scale(${s})`, transformOrigin: '0 0' }}>
      {bands.map((b, i) => <div key={i} style={{ position: 'absolute', left: b.col * PITCH - 7, top: RY[0] - 10, width: BW + 14, height: RY[1] + BW - RY[0] + 18, borderRadius: 30, background: C.amber, opacity: 0.28 * b.op }} />)}
      {labels > 0 && ['tens', 'ones'].map((n, k) => <div key={n} style={{ position: 'absolute', left: (k + 1) * PITCH - 8, width: BW + 16, top: 0, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.1, color: k ? V : G, opacity: labels }}>{n}</div>)}
      {carries.map((c, i) => <div key={i} style={{ position: 'absolute', left: cx(c.col) - 40, width: 80, textAlign: 'center', top: 56, fontSize: 60, lineHeight: 1, fontWeight: 900, color: R, opacity: c.op }}>1</div>)}
      {tile('a1', 1, 0, G, top, d[0])}
      {tile('a2', 2, 0, V, top, d[1])}
      <div style={{ position: 'absolute', left: 0, width: BW, textAlign: 'center', top: RY[1] + 14, fontSize: 84, lineHeight: 1.2, fontWeight: 900, color: C.muted, opacity: rev }}>+</div>
      {tile('b1', 1 + swap, 1, G, rev, d[0], -hop)}
      {tile('b2', 2 - swap, 1, V, rev * zop, d[1], hop)}
      {link > 0 && (
        <svg width={440} height={660} style={{ position: 'absolute', left: 0, top: 0, opacity: link }}>
          <path d={`M ${cx(1)} ${RY[0] + 65} L ${cx(2)} ${RY[1] + 65}`} stroke={G} strokeWidth={11} strokeLinecap="round" />
          <path d={`M ${cx(2)} ${RY[0] + 65} L ${cx(1)} ${RY[1] + 65}`} stroke={V} strokeWidth={11} strokeLinecap="round" />
          {[[1, 0, G], [2, 1, G], [2, 0, V], [1, 1, V]].map(([k, r, c], i) => <circle key={i} cx={cx(k as number)} cy={RY[r as number] + 65} r={16} fill={c as string} />)}
        </svg>
      )}
      <div style={{ position: 'absolute', left: 0, top: 405, width: 3 * PITCH - 16, height: 6, borderRadius: 3, background: C.ink, opacity: 0.8 * rev }} />
      {wide ? (
        <div style={{ position: 'absolute', left: 0, top: RY[2], width: 3 * PITCH - 16, height: BW, boxSizing: 'border-box', borderRadius: 26, border: `5px dashed ${C.muted}`, opacity: sumOp, textAlign: 'center', fontSize: 88, fontWeight: 900, lineHeight: '116px', color: C.muted }}>?</div>
      ) : sum.map((c, k) => c && (
        <div key={k} style={{ position: 'absolute', left: k * PITCH, top: RY[2] }}>
          <Mini c={c.color ?? (c.t === undefined || c.t === '?' ? C.muted : C.ink)} size={BW} fs={88} op={sumOp * (c.op ?? 1)} dashed={c.t === undefined || c.t === '?'}>{c.t}</Mini>
        </div>
      ))}
      {arc && arc.op > 0 && (
        <svg width={440} height={660} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: arc.op }}>
          <path d={`M ${cx(arc.a)} ${ay} C ${cx(arc.a)} ${ay + 54}, ${cx(2)} ${ay + 54}, ${cx(2)} ${ay}`} stroke={arc.color ?? OK} strokeWidth={10} fill="none" strokeLinecap="round" />
          <circle cx={cx(arc.a)} cy={ay} r={10} fill={arc.color ?? OK} />
          <circle cx={cx(2)} cy={ay} r={10} fill={arc.color ?? OK} />
        </svg>
      )}
      {arc && (arc.mark ?? 0) > 0 && <div style={{ position: 'absolute', left: (cx(arc.a) + cx(2)) / 2 - 31, top: ay + 28, transform: `scale(${arc.mark})` }}><Tick /></div>}
    </div>
  );
};

/** [tens][ones] + [ones][tens] = ? in one row. */
const RowFig: React.FC<{ x: number; y: number; ones?: string }> = ({ x, y, ones }) => {
  const op = (t: string) => <div style={{ width: 76, textAlign: 'center', fontSize: 76, fontWeight: 900, color: C.muted, lineHeight: 1 }}>{t}</div>;
  const v = <Mini c={V} size={124} fs={48}>{ones}</Mini>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, alignItems: 'center' }}>
      <Mini c={G} size={124} />{v}{op('+')}{v}<Mini c={G} size={124} />{op('=')}
      <div style={{ width: 230, height: 124, boxSizing: 'border-box', borderRadius: 26, border: `5px dashed ${C.muted}`, textAlign: 'center', fontSize: 80, fontWeight: 900, lineHeight: '112px', color: C.muted }}>?</div>
    </div>
  );
};

const VALS = [45, 46, 53, 54, 90];
const Chips: React.FC<{ x: number; y: number; w?: number; gap?: number; a?: number; pulses?: number[]; tick?: number }> = ({ x, y, w = 206, gap = 26, a = -INF, pulses = [], tick = INF }) => {
  const f = useCurrentFrame();
  const o = a === -INF ? 1 : ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {VALS.map((v, i) => {
        const p = pulses[i] !== undefined ? ease(f, pulses[i], 6) * (1 - ease(f, pulses[i] + 22, 10)) : 0;
        const on = i === 2 && f >= tick;
        return (
          <div key={v} style={{ width: w, boxSizing: 'border-box', borderRadius: 22, padding: '10px 0', textAlign: 'center', fontSize: 58, lineHeight: 1.25, fontWeight: 900, background: on ? OK : C.card, color: on ? '#fff' : C.ink, boxShadow: p > 0 ? `0 0 0 ${7 * p}px ${G}` : '0 4px 14px rgba(30,40,80,0.09)', transform: `scale(${1 + 0.07 * p + (on ? 0.1 * pop(f, tick) : 0)})` }}>
            <span style={{ fontSize: 48, color: on ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const PX = 60;
const PromptCard: React.FC<{ marks?: number[] }> = ({ marks = [INF, INF, INF, INF] }) => (
  <div style={{ position: 'absolute', left: PX, top: 130, width: 1134, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: 52, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    For how many <Mark on={marks[0]}>two-digit numbers</Mark> is the number <Mark on={marks[1]}>plus its reverse</Mark> a <Mark on={marks[2]}>palindrome</Mark>? <br /><Mark on={marks[3]}>(The reverse of 30 is 3.)</Mark>
  </div>
);
const CHIPY = 424;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sm = wf(s, 0, 'thirty-three');
  const same = wf(s, 0, 'same');
  const sum = { t: '3', op: ease(f, sm, 8) };
  return (
    <>
      <Board x={560} y={126} s={1.08} d={['3', '0']} rev={ease(f, wf(s, 0, 'plus'), 10)} swap={ease(f, wf(s, 0, 'its'), 26)} zop={1 - 0.65 * ease(f, wf(s, 0, 'three'), 12)}
        sum={[null, sum, sum]} arc={{ a: 1, op: ease(f, wf(s, 0, 'reads'), 10), mark: pop(f, same) }} />
      <Txt x={1070} y={290} a={0} size={60}>the number</Txt>
      <Txt x={1070} y={444} a={wf(s, 0, 'reverse')} size={60}>its reverse</Txt>
      <Txt x={1070} y={614} a={same} size={60} color={OK}>same both ways</Txt>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <PromptCard marks={[wf(s, 1, 'two-digit'), wf(s, 1, 'add its reverse'), wf(s, 2, 'palindrome'), INF]} />
    <Chips x={PX} y={CHIPY} pulses={[wf(s, 3, 'forty-five'), wf(s, 3, 'forty-six'), wf(s, 3, 'fifty-three'), wf(s, 3, 'fifty-four'), wf(s, 3, 'ninety')]} />
    <Txt x={627} y={610} a={wf(s, 2, 'reads')} center size={58} color={G}>palindrome: reads the same both ways</Txt>
    <Board x={1340} y={150} wide />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const n = L0(s, 1);
  const w = (p: string, nth = 0) => wf(s, 0, p, nth);
  const u = (p: string, nth = 0) => wf(s, 1, p, nth);
  const flip = ease(f, w('flips'), 22);
  const hop = Math.sin(Math.PI * flip) * 26;
  const z = 1 - 0.7 * ease(f, w('just'), 12);
  const o = ease(f, u('one hundred'), 8);
  return (
    <>
      <PromptCard marks={[INF, INF, INF, w('zero')]} />
      <Chips x={PX} y={CHIPY} />
      <Show x={PX + 40} y={600} a={w('zero')} b={n}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Mini c={G} size={150}>3</Mini><Mini c={V} size={150}>0</Mini>
          <div style={{ width: 96, height: 62, marginLeft: 10, opacity: ease(f, w('allowed'), 8) }}><Tick /></div>
        </div>
      </Show>
      <Show x={520} y={600} a={w('flips') - 4} b={n}>
        <div style={{ position: 'absolute', left: 0, top: 45 }}><Arrow /></div>
        <div style={{ position: 'absolute', left: 120 + 166 * flip, top: -hop }}><Mini c={G} size={150}>3</Mini></div>
        <div style={{ position: 'absolute', left: 286 - 166 * flip, top: hop }}><Mini c={V} size={150} op={z}>0</Mini></div>
      </Show>
      <Bits x={1000} y={616} b={n} parts={[[<span key="e">=</span>, w("that's")], [<span key="3">3</span>, w('just'), G]]} size={110} />
      {f < n ? <Board x={1340} y={150} wide /> : (
        <Board x={1340} y={150} d={['1', '9']} top={ease(f, u('nineteen'), 8)} rev={ease(f, u('plus'), 10)} swap={ease(f, u('plus') + 4, 18)}
          sum={[{ t: '1', op: o }, { t: '1', op: o }, { t: '0', op: o }]} />
      )}
      <Show x={PX + 40} y={618} a={u('backwards')}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 60, fontWeight: 900 }}>
          <span style={{ marginRight: 14 }}>backwards:</span>
          {['zero', 'one', 'one'].map((p, i) => <Mini key={i} c={R} size={124} op={ease(f, i === 0 ? u('zero') : u('one', i), 7)}>{i ? 1 : 0}</Mini>)}
          <span style={{ marginLeft: 20, transform: `scale(${pop(f, u('not'))})` }}><Cross size={96} /></span>
        </div>
      </Show>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard />
    <Chips x={PX} y={CHIPY} />
    <RowFig x={150} y={640} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

const BX = 70;
const BY = 130;
const Setup: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const link = ease(f, c(1, 'swap'), 12) * (1 - ease(f, c(1, 'ones') - 10, 10));
  const q = L0(s, 2);
  const ones = c(1, 'ones'), tens = c(1, 'tens');
  const gh = f >= c(2, 'carry') - 10 ? 0.55 + 0.35 * Math.sin((f - c(2, 'carry')) / 7) : 0;
  const row = (y: number, name: string, color: string, a: number, u: string, v: string) => (
    <Show x={700} y={y} a={a} b={q}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900 }}>
        <span style={{ width: 200, color }}>{name}:</span><Mini c={u} size={120} /><span style={{ color: C.muted }}>+</span><Mini c={v} size={120} />
      </div>
    </Show>
  );
  return (
    <>
      <Board x={BX} y={BY} top={ease(f, 0, 10)} rev={ease(f, c(0, 'on'), 12)} swap={ease(f, c(0, 'reverse') - 6, 24)} sumOp={ease(f, c(0, 'add'), 10)} link={link}
        bands={[{ col: 2, op: Math.max(ease(f, ones, 10) * (1 - ease(f, tens - 8, 8)), ease(f, c(1, 'both'), 8) * (1 - ease(f, q, 8)), ease(f, c(0, 'column'), 8) * (1 - ease(f, c(0, 'column', 1) - 6, 8))) }, { col: 1, op: Math.max(ease(f, tens, 10) * (1 - ease(f, q, 8)), ease(f, c(0, 'column', 1), 8) * (1 - ease(f, L0(s, 1) + 4, 8))) }]}
        carries={[{ col: 1, op: gh }]} />
      <Txt x={700} y={290} a={c(0, 'stack')} b={L0(s, 1)} size={72}>number</Txt>
      <Txt x={700} y={420} a={c(0, 'reverse')} b={L0(s, 1)} size={72}>+ its reverse</Txt>
      <Txt x={700} y={190} a={c(1, 'digits')} b={q} size={64}>The two digits swap places</Txt>
      {row(320, 'ones', V, ones, V, G)}
      {row(480, 'tens', G, tens, G, V)}
      <Tag x={1300} y={414} a={c(1, 'same')} b={q} color={C.amber} size={64}>same pair</Tag>
      <Txt x={1240} y={270} a={c(2, 'question')} center size={72}>Does any column</Txt>
      <Txt x={1240} y={370} a={c(2, 'carry') - 6} center size={170} color={R}>carry?</Txt>
    </>
  );
};

const CaseBoxes: React.FC<{ active: number; det: number[]; res: [string, number][] }> = ({ active, det, res }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['No carry', 'Carry'].map((n, k) => (
        <div key={n} style={{ position: 'absolute', left: 600 + k * 640, top: 116, width: 620, height: 144, boxSizing: 'border-box', borderRadius: 26, border: `${k === active ? 7 : 4}px solid ${k === active ? C.ink : C.line}`, background: C.card, padding: '4px 28px', fontWeight: 900, lineHeight: 1.22, color: k === active || res[k][1] <= 0 ? C.ink : C.muted }}>
          <div style={{ fontSize: 54, color: k ? R : undefined, opacity: k === active || res[k][1] <= 0 ? 1 : 0.6 }}>{n}</div>
          <div style={{ fontSize: 48, opacity: ease(f, det[k], 8) }}>pair total {k ? '≥ 10' : '≤ 9'}</div>
          <div style={{ position: 'absolute', right: 30, top: 14, fontSize: 88, lineHeight: 1.15, color: OK, opacity: ease(f, res[k][1], 8) }}>{res[k][0]}</div>
        </div>
      ))}
    </>
  );
};

const Dots: React.FC<{ n: number; at: (i: number) => number; color?: string; size?: number; pitch?: number }> = ({ n, at: a, color = G, size = 36, pitch = 46 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'relative', height: size, width: pitch * 9 }}>{range(n).map((i) => <div key={i} style={{ position: 'absolute', left: i * pitch, width: size, height: size, borderRadius: size, background: color, opacity: ease(f, a(i), 5) }} />)}</div>;
};

const NoCarry: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const l1 = L0(s, 1), l5 = L0(s, 5);
  const same: Cell = f < c(0, 'both') ? {} : { t: <div style={{ width: 46, height: 46, borderRadius: 23, background: C.ink, opacity: ease(f, c(0, 'both'), 8) }} /> };
  const six: Cell = f < c(1, 'sixty-six') ? {} : { t: '6' };
  const go = c(4, 'step'), stop = c(4, 'until') - 6;
  // [label, ones range, count] frames of each row
  const cue = (t: number): [number, number, number] =>
    t === 1 ? [c(2, 'one'), c(2, 'zero'), c(2, 'nine')]
      : t === 2 ? [c(3, 'two'), c(3, 'zero'), c(3, 'eight')]
        : t === 9 ? [c(4, 'nine'), c(4, 'only'), c(4, 'ninety')]
          : range(3).map(() => Math.round(go + ((t - 3) / 5) * (stop - go))) as [number, number, number];
  const head = c(2, 'tens') - 8;
  return (
    <>
      <CaseBoxes active={0} det={[c(0, 'nine'), INF]} res={[['45', c(5, 'forty-five')], ['', INF]]} />
      {f < l1 ? <Board x={BX} y={BY} sum={[null, same, same]} arc={{ a: 1, op: ease(f, c(0, 'same'), 10) }} />
        : f < l5 && <Board x={BX} y={BY} d={['2', '4']} rev={ease(f, c(1, 'plus'), 10)} swap={ease(f, c(1, 'plus') + 2, 20)} sum={[null, six, six]} arc={{ a: 1, op: ease(f, c(1, 'with'), 10), mark: c(1, 'palindrome') > f ? 0 : pop(f, c(1, 'palindrome')) }} />}
      <Txt x={1230} y={400} a={c(0, 'both')} b={l1} center size={72}>tens column = ones column</Txt>
      <Txt x={1230} y={520} a={c(0, 'same')} b={l1} center size={72} color={OK}>same digit twice</Txt>
      <Txt x={1230} y={400} a={c(1, 'twenty-four')} b={L0(s, 2)} center size={72}>pair total: 2 + 4 = 6</Txt>
      <Txt x={1230} y={520} a={c(1, 'palindrome')} b={L0(s, 2)} center size={72} color={OK}>palindrome every time</Txt>
      {([['tens', 690, G], ['ones', 930, V], ['how many', 1700, C.ink]] as const).map(([h, x, col]) => <Txt key={h} x={x} y={261} a={head} center size={48} color={col}>{h}</Txt>)}
      {range(9).map((i) => {
        const t = i + 1;
        const [a, o, n] = cue(t);
        const y = 314 + i * 57;
        return (
          <div key={t}>
            <Txt x={690} y={y} a={a} center size={50} color={G}>{t}</Txt>
            <Txt x={930} y={y} a={o} center size={50} color={V}>{t === 9 ? '0' : `0 to ${9 - t}`}</Txt>
            <Show x={1130} y={y + 12} a={o}><Dots n={10 - t} at={(k) => (t <= 2 ? o + ((n - o - 8) * k) / 9 : n)} /></Show>
            <Txt x={1700} y={y} a={n} center size={50}>{10 - t}</Txt>
          </div>
        );
      })}
      <Txt x={1210} y={314 + 8 * 57} a={c(4, 'ninety')} size={50} color={C.muted}>just 90</Txt>
      <Bits x={70} y={330} parts={[['9', c(5, 'nine')], ['+\\,8', c(5, 'eight')], ['+\\,7', c(5, 'seven')]]} size={84} />
      <Bits x={70} y={450} parts={[['+\\cdots', c(5, 'all')], ['+\\,1', c(5, 'one')]]} size={84} />
      <Bits x={70} y={570} parts={[['=', c(5, 'makes')], ['45', c(5, 'forty-five'), OK]]} size={120} />
    </>
  );
};

const PAIRS = range(8).map((i) => [i + 2, 9 - i]);
const Carry: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const l = (i: number) => L0(s, i);
  const three = f >= c(0, 'three');
  const mt = (v: string, a: number): Cell => (f >= a ? { t: v, color: undefined, op: 1 } : {});
  const hund: Cell = f >= c(1, 'one') ? { t: '1', color: R } : three ? { t: '?' } : { op: 0.6 };
  const one: Cell = f >= c(1, 'one', 1) ? { t: '1' } : three ? { t: '?' } : {};
  const test = f >= l(3);
  const s121 = c(3, 'one hundred');
  const sum = test ? [mt('1', s121), mt('2', s121), mt('1', s121)] : [hund, three ? { t: '?' } : {}, one];
  const lit = ease(f, c(2, 'eleven'), 10);
  const ans = l(6);
  const tail = l(4);
  const pairAt = (i: number, k: number) =>
    i === 0 ? [c(4, 'two'), c(4, 'nine')][k] : i === 1 ? [c(4, 'three'), c(4, 'eight')][k]
      : i === 7 ? [c(4, 'nine', 1), c(4, 'two', 1)][k] : c(4, 'so') + (i - 2) * 5;
  return (
    <>
      <CaseBoxes active={1} det={[-INF, c(0, 'ten')]} res={[['45', -INF], ['8', c(5, 'eight')]]} />
      <Board x={BX} y={BY} d={test ? ['2', '9'] : undefined} rev={test ? ease(f, c(3, 'plus'), 9) : 1} swap={test ? ease(f, c(3, 'plus') + 2, 20) : 1} sum={sum}
        carries={[{ col: 1, op: test ? ease(f, c(3, 'is'), 8) : ease(f, c(0, 'columns'), 8) }, { col: 0, op: test ? ease(f, c(3, 'is'), 8) : ease(f, c(0, 'carry'), 8) }]}
        arc={test ? { a: 0, op: ease(f, c(3, 'palindrome') - 8, 10), mark: pop(f, c(3, 'palindrome')) } : { a: 0, op: ease(f, c(1, 'end'), 10) }} />
      <Txt x={1230} y={390} a={c(0, 'both')} b={l(1)} center size={72} color={R}>both columns carry</Txt>
      <Txt x={1230} y={510} a={c(0, 'three')} b={l(1)} center size={72}>3 digits in the sum</Txt>
      <Bits x={890} y={320} b={l(2)} size={92} parts={[['99', c(1, 'ninety-nine')], ['+', c(1, 'plus')], ['99', c(1, 'ninety-nine', 1)], ['<', c(1, 'under')], ['200', c(1, 'two')]]} />
      <Txt x={1230} y={490} a={c(1, 'starts')} b={l(2)} center size={72} color={R}>starts with 1</Txt>
      <Txt x={1230} y={600} a={c(1, 'end')} b={l(2)} center size={72} color={OK}>so it must end in 1</Txt>
      <Txt x={1230} y={300} a={c(2, "pair's")} b={tail} center size={56}>ones digit = last digit of the pair total</Txt>
      {range(9).map((i) => {
        const t = 10 + i;
        const a = c(2, 'ten') + ((c(2, 'eighteen') - c(2, 'ten')) * i) / 8;
        const is = t === 11;
        return (
          <Show key={t} x={604 + i * 140} y={410} a={a} b={tail}>
            <div style={{ width: 126, height: 112, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${is && lit > 0 ? OK : C.line}`, background: is && lit > 0 ? `${OK}33` : C.card, opacity: is ? 1 : 1 - 0.55 * lit, textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: '102px' }}><span style={{ color: C.muted }}>1</span><span style={{ color: is && lit > 0 ? OK : C.ink }}>{i}</span></div>
          </Show>
        );
      })}
      <Txt x={1230} y={570} a={c(2, 'ends')} b={l(3)} center size={72} color={OK}>only 11 ends in 1</Txt>
      <Bits x={997} y={580} b={tail} size={84} parts={[[<span key="n">29:</span>, c(3, 'twenty-nine')], [<span key="t">2 + 9 = 11</span>, c(3, 'ninety-two')]]} />
      <Txt x={1230} y={276} a={c(4, 'add')} center size={56}>pairs that add to 11</Txt>
      {PAIRS.map(([p, q], i) => (
        <div key={p} style={{ position: 'absolute', left: 620 + (i % 4) * 316, top: 350 + Math.floor(i / 4) * 90, width: 290, height: 80, borderRadius: 20, background: C.card, opacity: ease(f, pairAt(i, 0), 6), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontSize: 62, lineHeight: 1, fontWeight: 900 }}>
          <span style={{ color: G }}>{p}</span><span style={{ color: C.muted, fontSize: 50 }}>&amp;</span><span style={{ color: V, opacity: ease(f, pairAt(i, 1), 6) }}>{q}</span>
        </div>
      ))}
      <Bits x={810} y={536} size={64} parts={[[<span key="n">8 numbers,</span>, c(5, 'eight'), OK], [<span key="a">each sum is 121</span>, c(5, 'one')]]} />
      <div style={{ position: 'absolute', left: 890, top: 600, display: 'flex', gap: 22, alignItems: 'center', fontSize: 104, lineHeight: 1.15, fontWeight: 900 }}>
        {([['45', c(5, 'forty-five')], ['+', c(5, 'plus')], ['8', c(5, 'eight', 1)], ['=', c(5, 'makes')]] as const).map(([t, a]) => <span key={t} style={{ opacity: ease(f, a, 8) }}>{t}</span>)}
        {f < ans ? <span style={{ color: C.muted, opacity: ease(f, c(5, 'makes'), 8) }}>?</span> : <span style={{ color: OK, display: 'inline-block', marginLeft: 16, transform: `scale(${0.6 + 0.6 * pop(f, ans)})` }}>53</span>}
      </div>
      <Chips x={620} y={734} w={228} gap={24} a={c(5, 'forty-five')} tick={c(6, 'choice')} />
      <Confetti x={1420} y={680} start={ans} seed={784} />
      <Chime from={lineEnd(s, 6)} />
    </>
  );
};

const Two: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const l = (i: number) => L0(s, i);
  const g10 = ease(f, c(0, 'ten'), 8) * (1 - ease(f, l(1) + 20, 8));
  const g1 = ease(f, c(0, 'once'), 8) * (1 - ease(f, l(1) + 20, 8));
  const v1 = ease(f, c(1, 'one'), 8) * (1 - ease(f, l(2), 8));
  const v10 = ease(f, c(1, 'ten'), 8) * (1 - ease(f, l(2), 8));
  const l3 = l(3), l6 = l(6);
  const tip = c(8, 'when', 1);
  const X0 = 268, DX = 178;
  const sumAt = (t: number) =>
    t === 1 ? c(3, 'eleven') : t === 2 ? c(3, 'twenty-two') : t < 9 ? c(3, 'so') + (t - 3) * 2 : t === 9 ? c(3, 'ninety-nine')
      : t === 10 ? c(4, 'one') : t === 11 ? c(4, 'one', 1) : t < 18 ? c(4, 'so') + (t - 12) * 6 : c(4, 'ninety-eight');
  const totAt = (t: number) => (t < 10 ? c(3, 'one') + (t - 1) * 2 : c(4, 'ten') + (t - 10) * 3);
  const start1 = ease(f, c(5, 'start'), 10);
  const only = ease(f, c(5, 'only'), 10);
  const circ = ease(f, c(5, 'total'), 10);
  const rest = c(6, 'totals');
  const stairAt = (t: number) => (t === 4 ? c(6, 'four', 1) : rest + (t < 4 ? t - 1 : t - 2) * 5);
  return (
    <>
      <Show a={0} b={l3}>
        {(['10', '1'] as const).map((h, i) => <div key={h} style={{ position: 'absolute', left: 350 + i * 170, top: 290, width: 140, textAlign: 'center', fontSize: 64, lineHeight: 1.2, fontWeight: 900, color: C.muted }}>{h}</div>)}
        {([['number', 380, G, V, g10, v1], ['reverse', 550, V, G, v10, g1]] as const).map(([n, y, a, b, h1, h2]) => (
          <div key={n}>
            <div style={{ position: 'absolute', left: 80, top: y + 38, fontSize: 60, lineHeight: 1.1, fontWeight: 900 }}>{n}</div>
            <div style={{ position: 'absolute', left: 350, top: y }}><Mini c={a} size={140} hl={h1} /></div>
            <div style={{ position: 'absolute', left: 520, top: y }}><Mini c={b} size={140} hl={h2} /></div>
          </div>
        ))}
      </Show>
      <Show x={800} y={388} a={c(0, 'tens')} b={l3}><div style={{ display: 'flex', gap: 24, alignItems: 'center', fontSize: 60, fontWeight: 900, color: G }}><Mini c={G} size={110} />tens</div></Show>
      <Bits x={1130} y={396} b={l3} size={80} parts={[['10', c(0, 'ten'), G], ['+\\,1', c(0, 'once'), G], ['{=}\\;11', c(1, 'eleven'), G], [<span key="t">times</span>, c(1, 'times'), G]]} />
      <Show x={800} y={564} a={c(1, 'ones')} b={l3}><div style={{ display: 'flex', gap: 24, alignItems: 'center', fontSize: 60, fontWeight: 900, color: V }}><Mini c={V} size={110} />ones</div></Show>
      <Bits x={1130} y={572} b={l3} size={80} parts={[['1', c(1, 'one'), V], ['+\\,10', c(1, 'ten'), V], ['{=}\\;11', c(1, 'eleven', 1), V], [<span key="t">times</span>, c(1, 'times', 1), V]]} />
      <Bits x={480} y={130} b={tip - 4} size={84} parts={[[<span key="s">sum =</span>, c(2, 'sum')], [<span key="e">11 ×</span>, c(2, 'eleven')], [<span key="d">digit total</span>, c(2, 'digit')]]} />
      {/* the 18 sums */}
      {[0, 1].map((r) => (
        <div key={r}>
          <Txt x={50} y={(r ? 570 : 290) + 6} a={totAt(r ? 10 : 1)} b={l6} size={50} color={C.muted}>total</Txt>
          <Txt x={50} y={(r ? 570 : 290) + 92} a={sumAt(r ? 10 : 1)} b={l6} size={50} color={C.muted}>sum</Txt>
        </div>
      ))}
      {range(18).map((i) => {
        const t = i + 1, r = t > 9 ? 1 : 0, x = X0 + (i % 9) * DX, y = r ? 570 : 290;
        const is = t === 11;
        const good = r === 0 ? ease(f, c(3, 'palindromes'), 8) : is ? only : 0;
        const dim = r && !is ? 1 - 0.55 * only : 1;
        const sum = String(11 * t);
        return (
          <div key={t}>
            <Txt x={x} y={y} a={totAt(t)} b={l6} center size={56}><span style={{ display: 'inline-block', width: 84, textAlign: 'center', borderRadius: 40, background: is && circ > 0 ? OK : 'transparent', color: is && circ > 0 ? '#fff' : C.ink }}>{t}</span></Txt>
            <Show x={x} y={y + 80} a={sumAt(t)} b={l6} center>
              <div style={{ width: 164, height: 94, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${good > 0.5 ? OK : C.line}`, background: good > 0.5 ? `${OK}2a` : C.card, textAlign: 'center', fontSize: 64, lineHeight: '84px', fontWeight: 900, color: good > 0.5 ? OK : C.ink, opacity: dim }}>
                {r ? <><span style={{ color: start1 > 0.5 && !is ? R : undefined }}>1</span>{sum.slice(1)}</> : sum}
              </div>
            </Show>
          </div>
        );
      })}
      {/* counting by total */}
      <Txt x={80} y={290} a={l6 + 2} b={tip - 4} size={60}>total 4, by tens digit:</Txt>
      {[13, 22, 31, 40].map((n, i) => (
        <Show key={n} x={80 + i * 230} y={384} a={c(6, 'one') + ((c(6, 'four', 1) - 28 - c(6, 'one')) * i) / 3} b={tip - 4}>
          <div style={{ width: 204, height: 124, borderRadius: 24, background: C.card, textAlign: 'center', fontSize: 88, lineHeight: '124px', fontWeight: 900 }}><span style={{ color: G }}>{Math.floor(n / 10)}</span><span style={{ color: V }}>{n % 10}</span></div>
        </Show>
      ))}
      <Txt x={1240} y={256} a={c(6, 'four', 1)} b={tip - 4} size={48} color={C.muted}>total</Txt>
      <Txt x={1420} y={256} a={c(6, 'four', 1)} b={tip - 4} size={48} color={C.muted}>how many</Txt>
      {range(9).map((i) => {
        const t = i + 1;
        return (
          <div key={t}>
            <Txt x={1295} y={316 + i * 57} a={stairAt(t)} b={tip - 4} center size={50} color={t === 4 && f < rest ? OK : C.ink}>{t}</Txt>
            <Show x={1420} y={328 + i * 57} a={stairAt(t)} b={tip - 4}><Dots n={t} at={() => stairAt(t)} /></Show>
          </div>
        );
      })}
      <Bits x={80} y={552} b={tip - 4} size={80} parts={[['1', c(7, 'one')], ['+\\,2', c(7, 'two')], ['+\\cdots', c(7, 'all')], ['+\\,9', c(7, 'nine')], ['{=}\\;45', c(7, 'forty-five'), OK]]} />
      <Bits x={80} y={690} b={tip - 4} size={96} parts={[['45', c(7, 'plus', 1)], ['+\\,8', c(7, 'eight')], ['=', c(7, 'eleven')], ['53', c(7, 'fifty-three'), OK], [<Tick key="t" size={84} />, c(7, 'again')]]} />
      <Show x={960} y={300} a={tip} center>
        <div style={{ borderRadius: 36, border: `7px solid ${V}`, background: C.card, textAlign: 'center', padding: '44px 80px', fontWeight: 900, lineHeight: 1.3 }}>
          <div style={{ fontSize: 60, color: V }}>When to pick this way</div>
          <div style={{ fontSize: 76 }}>You want every sum in one formula</div>
          <div style={{ fontSize: 76, color: G, opacity: ease(f, c(8, 'formula'), 8) }}>sum = 11 × digit total</div>
        </div>
      </Show>
    </>
  );
};

const TrapCard: React.FC<{ k: 0 | 1 | 2 | 3; letter: string; val: string; a: number; children: React.ReactNode }> = ({ k, letter, val, a, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: k % 2 ? 970 : 50, top: k > 1 ? 482 : 116, width: 900, height: 352, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${R}`, background: '#fff', ...fadeUp(f, a, 12) }}>
      <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 76, lineHeight: 1.2, fontWeight: 900, color: R }}><span style={{ fontSize: 54, color: C.muted, marginRight: 18 }}>{letter}</span>{val}</div>
      {children}
    </div>
  );
};
const Struck: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ position: 'relative', display: 'inline-block' }}>{children}<span style={{ position: 'absolute', left: -6, top: '50%', height: 8, borderRadius: 4, width: `calc(${ease(f, a, 12) * 100}% + ${f >= a ? 12 : 0}px)`, background: R }} /></span>;
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const l = (i: number) => L0(s, i);
  const eight = c(2, 'eight');
  return (
    <>
      <TrapCard k={0} letter="A" val="45" a={l(0)}>
        <Show x={30} y={124} a={c(0, 'stops')}>
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ width: 400, height: 190, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${OK}`, background: `${OK}22`, textAlign: 'center', fontWeight: 900, fontSize: 54, lineHeight: 1.4, paddingTop: 12 }}>No carry<div style={{ fontSize: 66, lineHeight: 1.2, color: OK }}>45</div></div>
            <div style={{ width: 400, height: 190, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${C.muted}`, textAlign: 'center', fontWeight: 900, fontSize: 54, lineHeight: 1.4, paddingTop: 12, color: C.muted }}>Carry<div style={{ fontSize: 54, lineHeight: 1.4, color: R, opacity: ease(f, c(0, 'misses'), 8) }}>missed: 121</div></div>
          </div>
        </Show>
      </TrapCard>
      <TrapCard k={1} letter="B" val="46" a={l(1)}>
        <Show x={330} y={22} a={c(1, 'added')}><Tex tex={T`45 + 1 = 46`} size={64} /></Show>
        {PAIRS.map(([p, q], i) => <Txt key={p} x={34 + (i % 4) * 118} y={136 + Math.floor(i / 4) * 92} a={eight + i * 3} size={64}><span style={{ color: G }}>{p}</span><span style={{ color: V }}>{q}</span></Txt>)}
        <Show x={510} y={136} a={c(2, 'land')}>
          <svg width={150} height={172}><path d="M4 40 C 60 40, 70 86, 124 86 M4 132 C 60 132, 70 86, 124 86 M100 64 L126 86 L100 108" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Show>
        <Txt x={672} y={162} a={c(2, 'one')} size={96} color={OK}>121</Txt>
      </TrapCard>
      <TrapCard k={2} letter="D" val="54" a={l(3)}>
        <Show x={330} y={22} a={c(3, 'nine')}><Tex tex={T`45 + 9 = 54`} size={64} /></Show>
        <Txt x={34} y={128} a={c(3, 'pairs')} size={56}>9 pairs for total 11?</Txt>
        <Txt x={34} y={222} a={c(3, 'one')} size={72}><Struck a={c(3, "isn't")}><span style={{ color: G }}>1</span> &amp; <span style={{ color: V, opacity: ease(f, c(3, 'ten'), 6) }}>10</span></Struck></Txt>
        <Txt x={310} y={236} a={c(3, 'ten', 1)} size={54} color={R}>10 is not a digit</Txt>
      </TrapCard>
      <TrapCard k={3} letter="E" val="90" a={l(4)}>
        <Txt x={278} y={32} a={c(4, 'every')} size={50}>every two-digit number</Txt>
        <Txt x={34} y={112} a={c(4, 'multiples')} size={52}><Struck a={c(5, 'not')}>multiple of 11 <Arrow size={36} /> palindrome</Struck></Txt>
        <Bits x={34} y={180} size={64} parts={[['39', c(5, 'thirty-nine')], ['+\\,93', c(5, 'ninety-three')], ['{=}\\;132', c(5, 'one')]]} />
        <Bits x={34} y={258} size={64} parts={[['{=}\\;12\\times 11', c(5, 'twelve')], [<Cross key="x" size={56} />, c(5, 'not'), R], [<span key="n" style={{ fontSize: 48 }}>not a palindrome</span>, c(5, 'not'), R]]} />
      </TrapCard>
    </>
  );
};

const VariantCard: React.FC<{ marks?: number[] }> = ({ marks = [INF, INF, INF] }) => (
  <div style={{ position: 'absolute', left: PX, top: 140, width: 1140, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 44px', fontSize: 60, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <span style={{ color: V, fontWeight: 900 }}>Your turn: </span>start with an <span style={{ whiteSpace: 'nowrap' }}><Mark on={marks[0]}>even two-digit number</Mark></span> and add <Mark on={marks[1]}>its reverse</Mark>. For how many even two-digit numbers is the sum a <Mark on={marks[2]}>palindrome</Mark>?
  </div>
);
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const e = <span style={{ opacity: ease(f, wf(s, 0, 'even'), 8) }}>even</span>;
  return (
    <>
      <VariantCard marks={[wf(s, 0, 'even'), wf(s, 0, 'its'), wf(s, 1, 'palindrome')]} />
      <Txt x={630} y={640} a={wf(s, 1, 'how')} center size={110} color={V}>How many?</Txt>
      <Board x={1340} y={150} wide d={[null, <span key="e" style={{ fontSize: 48 }}>{e}</span>]} rev={ease(f, wf(s, 0, 'add'), 10)} sumOp={ease(f, wf(s, 0, 'add'), 10)} swap={ease(f, wf(s, 0, 'its'), 22)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard />
    <RowFig x={150} y={650} ones="even" />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const rows = [
    { o: 0, chip: c(0, 'zero'), t: c(1, 'tens'), n: c(1, 'nine', 1) },
    { o: 2, chip: c(0, 'two', 1), t: c(2, 'two'), n: c(2, 'seven') },
    { o: 4, chip: c(0, 'four'), t: c(2, 'four'), n: c(2, 'five') },
    { o: 6, chip: c(0, 'six'), t: c(2, 'six'), n: c(2, 'three') },
    { o: 8, chip: c(0, 'eight'), t: c(2, 'eight'), n: c(2, 'one') },
  ];
  const end = [9, 7, 5, 3, 1];
  const ans = L0(s, 4);
  return (
    <>
      <Txt x={140} y={136} a={c(0, 'ones')} center size={52} color={V}>ones</Txt>
      <Txt x={385} y={136} a={c(1, 'tens') - 6} center size={52} color={G}>tens</Txt>
      <Txt x={1060} y={136} a={c(1, 'tens') - 6} center size={52}>how many</Txt>
      {rows.map((r, i) => (
        <div key={r.o}>
          <Show x={85} y={214 + i * 122} a={r.chip}><Mini c={V} size={108}>{r.o}</Mini></Show>
          <Txt x={385} y={232 + i * 122} a={i ? r.t : c(1, 'one')} center size={60} color={G}>{end[i] === 1 ? '1' : `1 to ${end[i]}`}</Txt>
          <Show x={530} y={250 + i * 122} a={i ? r.t : c(1, 'one')}><Dots n={end[i]} at={(k) => (i ? r.t : c(1, 'one')) + ((r.n - (i ? r.t : c(1, 'one')) - 6) * k) / 9} /></Show>
          <Txt x={1060} y={222 + i * 122} a={r.n} center size={76}>{end[i]}</Txt>
        </div>
      ))}
      <Show x={1240} y={130} a={c(0, 'cases')}>
        <div style={{ position: 'relative', width: 610, height: 160, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${C.line}`, background: C.card, padding: '8px 32px', fontSize: 60, lineHeight: 1.2, fontWeight: 900 }}>No carry
          <div style={{ fontSize: 48, lineHeight: 1.3, opacity: ease(f, c(1, 'no'), 8) }}>pair total ≤ 9</div>
          <span style={{ position: 'absolute', right: 32, top: 30, fontSize: 88, lineHeight: 1, color: OK, opacity: ease(f, c(2, 'twenty-five'), 8) }}>25</span>
        </div>
      </Show>
      <Show x={1240} y={304} a={c(0, 'cases')}>
        <div style={{ position: 'relative', width: 610, height: 300, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${C.line}`, background: C.card, padding: '12px 32px', fontSize: 60, lineHeight: 1.3, fontWeight: 900 }}>Carry<span style={{ opacity: ease(f, c(3, 'total'), 8) }}>: total 11</span>
          <span style={{ position: 'absolute', right: 32, top: 140, fontSize: 88, lineHeight: 1, color: OK, opacity: ease(f, c(3, 'four more'), 8) }}>+ 4</span>
        </div>
      </Show>
      {['ninety-two', 'seventy-four', 'fifty-six', 'thirty-eight'].map((p, i) => (
        <Txt key={p} x={1276 + (i % 2) * 160} y={404 + Math.floor(i / 2) * 92} a={c(3, p)} size={76}><span style={{ color: G }}>{[9, 7, 5, 3][i]}</span><span style={{ color: V }}>{[2, 4, 6, 8][i]}</span></Txt>
      ))}
      <Bits x={1246} y={676} size={80} parts={[['25', c(3, 'four more')], ['+\\,4', c(3, 'four more')], ['=', c(3, 'four more')]]} />
      {f >= ans && <div style={{ position: 'absolute', left: 1590, top: 618, width: 270, textAlign: 'center', fontSize: 180, lineHeight: 1.2, fontWeight: 900, color: OK, transform: `scale(${pop(f, ans)})` }}>29</div>}
      <Chime from={lineEnd(s, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, nth = 0) => wf(s, i, p, nth);
  const box = (x: number, color: string, name: string, n: string, a: number, eg: string) => (
    <div style={{ position: 'absolute', left: x, top: 200, width: 640, height: 320, boxSizing: 'border-box', borderRadius: 34, border: `7px solid ${color}`, background: C.card, textAlign: 'center', fontWeight: 900, padding: '18px 0', ...fadeUp(f, a, 12) }}>
      <div style={{ fontSize: 66, lineHeight: 1.2, color }}>{name}</div>
      <div style={{ fontSize: 56, lineHeight: 1.3 }}>{eg}</div>
      <div style={{ fontSize: 110, lineHeight: 1.2, opacity: ease(f, c(1, 'check'), 8) }}>{n}</div>
    </div>
  );
  return (
    <>
      <Show x={960} y={230} a={2} b={L0(s, 1)} center>
        <div style={{ borderRadius: 36, border: `7px solid ${G}`, background: C.card, textAlign: 'center', padding: '44px 90px', fontWeight: 900, lineHeight: 1.4 }}>
          <div style={{ fontSize: 66 }}>Write the sum in terms of the digits</div>
          <div style={{ fontSize: 96, color: G, opacity: ease(f, c(0, 'eleven'), 8) }}>sum = 11 × digit total</div>
        </div>
      </Show>
      {f >= L0(s, 1) && (
        <>
          {box(280, G, 'No carry', '45', c(1, 'no'), 'digit total ≤ 9')}
          {box(1000, R, 'Carry', '8', c(1, 'carry', 1), 'digit total 11')}
        </>
      )}
      <Show x={960} y={590} a={c(1, 'add')} center><Tex tex="45 + 8 = 53" size={130} color={OK} /></Show>
      <SignOff start={L0(s, 2)} text="Flip, add, and look!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-setup': Setup, 'sol1-nocarry': NoCarry, 'sol1-carry': Carry, sol2: Two,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Both', <span key="w" style={{ color: R }}>Ways?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Board x={70} y={-90} s={1.12} labels={0} d={['?', '?']} arc={{ a: 1, op: 1 }} />
    </div>
  </ThumbFrame>
);
