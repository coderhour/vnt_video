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

export const SLUG = '2026-12-14-ten-n-square-or-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // squares
const VIO = C.violet; // cubes
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

const W = (t: string, color: string = C.ink) => <span style={{ color }}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number, string?];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, col], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: col ?? color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={col ?? color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dashed?: boolean; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, dashed = false, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A number chip (a list member). */
const Num: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode; size?: number; ring?: string }> = ({ x, y, start, end = INF, color, children, size = 54, ring }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} size={size} soft={false}>
    <span style={ring ? { textShadow: 'none' } : undefined}>{children}</span>
  </Chip>
);

// ---------- the x10 machine ----------
const Machine: React.FC<{ cx: number; top: number; scale?: number; mult?: string; tag?: string; flow?: boolean; start?: number }> = ({ cx, top, scale = 1, mult = '× 10', tag, flow = false, start = 0 }) => {
  const f = useCurrentFrame();
  const out = mult === '× 10' ? '10n' : '2n';
  return (
    <div style={{ position: 'absolute', left: cx - 450, top, width: 900, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) }}>
      {tag && (
        <div style={{ display: 'inline-block', background: '#fff', border: `5px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900, marginBottom: 12 }}>{tag}</div>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, height: 170 }}>
        <div style={{ width: 130, height: 130, borderRadius: '50%', background: '#fff', border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, fontStyle: 'italic' }}>n</div>
        <div style={{ fontSize: 84, fontWeight: 900, color: MET }}>→</div>
        <div style={{ width: 300, height: 170, borderRadius: 34, background: '#fff', border: `8px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>{mult}</div>
        <div style={{ fontSize: 84, fontWeight: 900, color: MET }}>→</div>
        <div style={{ width: 190, height: 130, borderRadius: 30, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>{out}</div>
        {flow &&
          [0, 1, 2, 3, 4].map((i) => {
            const t = ((f * 3 + i * 90) % 450) / 450;
            return <div key={i} style={{ position: 'absolute', left: 20 + t * 250, top: 72, width: 26, height: 26, borderRadius: '50%', background: GRN, opacity: Math.sin(Math.PI * t) * 0.8 }} />;
          })}
      </div>
    </div>
  );
};

// ---------- balance scale (the two bins sit on its pans) ----------
type Pan = { title: string; value: string; color: string; showAt: number };
const Sq: React.FC<{ n: 2 | 3; size: number; color: string }> = ({ n, size, color }) => <Tex tex={T`\blacksquare^{${n}}`} size={size} color={color} />;
const Scale: React.FC<{ cx: number; cy: number; half: number; angle: number; panW?: number; left: Pan; right: Pan; start?: number; end?: number }> = ({ cx, cy, half, angle, panW = 500, left, right, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = (angle * Math.PI) / 180;
  const ex = half * Math.cos(a), ey = half * Math.sin(a);
  const ends: [number, number, Pan, 2 | 3][] = [[cx - ex, cy - ey, left, 2], [cx + ex, cy + ey, right, 3]];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: cx - 9, top: cy, width: 18, height: 240, borderRadius: 9, background: '#c9cfdd' }} />
      <div style={{ position: 'absolute', left: cx - half, top: cy - 8, width: 2 * half, height: 16, borderRadius: 8, background: MET, transform: `rotate(${angle}deg)` }} />
      <div style={{ position: 'absolute', left: cx - 24, top: cy - 24, width: 48, height: 48, borderRadius: '50%', background: '#fff', border: `8px solid ${MET}` }} />
      {ends.map(([x, y, p, k], i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 3, top: y, width: 6, height: 70, background: MET }} />
          <div style={{ position: 'absolute', left: x - panW / 2, top: y + 70, width: panW, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${p.color}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 48, fontWeight: 800, color: p.color, lineHeight: 1.1 }}>
              <Sq n={k} size={56} color={p.color} />
              {p.title}
            </div>
            <div style={{ fontSize: 84, fontWeight: 900, color: p.color, lineHeight: 1, opacity: ease(f, p.showAt, 8), transform: `scale(${0.8 + 0.2 * ease(f, p.showAt, 10)})` }}>{p.value}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five choices ----------
const CH = ['10', '11', '12', '13', '20'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, <>positive integers <Tex tex={T`n \le 1000`} size={sz} /></>)} is {mk(m2, <Tex tex="10n" size={sz} />)} {mk(m3, 'a perfect square or a perfect cube')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; strikeAt?: Record<number, number>; dim?: number[]; only?: number[]; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, strikeAt = {}, dim = [], only, start = 0 }) => {
  const f = useCurrentFrame();
  const letter = Math.max(48, Math.round(size * 0.8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        if (only && !only.includes(i)) return null;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const sk = strikeAt[i];
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: dim.includes(i) ? 0.35 : 1, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: letter, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
            {sk !== undefined && f >= sk && <div style={{ position: 'absolute', left: 6, top: '50%', width: `${ease(f, sk, 12) * 92}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- ladders ----------
const RX = 260, RW = 140;
const rungY = (k: number) => 792 - (k - 1) * 62.5; // k = 1..10 (root 10k)
const Rung: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color: string; dim?: number }> = ({ x, y, w = RW, start, end = INF, color, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 8), height: 28, borderRadius: 14, background: color, opacity: dim * (1 - ease(f, end - 7, 7)) }} />;
};
const Dashed: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number; color?: string }> = ({ x0, x1, y, start, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x0, top: y - 3, width: (x1 - x0) * ease(f, start, 14), height: 0, borderTop: `6px dashed ${color}`, opacity: 1 - ease(f, end - 7, 7) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'guess first');
  const t0 = wf(scene, 0, 'more squares');
  const angle = f < t0 ? 0 : 7 * Math.sin((f - t0) / 12) * ease(f, t0, 10);
  return (
    <>
      <Machine cx={960} top={130} tag="Otto" flow />
      <Chip x={960} y={402} center start={g} color={VIO} size={56}>Guess first!</Chip>
      <Scale cx={960} cy={540} half={520} angle={angle} left={{ title: 'perfect square', value: '?', color: GRN, showAt: 0 }} right={{ title: 'perfect cube', value: '?', color: VIO, showAt: 0 }} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['ten', 'eleven', 'twelve', 'thirteen'].map((w) => wf(scene, 3, w)).concat(wf(scene, 3, 'twenty'));
  return (
    <>
      <Machine cx={960} top={150 - 15 * k} scale={1 - 0.4 * k} tag={k < 0.5 ? undefined : undefined} />
      <QCard y={290} w={1800} sz={52} m1={wf(scene, 1, 'positive integer')} m2={wf(scene, 2, 'ten n')} m3={wf(scene, 2, 'perfect square')} />
      <ChoiceRow x={120} y={520} size={66} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'or means');
  const a1 = wf(scene, 0, 'n can');
  const sA = at(scene, 1);
  const endT = wf(scene, 1, 'ten thousand');
  const XS: [number, number, string][] = [[330, wf(scene, 1, 'ten', 0, 0, 1), '10'], [600, wf(scene, 1, 'twenty'), '20'], [870, wf(scene, 1, 'thirty'), '30'], [1560, endT, '10 000']];
  return (
    <>
      <QCard y={140} w={1800} sz={48} />
      <ChoiceRow x={60} y={330} size={52} />
      <Chip x={60} y={470} start={a0} color={GRN} soft size={56}><span style={{ fontWeight: 900 }}>OR</span> → either one counts</Chip>
      <Chip x={60} y={565} start={a1} color={VIO} soft size={56}>n = 1000 is allowed</Chip>
      <Label x={60} y={705} start={sA + 4} center={false} size={56} color={C.muted}>10n</Label>
      {f >= sA && <div style={{ position: 'absolute', left: 200, top: 736, width: 1500 * ease(f, sA, 24), height: 8, borderRadius: 4, background: MET }} />}
      {XS.map(([x, s, lab]) => (
        <div key={lab}>
          <div style={{ position: 'absolute', left: x - 3, top: 716, width: 6, height: 48, borderRadius: 3, background: MET, opacity: ease(f, s, 6) }} />
          <Label x={x} y={772} start={s} size={52}>{lab}</Label>
        </div>
      ))}
      <Label x={1215} y={700} start={wf(scene, 1, 'all the way')} size={72} color={C.muted}>⋯</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1300} sz={48} />
    <ChoiceRow x={60} y={430} size={54} />
    <Countdown scene={scene} seconds={5} x={1640} y={450} tick={TICK} />
  </>
);

// ---------- solution 1: squares ----------
const ChipBadge: React.FC<{ label: string; start?: number; end?: number }> = ({ label, start = 0, end = INF }) => (
  <Chip x={60} y={135} start={start} end={end} color={MET} soft size={52}>{label}</Chip>
);

const SqLadder: React.FC<{ s: number[]; labels?: boolean; dim?: number; end?: number; scene?: Scene }> = ({ s, dim = 1, end = INF }) => (
  <>
    {s.map((st, i) => (
      <Rung key={i} x={RX} y={rungY(i + 1)} start={st} end={end} color={GRN} dim={dim} />
    ))}
  </>
);

const Squares: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const g1 = w(3, 'up to', 0, 0, 0);
  const starts = [w(3, 'ten squared'), w(3, 'twenty squared'), ...[3, 4, 5, 6, 7, 8, 9].map((k) => g1 + (k - 3) * 3), w(3, 'one hundred squared', 0, 0)];
  const nPos = [310, 405, 500, 595, 690];
  return (
    <>
      <ChipBadge label="× 10 machine" end={L4} />
      {/* L1-L3 */}
      <Win from={0} to={L4}>
        <EqSplit x={100} y={290} parts={[[T`10n`, w(0, 'ten n')], [W('is a multiple of'), w(0, 'always')], [T`10`, w(0, 'multiple of ten', 2)]]} />
        <EqSplit x={100} y={400} parts={[[W('squares, multiples of', GRN), w(1, 'perfect squares')], [T`10,`, w(1, 'multiples of ten', 2), GRN], [W('up to', GRN), w(1, 'up to')], [T`10\,000`, w(1, 'up to ten thousand', 2), GRN]]} />
        <EqSplit x={100} y={530} parts={[[W('2', C.ink), w(2, 'two')], [W('and', C.ink), w(2, 'and')], [W('5 divide a square', C.ink), w(2, 'five')]]} />
        <EqSplit x={100} y={610} parts={[[W('→ they divide its root', C.ink), w(2, 'they divide')]]} />
        <Chip x={100} y={715} start={w(2, 'the root')} color={GRN} size={56}>root = a multiple of 10</Chip>
      </Win>
      {/* L4-L5: the ladder */}
      <SqLadder s={starts} />
      <Dashed x0={430} x1={1180} y={196} start={w(3, 'ten thousand', 0, -30)} color={MET} />
      <Label x={800} y={130} start={w(3, 'ten thousand')} size={52} color={C.muted}>limit 10 000</Label>
      <EqSplit x={450} y={rungY(1) - 18} size={56} parts={[[T`10^2 =`, starts[0]], [T`100`, w(3, 'one hundred')]]} />
      <EqSplit x={450} y={rungY(2) - 18} size={56} parts={[[T`20^2 =`, starts[1]], [T`400`, w(3, 'four hundred')]]} />
      <EqSplit x={450} y={rungY(10) - 18} size={56} parts={[[T`100^2 =`, starts[9]], [T`10\,000`, w(3, 'ten thousand')]]} />
      {/* L5 */}
      <Win from={L5} to={INF}>
        <div style={{ position: 'absolute', left: 425, top: rungY(10), width: 10, height: rungY(1) + 28 - rungY(10), background: GRN, borderRadius: 5, transformOrigin: '50% 0', transform: 'none' }} />
      </Win>
      <Label x={480} y={400} start={w(4, 'ten roots')} size={76} color={GRN} center={false} weight={900}>10 roots</Label>
      <Label x={480} y={500} start={w(4, 'so ten squares', 1)} size={76} color={GRN} center={false} weight={900}>→ 10 squares</Label>
      <Eq2 x={1260} y={195} start={w(4, 'divide by ten')} tex={T`n = 10n \div 10`} />
      {['10', '40', '90', '⋯', '1000'].map((t, i) => (
        <Num key={t} x={1260} y={nPos[i] - 20} start={[w(4, 'is ten'), w(4, 'forty'), w(4, 'ninety'), w(4, 'up to'), w(4, 'one thousand', 1)][i]} color={GRN}>{t}</Num>
      ))}
    </>
  );
};
const Eq2: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; end?: number }> = ({ x, y, start, tex, size = 60, color = C.ink, end = INF }) => (
  <EqSplit x={x} y={y} end={end} size={size} color={color} parts={[[tex, start]]} />
);

// ---------- solution 1: cubes ----------
const CUB_X = 900;
const cy10 = 720, cy20 = 640, cyL = 590, cy30 = 500;
const Cubes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const sqStarts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const win = w(3, 'squares win');
  const angle = -12 * ease(f, win, 20);
  return (
    <>
      <ChipBadge label="× 10 machine" />
      <SqLadder s={sqStarts} dim={0.22} end={L4} />
      <Chip x={1250} y={185} center start={w(0, 'a cube')} end={L4} color={VIO} size={50} soft>cube, multiple of 10 → root: multiple of 10</Chip>
      {/* L2 */}
      <Rung x={CUB_X} y={cy10} start={w(1, 'ten cubed')} end={L4} color={VIO} />
      <EqSplit x={CUB_X + 160} y={cy10 - 21} end={L4} parts={[[T`10^3 =`, w(1, 'ten cubed')], [T`1000`, w(1, 'one thousand')]]} />
      <Rung x={CUB_X} y={cy20} start={w(1, 'twenty cubed')} end={L4} color={VIO} />
      <EqSplit x={CUB_X + 160} y={cy20 - 21} end={L4} parts={[[T`20^3 =`, w(1, 'twenty cubed')], [T`8000`, w(1, 'eight thousand')]]} />
      <Dashed x0={860} x1={1840} y={cyL} start={w(2, 'ten thousand')} end={L4} />
      {/* L3 */}
      <Rung x={CUB_X} y={cy30} start={w(2, 'thirty cubed')} end={L4} color={RED} />
      <EqSplit x={CUB_X + 160} y={cy30 - 21} end={L4} parts={[[T`30^3 =`, w(2, 'thirty cubed'), RED], [T`27\,000`, w(2, 'twenty-seven'), RED]]} />
      <Chip x={1560} y={cy30 - 20} start={w(2, 'way past')} end={L4} color={RED} soft size={52}>too big</Chip>
      <Label x={1480} y={cyL + 12} start={w(2, 'ten thousand')} end={L4} size={52} color={C.muted} center={false}>limit 10 000</Label>
      {/* L4 */}
      <Num x={120} y={250} start={w(3, 'one hundred')} color={VIO} size={64}>100</Num>
      <Num x={380} y={250} start={w(3, 'eight hundred')} color={VIO} size={64}>800</Num>
      <Chip x={120} y={380} start={w(3, 'just two')} color={VIO} soft size={56}>2 cubes</Chip>
      <Scale cx={1200} cy={400} half={380} angle={angle} panW={360} start={win - 2}
        left={{ title: 'squares', value: '10', color: GRN, showAt: w(3, 'ten to') }} right={{ title: 'cubes', value: '2', color: VIO, showAt: w(3, 'to two', 1) }} />
      <Chip x={1200} y={735} center start={w(3, 'win')} color={OK} size={56}>Squares win!</Chip>
    </>
  );
};

// ---------- solution 1: overlap ----------
const Overlap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const nx = ['10', '40', '90', '⋯', '1000'];
  const bad = w(0, 'neither');
  return (
    <>
      <ChipBadge label="× 10 machine" />
      <ChoiceRow x={560} y={140} size={54} greenAt={L3} />
      <Win from={0} to={L2}>
        {nx.map((t, i) => (
          <Num key={t} x={100} y={250 + i * 90} start={4 + i * 3} color={GRN}>{t}</Num>
        ))}
        <Num x={460} y={330} start={20} color={VIO} size={64}>100</Num>
        <Num x={460} y={470} start={24} color={VIO} size={64}>800</Num>
        <Label x={700} y={330} start={w(0, 'ten n')} size={72} color={MET}>→</Label>
        <Label x={700} y={470} start={w(0, 'or')} size={72} color={MET}>→</Label>
        <EqSplit x={780} y={310} parts={[[T`10n =`, w(0, 'ten n')], [T`1000`, w(0, 'one thousand')]]} />
        <EqSplit x={780} y={450} parts={[[T`10n =`, w(0, 'or')], [T`8000`, w(0, 'eight thousand')]]} />
        <Chip x={1280} y={305} start={bad} color={RED} soft size={52}>✗ not a square</Chip>
        <Chip x={1280} y={445} start={bad + 6} color={RED} soft size={52}>✗ not a square</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={420} center size={84} parts={[[W('10 squares', GRN), w(1, 'ten squares')], [W('+', C.ink), w(1, 'plus')], [W('2 cubes', VIO), w(1, 'two cubes')]]} />
        <Chip x={960} y={580} center start={w(1, 'no overlap')} color={OK} soft size={60}>no overlap</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <Confetti x={960} y={470} start={L3} seed={5} />
        <Badge x={960} y={470} value="12" start={L3} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const TBX = 100;
const Sol2: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6), L9 = at(scene, 8), L10 = at(scene, 9), L11 = at(scene, 10);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <ChipBadge label="× 10 machine" />
      <Win from={0} to={L7}>
        <EqSplit x={TBX} y={225} parts={[[T`10 =`, w(0, 'ten is')], [T`2`, w(0, 'two times')], [T`\times`, w(0, 'times')], [T`5`, w(0, 'five')]]} />
        {/* table */}
        <Label x={TBX + 360} y={300} start={w(1, 'say n')} size={56} weight={900}>n</Label>
        <Label x={TBX + 660} y={300} start={w(1, 'ten n')} size={56} weight={900}>10n</Label>
        <Label x={TBX} y={375} start={w(1, 'twos')} size={52} center={false} color={C.muted}>twos</Label>
        <Label x={TBX} y={455} start={w(1, 'fives')} size={52} center={false} color={C.muted}>fives</Label>
        <EqSplit x={TBX + 360} y={365} center parts={[[T`x`, w(1, 'x', 0, 0, 0)]]} />
        <EqSplit x={TBX + 360} y={445} center parts={[[T`y`, w(1, 'y', 0, 0, 0)]]} />
        <EqSplit x={TBX + 660} y={365} center parts={[[T`x`, w(1, 'x', 0, 0, 1)], [T`+`, w(1, 'plus')], [T`1`, w(1, 'one')]]} />
        <EqSplit x={TBX + 660} y={445} center parts={[[T`y`, w(1, 'y', 0, 0, 1)], [T`+`, w(1, 'plus', 0, 0, 1)], [T`1`, w(1, 'one', 0, 0, 1)]]} />
        {/* squares, left lower */}
        <Label x={TBX} y={545} start={w(2, 'a square')} size={52} center={false} color={GRN} weight={900}>square: every count even</Label>
        <Win from={w(2, 'so x')} to={w(3, 'so n')}>
          <EqSplit x={TBX} y={610} size={60} parts={[[T`x + 1 \text{ even}`, w(2, 'so x')], [T`\to`, w(2, 'x is odd')], [T`x \text{ odd}`, w(2, 'x is odd')]]} />
          <Label x={TBX} y={690} start={w(2, 'same for')} size={52} center={false}>same for y</Label>
        </Win>
        <Label x={TBX} y={610} start={w(3, 'every other')} size={52} center={false} color={GRN}>other primes: even counts</Label>
        <Box x={TBX - 20} y={680} w={760} h={110} start={w(3, 'so n')} color={GRN} />
        <EqSplit x={TBX} y={698} size={60} parts={[[T`n = 10 \times (\text{a square})`, w(3, 'so n')]]} />
        <Label x={TBX} y={795} start={w(3, 'so n') + 20} size={48} center={false} color={C.muted}>odd = 1 + even: one 2, one 5 left over</Label>
        {/* cubes, right */}
        <Label x={960} y={240} start={w(4, 'a cube')} size={52} center={false} color={VIO} weight={900}>cube: counts are multiples of 3</Label>
        <EqSplit x={960} y={320} size={60} parts={[[T`x =`, w(4, 'so x')], [T`2,`, w(4, 'two')], [T`5,`, w(4, 'five')], [T`8,`, w(4, 'eight')], [T`\dots`, w(4, 'and so on')]]} />
        <Label x={960} y={410} start={w(4, 'same for')} size={52} center={false}>same for y</Label>
        <Label x={960} y={530} start={w(5, 'every other')} size={52} center={false} color={VIO}>other primes: multiples of 3</Label>
        <Box x={940} y={605} w={880} h={110} start={w(5, 'so n')} color={VIO} />
        <EqSplit x={960} y={625} size={60} parts={[[T`n = 100 \times (\text{a cube})`, w(5, 'so n')]]} />
        <Label x={960} y={730} start={w(5, 'so n') + 20} size={48} center={false} color={C.muted}>2, 5, 8 = 2 + 3k: 2² · 5² = 100</Label>
      </Win>
      <Win from={L7} to={L9}>
        <Label x={100} y={240} start={L7} size={56} color={GRN} weight={900} center={false}>squares</Label>
        <EqSplit x={100} y={320} parts={[[T`10k^2`, w(6, 'ten times')], [T`\le`, w(6, 'up to')], [T`1000`, w(6, 'thousand')]]} />
        <EqSplit x={100} y={430} parts={[[T`k^2`, w(6, 'k squared', 0, 0, 1)], [T`\le`, w(6, 'at most')], [T`100`, w(6, 'one hundred', 0, 0)]]} />
        <EqSplit x={100} y={540} parts={[[T`k`, w(6, 'k goes')], [T`\le`, w(6, 'up to', 0, 0, 1)], [T`10`, w(6, 'ten', 0, 0, 1)]]} />
        <Label x={1000} y={240} start={w(7, 'one hundred')} size={56} color={VIO} weight={900} center={false}>cubes</Label>
        <EqSplit x={1000} y={320} parts={[[T`100m^3`, w(7, 'one hundred')], [T`\le`, w(7, 'up to')], [T`1000`, w(7, 'thousand')]]} />
        <EqSplit x={1000} y={430} parts={[[T`m^3`, w(7, 'm cubed', 0, 0, 1)], [T`\le`, w(7, 'at most')], [T`10`, w(7, 'ten')]]} />
        <EqSplit x={1000} y={540} parts={[[T`m =`, w(7, 'm is')], [T`1`, w(7, 'one', 0, 0, 2)], [T`\text{ or }`, w(7, 'or')], [T`2`, w(7, 'two')]]} />
      </Win>
      <Win from={L9} to={L10}>
        <Label x={100} y={250} start={w(8, 'x is odd')} size={64} color={GRN} weight={900} center={false}>x: odd</Label>
        <Label x={100} y={370} start={w(8, 'also')} size={64} color={VIO} weight={900} center={false}>and</Label>
        <EqSplit x={240} y={352} parts={[[T`x =`, w(8, 'also')], [T`2,`, w(8, 'two')], [T`5,`, w(8, 'five'), OK], [T`8,`, w(8, 'eight')], [T`\dots`, w(8, 'and so on')]]} size={72} />
        <Chip x={600} y={560} start={w(8, 'is five')} color={OK} size={64}>first x = 5</Chip>
        <Box x={400} y={500} w={0} h={0} start={INF} />
      </Win>
      <Win from={L10} to={L11}>
        <EqSplit x={960} y={330} center size={80} parts={[[T`2^5`, w(9, 'five twos')], [T`\times`, w(9, 'and')], [T`5^5`, w(9, 'five fives')], [T`=`, w(9, 'make')], [T`100\,000`, w(9, 'hundred')]]} />
        <Chip x={960} y={500} center start={w(9, 'way too big')} color={RED} soft size={60}>too big (n ≤ 1000)</Chip>
        <Chip x={960} y={630} center start={w(9, 'no overlap')} color={OK} soft size={60}>no overlap</Chip>
      </Win>
      <Win from={L11} to={INF}>
        <Chip x={960} y={290} center start={w(10, 'when would')} color={VIO} size={64}>When to use it</Chip>
        <Label x={960} y={430} start={w(10, 'less friendly')} size={64}>a less friendly multiplier</Label>
        <Chip x={780} y={570} center start={w(10, 'twelve')} color={GRN} soft size={72}>× 12</Chip>
        <Chip x={1140} y={570} center start={w(10, 'eighteen')} color={GRN} soft size={72}>× 18</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const idx = [0, 1, 3, 4];
  const f = useCurrentFrame();
  const cur = f >= L[3] ? 3 : f >= L[2] ? 2 : f >= L[1] ? 1 : 0;
  const dim = [0, 1, 2, 3, 4].filter((i) => i !== idx[cur]);
  const teal = ['10', '40', '90', '⋯', '1000'];
  return (
    <>
      <ChoiceRow x={560} y={140} size={56} dim={dim} strikeAt={{ 0: L[0] + 36, 1: L[1] + 50, 3: L[2] + 50, 4: L[3] + 40 }} />
      <Win from={L[0]} to={L[1]}>
        <Label x={100} y={300} start={w(0, 'only the squares')} size={56} color={GRN} center={false} weight={900}>squares</Label>
        {teal.map((t, i) => <Num key={t} x={100 + i * 190} y={380} start={w(0, 'only the squares') + i * 4} color={GRN}>{t}</Num>)}
        <Box x={100} y={540} w={620} h={200} start={w(0, 'and leaves')} color={VIO} dashed />
        <Label x={410} y={610} start={w(0, 'and leaves')} size={56} color={VIO} weight={900}>cubes: empty</Label>
        <Chip x={800} y={610} start={w(0, 'leaves out')} color={RED} soft size={56}>forgot the cubes</Chip>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Box x={100} y={330} w={1000} h={260} start={L[1] + 4} color={VIO} dashed />
        <Label x={130} y={345} start={L[1] + 4} size={52} color={VIO} weight={900} center={false}>cubes</Label>
        <EqSplit x={160} y={450} parts={[[T`10^3`, w(1, 'only one')]]} color={VIO} />
        <Chip x={560} y={430} start={w(1, 'twenty cubed')} color={OK} size={60}><Tex tex={T`20^3`} size={60} color="#fff" /></Chip>
        <Chip x={560} y={660} start={w(1, 'still fits')} color={OK} soft size={60}>still fits!</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Box x={100} y={300} w={900} h={200} start={L[2] + 4} color={VIO} dashed />
        <EqSplit x={160} y={370} parts={[[T`10^3,`, L[2] + 4], [T`20^3,`, L[2] + 4], [T`30^3`, w(2, 'thirty cubed'), RED]]} color={VIO} gap={40} />
        <EqSplit x={100} y={560} parts={[[T`27\,000 \div 10 =`, w(2, 'then n')], [T`2700`, w(2, 'two thousand')]]} />
        <Chip x={980} y={555} start={w(2, 'two thousand', 0, 14)} color={RED} soft size={56}>2700 &gt; 1000</Chip>
      </Win>
      <Win from={L[3]} to={INF}>
        {teal.map((t, i) => <Num key={t} x={100 + i * 190} y={290} start={L[3] + 4 + i * 3} color={GRN}>{t}</Num>)}
        {teal.map((t, i) => <Num key={t} x={100 + i * 190} y={290 + 105 * ease(f, w(3, 'twice'), 14)} start={w(3, 'ten squares') + i * 2} color={GRN}>{t}</Num>)}
        <EqSplit x={100} y={560} parts={[[T`10`, w(3, 'ten squares')], [T`+`, w(3, 'twice')], [T`10`, w(3, 'twice', 0, 4)], [T`= 20`, w(3, 'twice', 0, 14)]]} />
        <Chip x={600} y={560} start={w(3, 'twice')} color={RED} soft size={52}>counted twice</Chip>
        <Chip x={1130} y={560} start={w(3, 'the two cubes')} color={VIO} soft size={52}>+ 2 cubes</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ w?: number; full?: boolean; a: number; b: number; c: number; d: number; y: number; sz: number }> = ({ w = 1800, full, a, b, c, d, y, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, full ? 0 : b, 8) }}>
      <span style={{ opacity: ease(f, a, 8) }}>For how many </span>
      <span style={{ opacity: ease(f, b, 8) }}>n</span>
      <span style={{ opacity: ease(f, a, 8) }}> is </span>
      <span style={{ opacity: ease(f, c, 8) }}><Tex tex="2n" size={sz} /></span>
      <span style={{ opacity: ease(f, d, 8) }}> a perfect square or a perfect cube?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const two = wf(scene, 1, 'two');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={960} y={290} start={wf(scene, 0, 'take n')} size={112} weight={900}><Tex tex={T`n \le 300`} size={112} /></Label>
      <VarCard a={at(scene, 1)} b={at(scene, 1)} c={two} d={wf(scene, 1, 'a perfect')} y={500} sz={60} />
      <Machine cx={1420} top={140} scale={0.6} mult="× 2" start={two} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Label x={680} y={270} start={0} size={96} weight={900}><Tex tex={T`n \le 300`} size={96} /></Label>
    <VarCard full w={1300} a={0} b={0} c={0} d={0} y={390} sz={54} />
    <Countdown scene={scene} seconds={5} x={1640} y={580} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const glow = f >= w(3, 'on both');
  return (
    <>
      <ChipBadge label="× 2 machine" />
      {/* L1 */}
      <Box x={100} y={235} w={700} h={110} start={w(0, 'n is')} color={GRN} />
      <EqSplit x={120} y={252} size={60} parts={[[T`n = 2 \times (\text{a square})`, w(0, 'n is')]]} />
      <Num x={100} y={330} start={w(0, 'two', 0, 0, 1)} color={GRN}>2</Num>
      <Num x={200} y={330} start={w(0, 'eight')} color={GRN}>8</Num>
      <Num x={300} y={330} start={w(0, 'up to')} color={GRN}>⋯</Num>
      {glow && <Chip x={410} y={330} start={w(3, 'on both')} color={AMB} size={54}>32</Chip>}
      {glow && <Num x={540} y={330} start={w(3, 'on both')} color={GRN}>⋯</Num>}
      <Num x={650} y={330} start={w(0, 'eighty-eight')} color={GRN}>288</Num>
      {/* L2 */}
      <EqSplit x={100} y={495} parts={[[T`k = 1 \text{ to } 12`, w(1, 'k from')]]} />
      <Chip x={600} y={495} start={w(1, 'twelve')} color={GRN} size={54}>12 values</Chip>
      {/* L3 */}
      <Box x={980} y={235} w={780} h={110} start={w(2, 'n is')} color={VIO} />
      <EqSplit x={1000} y={252} size={60} parts={[[T`n = 4 \times (\text{a cube})`, w(2, 'n is')]]} />
      <Num x={980} y={330} start={w(2, 'four', 0, 0, 1)} color={VIO}>4</Num>
      <Num x={1090} y={330} start={w(2, 'thirty-two')} color={glow ? AMB : VIO}>32</Num>
      <Num x={1240} y={330} start={w(2, 'one hundred eight')} color={VIO}>108</Num>
      <Num x={1430} y={330} start={w(2, 'two hundred fifty-six')} color={VIO}>256</Num>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <EqSplit x={600} y={580} parts={[[T`2 \times 32 =`, w(3, 'two times')], [T`64`, w(3, 'sixty-four')]]} />
        <EqSplit x={600} y={670} parts={[[T`64 =`, w(3, 'eight squared', 0, -6)], [T`8^2`, w(3, 'eight squared')]]} color={GRN} />
        <EqSplit x={600} y={760} parts={[[T`64 =`, w(3, 'and four', 0, -6)], [T`4^3`, w(3, 'four cubed')]]} color={VIO} />
      </Win>
      {/* L5-L6 */}
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={620} center size={100} gap={30} parts={[[T`12`, w(4, 'twelve')], [T`+\,4`, w(4, 'four')], [T`-\,1`, w(4, 'minus')], [T`=\,15`, L6, OK]]} />
        <Confetti x={1620} y={700} start={L6} seed={11} />
        <Badge x={1620} y={700} value="15" start={L6} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={230} start={wf(scene, 0, 'count each')} end={L2} size={72} weight={900} w={1600}>Count each list from its own formula, then check for overlap.</Label>
      <Chip x={960} y={520} center start={wf(scene, 0, 'formula')} end={L2} color={GRN} size={64}><Tex tex={T`n = 10 \times \text{square}`} size={64} color="#fff" /></Chip>
      <Chip x={960} y={660} center start={wf(scene, 0, 'formula', 0, 8)} end={L2} color={VIO} size={64}><Tex tex={T`n = 100 \times \text{cube}`} size={64} color="#fff" /></Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Keep counting, and see you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-squares': Squares,
  'sol1-cubes': Cubes,
  'sol1-overlap': Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the x10 machine over a tipping scale, "?" on each pan. No answer, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Heavier', <span key="u" style={{ color: RED }}>Side?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 130, top: 20, width: 400, height: 150, borderRadius: 34, background: '#fff', border: `10px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>× 10</div>
      <div style={{ position: 'absolute', left: 316, top: 300, width: 28, height: 260, borderRadius: 14, background: '#c9cfdd' }} />
      <div style={{ position: 'absolute', left: 20, top: 300, width: 620, height: 20, borderRadius: 10, background: MET, transform: 'rotate(0deg)' }} />
      {[[20, 330, GRN, 2], [440, 330, VIO, 3]].map(([x, y, col, k]) => (
        <div key={String(k)} style={{ position: 'absolute', left: x as number, top: y as number, width: 200, height: 210, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `10px solid ${col}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
          <Sq n={k as 2 | 3} size={84} color={col as string} />
          <div style={{ fontSize: 96, fontWeight: 900, color: col as string, lineHeight: 1 }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
