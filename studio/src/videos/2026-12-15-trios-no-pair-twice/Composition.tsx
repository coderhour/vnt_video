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

export const SLUG = '2026-12-15-trios-no-pair-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const HUES = [GRN, VIO, AMB, '#2f9bff', '#e8590c', '#0aa5b8', '#d6336c', '#7c8a1f'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken word / phrase in line i (word timing, words.json). Words are matched as stored (e.g. twenty-four). */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- geometry ----------
type Pt = [number, number];
const rowPos = (k: number): Pt => [960 + (k - 4.5) * 150, 330];
const rowPos6 = (k: number): Pt => [960 + (k - 3.5) * 150, 460];
const circ = (k: number, cx: number, cy: number, r: number, n = 8): Pt => {
  const a = ((-90 + (360 / n) * (k - 1)) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const shift = (trio: number[], s: number, n = 8) => trio.map((k) => ((k - 1 + s) % n) + 1);

type TokState = 'normal' | 'grey' | 'amber' | 'red';
const Tok: React.FC<{ x: number; y: number; n: number | string; r?: number; fs?: number; start?: number; end?: number; state?: TokState; ring?: string }> = ({
  x, y, n, r = 38, fs = 48, start = -30, end = INF, state = 'normal', ring,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const grey = state === 'grey';
  const col = ring ?? (state === 'amber' ? AMB : state === 'red' ? RED : grey ? '#b8bdca' : '#333333');
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: grey ? '#e6e8ef' : '#fff', border: `4px solid ${col}`,
      color: grey ? '#9aa1b0' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7),
      boxShadow: ring || state === 'amber' || state === 'red' ? `0 0 16px ${col}` : '0 3px 10px rgba(30,40,80,0.12)' }}>
      {n}
    </div>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
/** A trio drawn as a filled triangle (25% fill + stroke), fading in at `start`. */
const Tri: React.FC<{ pts: Pt[]; color: string; start: number; end?: number; sw?: number; dim?: number; dash?: boolean; fillOp?: number }> = ({ pts, color, start, end = INF, sw = 6, dim = 1, dash = false, fillOp = 0.25 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim;
  return (
    <Svg>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={fillOp * o} stroke={color} strokeOpacity={o} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} />
    </Svg>
  );
};
/** A line that grows from a to b. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number; dash?: boolean; dur?: number; op?: number }> = ({ a, b, color, start, end = INF, w = 7, dash = false, dur = 10, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return (
    <Svg>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 16' : undefined} opacity={op * (1 - ease(f, end - 7, 7))} />
    </Svg>
  );
};
/** Rounded bracket over the row layout joining the tokens of a trio. */
const Bracket: React.FC<{ ids: number[]; level: number; color: string; start: number; end?: number; pos?: (k: number) => Pt }> = ({ ids, level, color, start, end = INF, pos = rowPos }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xs = ids.map((k) => pos(k)[0]);
  const y0 = pos(1)[1] - 44;
  const yb = y0 - 34 - level * 40;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  return (
    <Svg>
      <g stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={o}>
        <path d={`M ${x0} ${yb} L ${x0 + (x1 - x0) * ease(f, start, 12)} ${yb}`} />
        {xs.map((x, i) => <line key={i} x1={x} y1={yb} x2={x} y2={y0} />)}
      </g>
    </Svg>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number }> = ({ x = 60, y = 170, w, m = INF }) => {
  const f = useCurrentFrame();
  const sz = 48;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the largest number of <Tex tex={T`3`} size={sz} />-element subsets of <Tex tex={T`\{1, 2, \ldots, 8\}`} size={sz} /> that can be chosen so that any two chosen subsets have {mk(m, 'at most one element in common')}?
    </div>
  );
};
const CH = ['7', '8', '9', '10', '28'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; end?: number }> = ({ x, y, size, pulses = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span> {c}
          </div>
        );
      })}
    </div>
  );
};
/** Vertical choice stack (used where the circle needs the width). */
const ChoiceStack: React.FC<{ x: number; y: number; start: number; greenAt: number }> = ({ x, y, start, greenAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {CH.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * 100, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start + i * 3, 8), transform: `scale(${gp})`, transformOrigin: '0 50%' }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </>
  );
};

const Fig: React.FC<{ n?: number; pos: (k: number) => Pt; start?: number; r?: number; fs?: number }> = ({ n = 8, pos, start, r, fs }) => (
  <>{Array.from({ length: n }, (_, i) => { const p = pos(i + 1); return <Tok key={i} x={p[0]} y={p[1]} n={i + 1} start={start} r={r} fs={fs} />; })}</>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Bracket ids={[1, 2, 4]} level={0} color={GRN} start={wf(scene, 0, 'threes')} />
    <Bracket ids={[1, 3, 5]} level={1} color={VIO} start={wf(scene, 0, 'twice', -30)} />
    <Fig pos={rowPos} />
    <Label x={60} y={175} center={false} size={52} color={VIO} start={4}>Beatrix</Label>
    <Label x={960} y={560} start={wf(scene, 0, 'no')} size={84} weight={900}>No pair twice</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'seven'), wf(scene, 3, 'eight'), wf(scene, 3, 'nine'), wf(scene, 3, 'ten'), wf(scene, 3, 'twenty-eight')];
  return (
    <>
      <QCard w={1800} m={wf(scene, 2, 'at most one')} />
      <ChoiceRow x={120} y={560} size={60} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sh = wf(scene, 1, 'two', 0, 0);
  return (
    <>
      <Bracket ids={[1, 2, 4]} level={0} color={GRN} start={wf(scene, 0, 'trio')} />
      <Bracket ids={[1, 2, 6]} level={1} color={RED} start={sh - 40} end={INF} />
      <Fig pos={rowPos} />
      <Chip x={rowPos(1)[0]} y={rowPos(1)[1] + 70} center start={wf(scene, 1, 'pair')} color={RED} soft size={52}>1–2 ✗</Chip>
      <Label x={960} y={540} start={wf(scene, 1, 'in')} size={64} weight={900} color={RED}>pair 1–2 used twice</Label>
      <Label x={960} y={470} start={wf(scene, 0, 'like')} size={56} weight={800} end={wf(scene, 1, 'so')}>a trio: 3 numbers</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1220} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: one number's view ----------
const P1: Pt = [420, 470];
const PX = 1050;
const PP = (k: number): Pt => [PX, 250 + (k - 2) * 88];
const Bound: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t = (i: number, w: string, o = 0, n = 0) => wf(scene, i, w, o, n);
  const partnerStart: Record<number, number> = {
    2: t(1, 'two'), 3: t(1, 'three'), 4: t(1, 'three', 14), 5: t(1, 'three', 28), 6: t(1, 'three', 40), 7: t(1, 'up', 4), 8: t(1, 'eight'),
  };
  const grey: Record<number, number> = { 2: t(2, 'two', 0, 1), 4: t(2, 'four'), 3: L(3) + 10, 5: L(3) + 24, 6: L(3) + 40, 7: L(3) + 54 };
  const tr = (ids: number[], s: number, c: string) => <Tri pts={[P1, ...ids.map((k) => PP(k))]} color={c} start={s} />;
  return (
    <>
      <Seg a={P1} b={PP(2)} color={GRN} start={t(2, 'two', 0, 1)} />
      <Seg a={P1} b={PP(4)} color={GRN} start={t(2, 'four')} />
      {tr([2, 4], t(2, 'four', 10), GRN)}
      <Seg a={P1} b={PP(3)} color={VIO} start={L(3) + 10} />
      <Seg a={P1} b={PP(5)} color={VIO} start={L(3) + 24} />
      {tr([3, 5], L(3) + 32, VIO)}
      <Seg a={P1} b={PP(6)} color={AMB} start={L(3) + 40} />
      <Seg a={P1} b={PP(7)} color={AMB} start={L(3) + 54} />
      {tr([6, 7], L(3) + 62, AMB)}
      <Tok x={P1[0]} y={P1[1]} n={1} r={64} fs={80} start={t(0, 'one', 0, 1) - 6} />
      {[2, 3, 4, 5, 6, 7, 8].map((k) => (
        <Tok key={k} x={PP(k)[0]} y={PP(k)[1]} n={k} start={partnerStart[k]} />
      ))}
      {/* greyed overlays (partners used up) */}
      {[2, 3, 4, 5, 6, 7].map((k) => (
        <Tok key={`g${k}`} x={PP(k)[0]} y={PP(k)[1]} n={k} start={grey[k]} state="grey" />
      ))}
      <Tok x={PP(8)[0]} y={PP(8)[1]} n={8} start={t(3, 'left')} state="amber" />
      <Label x={PX + 70} y={PP(8)[1] - 28} center={false} size={48} color={AMB} start={t(3, 'left')} end={L(4)}>left over</Label>
      <Chip x={1280} y={260} start={t(1, 'seven')} color={GRN} soft size={52}>7 partners</Chip>
      <EqSplit x={1280} y={370} size={64} end={L(5)} parts={[[W('3 trios'), t(3, 'three')], [W('→ 6 partners'), t(3, 'six')]]} />
      <EqSplit x={1280} y={470} size={64} end={L(5)} parts={[[<span style={{ color: RED }}>4 trios</span>, t(4, 'fourth')], [<span style={{ color: RED }}>→ 8 partners</span>, t(4, 'eight')]]} />
      <Label x={1280} y={575} center={false} size={56} color={RED} start={t(4, 'seven', -4)} end={L(5)}>only 7 ✗</Label>
      <Label x={1280} y={400} center={false} w={580} size={64} weight={900} start={t(5, 'at')} color={GRN}>each number:</Label>
      <EqSplit x={1280} y={490} size={72} parts={[[T`\le`, t(5, 'at')], [T`3 \text{ trios}`, t(5, 'three')]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: counting spots ----------
const Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colX = (k: number) => 960 + (k - 4.5) * 150;
  const sY = (r: number) => 330 + r * 82;
  const grp = t1(scene);
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <Tok key={i} x={colX(i + 1)} y={250} n={i + 1} start={wf(scene, 0, 'eight') + i * 3} />
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const c = i % 8, r = Math.floor(i / 8);
        const s = wf(scene, 0, 'three') + r * 10 + c;
        const g = Math.floor(i / 3);
        const colored = f >= grp;
        return (
          <div key={i} style={{ position: 'absolute', left: colX(c + 1) - 32, top: sY(r) - 32 + 40, width: 64, height: 64, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${colored ? HUES[g] : MET}`, background: colored ? `${HUES[g]}33` : '#fff',
            opacity: ease(f, s, 6), transform: `scale(${Math.min(1.1, pop(f, s))})` }} />
        );
      })}
      <EqSplit x={100} y={640} parts={[[T`8 \times 3 =`, wf(scene, 0, 'at', 0, 1)], [T`24`, wf(scene, 0, 'twenty-four')]]} />
      <Label x={100} y={735} center={false} size={48} color={MET} start={grp}>1 trio = 3 spots</Label>
      <EqSplit x={1000} y={640} parts={[[T`24 \div 3 =`, wf(scene, 1, 'twenty-four')], [T`8`, wf(scene, 1, 'is', 0)]]} lastColor={C.ink} />
      <Chip x={1000} y={745} start={wf(scene, 1, 'ceiling')} color={MET} soft size={52}>at most 8 trios</Chip>
    </>
  );
};
const t1 = (s: Scene) => wf(s, 1, 'three');

// ---------- solution 1: build around the circle ----------
const CC: Pt = [960, 470];
const CR = 300;
const cp = (k: number): Pt => circ(k, CC[0], CC[1], CR);
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, w: string, o = 0, n = 0) => wf(scene, i, w, o, n);
  const L = (i: number) => at(scene, i);
  const move = ease(f, t(0, "let's"), 40);
  const pos = (k: number): Pt => lerp(rowPos(k), cp(k), move);
  const base = t(2, 'keep') - 10;
  const T0 = t(1, 'four') + 6;
  const times = [T0, t(2, 'five'), t(2, 'six'), base, base + 12, base + 24, base + 36, base + 48];
  const n = times.filter((x) => f >= x).length;
  const trio = [1, 2, 4];
  const edgeCls = (d: number) => Array.from({ length: 8 }, (_, i) => [i + 1, ((i + d) % 8) + 1] as [number, number]);
  // hold all 8 triangles together for >= 1 s before the edge-type pass (shifted later when the voice is early)
  const D = Math.max(0, times[7] + 36 - t(3, 'neighbors'));
  const passes: [number, string, number, string][] = [[t(3, 'neighbors') + D, GRN, 1, 'neighbors'], [t(3, 'two') + D, VIO, 2, '2 apart'], [t(3, 'three') + D, AMB, 3, '3 apart']];
  const triDim = 1 - 0.78 * ease(f, L(3) + D, 10);
  const diam = t(4, 'straight');
  const green = t(6, 'eight');
  return (
    <>
      {times.map((s, i) => {
        const v = shift(trio, i).map((k) => cp(k));
        const newest = f >= s && (i === 7 || f < times[i + 1]) && f < L(3) + D;
        return <Tri key={i} pts={v} color={HUES[i]} start={s} dim={triDim} sw={newest ? 11 : 5} />;
      })}
      {/* L2 step arcs */}
      <Label x={1190} y={150} center={false} size={52} color={GRN} start={t(1, 'one', 0, 1)} end={L(2)}>step 1</Label>
      <Label x={1205} y={340} center={false} size={52} color={GRN} start={t(1, 'two', 0, 1)} end={L(2)}>step 2</Label>
      <Label x={860} y={380} center={false} size={52} color={AMB} start={t(1, 'three')} end={L(2)}>step 3</Label>
      {/* L4: edge classes */}
      {passes.map(([s, c, d]) => edgeCls(d).map(([a, b], i) => (
        <Seg key={`${d}-${i}`} a={cp(a)} b={cp(b)} color={c} start={s + i} end={INF} w={9} dur={6} op={f >= L(5) ? 0.35 : 1} />
      )))}
      {/* L5: diameters */}
      {[1, 2, 3, 4].map((k) => <Seg key={k} a={cp(k)} b={cp(k + 4)} color={MET} start={diam + (k - 1) * 4} w={8} dash dur={8} />)}
      {Array.from({ length: 8 }, (_, i) => { const p = pos(i + 1); return <Tok key={i} x={p[0]} y={p[1]} n={i + 1} />; })}
      {/* counter + legend */}
      <Label x={1480} y={270} center={false} size={110} weight={900} start={times[0]} end={L(3) + D}>×{n}</Label>
      {passes.map(([s, c, , name], i) => (
        <Chip key={name} x={1370} y={250 + i * 90} start={s} end={L(6)} color={c} soft size={48}>{name}</Chip>
      ))}
      <Chip x={1370} y={520} start={t(4, 'never')} end={L(6)} color={MET} soft size={48}>across: never used</Chip>
      <ChoiceStack x={90} y={250} start={L(5)} greenAt={green} />
      <Confetti x={1560} y={600} start={lineEnd(scene, 6)} seed={3} />
      <Badge x={1560} y={600} value="8" start={green} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: count the pairs ----------
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, o = 0, n = 0) => wf(scene, i, w, o, n);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <EqSplit x={100} y={170} parts={[[T`\dfrac{8 \times 7}{2} =`, t(0, 'eight', 0, 1)], [T`28`, t(0, 'twenty-eight')]]} />
      <Label x={100} y={335} center={false} size={52} start={t(1, 'trio')}>each trio: <span style={{ color: VIO }}>3 pairs</span></Label>
      <EqSplit x={100} y={415} parts={[[T`\dfrac{28}{3} =`, t(2, 'twenty-eight')], [T`9\dfrac{1}{3}`, t(2, 'nine')]]} />
      <Chip x={100} y={575} start={t(2, 'most', 0)} color={MET} soft size={52}>≤ 9 trios</Chip>
      <Strike x={90} y={620} w={330} start={t(5, 'nine')} />
      <EqSplit x={1000} y={160} parts={[[T`9 \times 3 =`, t(3, 'nine', 0, 1)], [T`27`, t(3, 'twenty-seven')]]} />
      <EqSplit x={1000} y={250} parts={[[T`8 \times 3 =`, t(4, 'at')], [T`24`, t(4, 'twenty-four')]]} />
      <EqSplit x={1000} y={340} parts={[[T`27 > 24`, t(4, 'twenty-four', 8)]]} />
      <Chip x={1000} y={440} start={t(4, 'four')} color={VIO} soft size={52}>some number in 4 trios</Chip>
      <Label x={1000} y={540} center={false} size={52} color={RED} start={t(5, 'eight', 0)}>4 trios need 8 partners &gt; 7 ✗</Label>
      <Label x={1000} y={620} center={false} size={52} color={RED} start={t(5, 'nine')}>9 fails</Label>
      <Card x={100} y={725} w={1700} h={100} start={t(6, 'when')} color={VIO} />
      <Label x={960} y={747} start={t(6, 'when', 4)} size={52} weight={900}>Pairs give a quick ceiling; one number can lower it.</Label>
    </>
  );
};

// ---------- traps ----------
const circ7 = (k: number): Pt => circ(k, 960, 490, 250, 7);
const FANO7 = [[1, 2, 4], [2, 3, 5], [3, 4, 6], [4, 5, 7], [1, 5, 6], [2, 6, 7], [1, 3, 7]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, w: string, o = 0, n = 0) => wf(scene, i, w, o, n);
  const L = (i: number) => at(scene, i);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const tok7 = t(3, 'on');
  const p8: Pt = [1500, 490];
  const flash = [t(4, 'any'), t(4, 'any', 16), t(4, 'any', 32)];
  const pairs: [number, number][] = [[1, 2], [3, 5], [4, 6]];
  return (
    <>
      <Card x={100} y={165} w={1700} h={670} start={0} />
      {hdr('E 28', t(0, 'choice'), L(1))}
      {hdr('C 9', t(1, 'choice'), L(3))}
      {hdr('A 7', t(3, 'choice'), L(6))}
      {hdr('D 10', t(6, 'choice'), INF)}
      {/* E */}
      <EqSplit x={150} y={330} end={L(1)} parts={[[T`\dfrac{8 \times 7}{2} =`, t(0, 'counts')], [T`28`, t(0, 'twenty-eight')]]} />
      <Label x={150} y={500} center={false} size={56} color={RED} start={t(0, 'pairs')} end={L(1)}>pairs, not trios</Label>
      {/* C */}
      <EqSplit x={150} y={330} end={L(3)} parts={[[T`\dfrac{28}{3} \to`, t(1, 'twenty-eight')], [T`9`, t(1, 'rounded')]]} />
      <Label x={150} y={495} center={false} size={52} color={MET} start={t(1, 'rounded')} end={L(3)}>rounded down</Label>
      <Chip x={150} y={560} start={t(2, 'four')} end={L(3)} color={RED} soft size={52}>some number in 4 trios ✗</Chip>
      <Strike x={330} y={395} w={70} start={t(2, 'nine')} end={L(3)} />
      {/* A */}
      {FANO7.map((tr, i) => (
        <Tri key={i} pts={tr.map((k) => circ7(k))} color={HUES[i]} start={t(3, 'famous') + i * 22} end={L(6)} fillOp={0.12} sw={5} />
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((k) => <Tok key={k} x={circ7(k)[0]} y={circ7(k)[1]} n={k} start={tok7} end={L(6)} />)}
      <Label x={150} y={560} center={false} size={48} color={MET} start={t(3, 'using')} end={L(6)} w={420}>every pair used once</Label>
      <Tok x={p8[0]} y={p8[1]} n={8} start={t(4, 'eight')} end={L(6)} />
      {pairs.flatMap(([a, b], i) => [a, b].map((k) => (
        <Seg key={`${i}-${k}`} a={p8} b={circ7(k)} color={RED} start={flash[i]} end={flash[i] + 14} w={6} dur={5} />
      )))}
      <Label x={1500} y={580} size={56} color={RED} start={t(5, 'stuck')} end={L(6)}>stuck at 7 ✗</Label>
      <Label x={150} y={690} center={false} size={56} weight={900} start={t(5, 'stuck', 0, 1)} end={L(6)}>stuck ≠ most</Label>
      {/* D */}
      <Chip x={150} y={330} start={t(6, 'four')} color={VIO} soft size={52}>each number in 4 trios</Chip>
      <EqSplit x={150} y={450} parts={[[T`\dfrac{8 \times 4}{3} \to`, t(7, 'eight')], [T`10`, t(7, 'ten')]]} />
      <Label x={150} y={620} center={false} size={52} color={MET} start={t(7, 'rounded')}>rounded down</Label>
      <Label x={150} y={710} center={false} size={56} color={RED} start={t(7, 'no')}>no number fits in 4 ✗</Label>
      <Strike x={420} y={515} w={110} start={t(7, 'but')} />
      {f < 0 && null}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 280, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Numbers 1 to 6: most trios, any two sharing at most one number?
    </div>
    <Fig n={6} pos={rowPos6} start={wf(scene, 0, 'one')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={-30} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 280, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Numbers 1 to 6: most trios, any two sharing at most one number?
    </div>
    <Fig n={6} pos={(k) => [960 + (k - 3.5) * 150 - 330, 560]} start={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={580} tick={TICK} />
  </>
);

const VC: Pt = [1480, 480];
const vp = (k: number): Pt => circ(k, VC[0], VC[1], 260, 6);
const VTR = [[1, 2, 3], [1, 4, 5], [2, 4, 6], [3, 5, 6]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, o = 0, n = 0) => wf(scene, i, w, o, n);
  const end = lineEnd(scene, 4);
  const tt = [t(2, 'three'), t(2, 'five'), t(2, 'six'), t(2, 'six', 0, 1)];
  return (
    <>
      {[2, 3, 4, 5, 6].map((k, i) => <Seg key={k} a={vp(1)} b={vp(k)} color={VIO} start={t(0, 'five') + i * 5} end={t(1, 'six')} w={5} dur={6} />)}
      {VTR.map((tr, i) => <Tri key={i} pts={tr.map((k) => vp(k))} color={HUES[i]} start={tt[i]} />)}
      <Fig n={6} pos={vp} start={-30} />
      <EqSplit x={100} y={190} parts={[[T`5 \text{ partners}`, t(0, 'five')], [T`\to \le 2 \text{ trios}`, t(0, 'two')]]} />
      <EqSplit x={100} y={310} parts={[[T`6 \times 2 =`, t(1, 'two')], [T`12`, t(1, 'twelve')]]} />
      <Label x={100} y={420} center={false} size={52} start={t(1, 'three')}>3 per trio</Label>
      <Chip x={100} y={500} start={t(2, 'they')} end={at(scene, 4)} color={GRN} soft size={52}>they all work</Chip>
      <Confetti x={400} y={705} start={end} seed={9} />
      <Badge x={400} y={705} value="4" start={t(4, 'four')} />
      <EqSplit x={660} y={600} size={60} parts={[[T`\dfrac{15}{3} =`, t(5, 'fifteen', 0, 1)], [rc('5'), t(5, 'five')]]} lastColor={RED} />
      <Label x={660} y={775} center={false} size={48} color={MET} start={t(5, 'pairs')}>pairs alone</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={260} start={wf(scene, 0, 'look')} end={L2} size={72} weight={900}>Look from ONE element&apos;s view</Label>
      <Chip x={960} y={420} center start={wf(scene, 0, 'it', 0)} end={L2} color={GRN} size={60}>it can beat counting all pairs</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun grouping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-bound': Bound,
  'sol1-spots': Spots,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 8 numbers on a circle, three trios, a faint "?". No answer, no count, no choices.
export const Thumb: React.FC = () => {
  const c: Pt = [330, 280];
  const q = (k: number): Pt => circ(k, c[0], c[1], 215);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How High', 'Can It Go?']}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={560}>
          {[[1, 2, 4], [2, 3, 5], [3, 4, 6]].map((tr, i) => (
            <polygon key={i} points={tr.map((k) => q(k).join(',')).join(' ')} fill={HUES[i]} fillOpacity={0.25} stroke={HUES[i]} strokeWidth={9} strokeLinejoin="round" />
          ))}
        </svg>
        <div style={{ position: 'absolute', left: c[0] - 100, top: c[1] - 100, width: 200, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: 'rgba(138,145,160,0.35)' }}>?</div>
        {Array.from({ length: 8 }, (_, i) => {
          const p = q(i + 1);
          return (
            <div key={i} style={{ position: 'absolute', left: p[0] - 42, top: p[1] - 42, width: 84, height: 84, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: '6px solid #333333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{i + 1}</div>
          );
        })}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void gc;
void Eq;
void Mark;
void W;
