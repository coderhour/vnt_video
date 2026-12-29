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

export const SLUG = '2026-12-24-four-seven-x-nine-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const cues = (s: Scene) => (i: number, p: string, nth = 0, off = 0) => wf(s, i, p, 0, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};


const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', opacity: 1 - ease(f, end - 7, 7), background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XV = vc('x');
const sm = (t: number) => t * t * (3 - 2 * t);
/** Smooth keyframes: [frame, value] pairs, eased between neighbours, held outside. */
const kf = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (f < pts[i + 1][0]) return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * sm((f - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
  }
  return pts[pts.length - 1][1];
};
const Vx: React.FC<{ color?: string }> = ({ color = VIO }) => <span style={{ color, fontStyle: 'italic', fontWeight: 900 }}>x</span>;


// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardStyle = (f: number, x: number, y: number, w: number, sz: number, start: number): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8),
});
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y, w, sz, start = -100, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(f, x, y, w, sz, start)}>
      The numbers {mk(m1, <span style={{ whiteSpace: 'nowrap' }}>4, 7, <Vx />, 9 and 12</span>)} have {mk(m2, 'a mean equal to their median')}. What is {mk(m3, <>the sum of all possible values of <Vx /></>)}?
    </div>
  );
};
/** The variant card: each number shows when it is spoken (nums = frames). */
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; start?: number; nums?: number[]; have?: number; second?: number }> = ({ x = 60, y, w, sz, start = -100, nums = [-100, -100, -100, -100, -100], have = -100, second = -100 }) => {
  const f = useCurrentFrame();
  const o = (i: number) => ({ opacity: ease(f, nums[i], 6) });
  return (
    <div style={cardStyle(f, x, y, w, sz, start)}>
      The numbers <span style={{ whiteSpace: 'nowrap' }}><span style={o(0)}>2, </span><span style={o(1)}>10, </span><span style={o(2)}><Vx />, </span><span style={o(3)}>11 </span><span style={o(4)}>and 13</span></span>
      <span style={{ opacity: ease(f, have, 8) }}> have a mean equal to their median.</span>
      <span style={{ opacity: ease(f, second, 8) }}> Find every value of <Vx /> that works.</span>
    </div>
  );
};
const CH = ['21', '24', '27', '32', '45'];
const ChoiceRow: React.FC<{ x?: number; y: number; size: number; start?: number; lit?: number[]; greenAt?: number }> = ({ x, y, size, start = -100, lit = [-100, -100, -100, -100, -100], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, justifyContent: 'center', top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const on = f >= lit[i];
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lit[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: on ? 1 : 0.4, transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};


// ---------- tiles ----------
type Tile = { t: string; at?: number; hi?: number };
/** A row of number tiles, in the order given; `hi` = pulse when spoken; the x tile can float (`slot`, `dy`). */
const Tiles: React.FC<{ tiles: Tile[]; cx: number; y: number; tw?: number; end?: number; xs?: string; slot?: number; dy?: number; ring?: { idx: number; at: number; text?: string; color?: string } }> = ({
  tiles, cx, y, tw = 150, end = INF, xs = 'x', slot, dy = 0, ring,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const gap = 12, th = Math.round(tw * 1.15);
  const total = tiles.length * tw + (tiles.length - 1) * gap;
  const lx = (i: number) => cx - total / 2 + i * (tw + gap);
  const rc2 = ring?.color ?? OK;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {tiles.map((t, i) => {
        const s = t.at ?? -100;
        if (f < s) return null;
        const isX = t.t === xs;
        const p = t.hi === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t.hi) / 26)));
        return (
          <div key={i} style={{ position: 'absolute', left: lx(isX && slot !== undefined ? slot : i), top: y + (isX ? dy : 0), width: tw, height: th, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tw * 0.6, fontWeight: 900,
            background: isX ? '#e6e2fd' : NEU, color: isX ? VIO : C.ink, border: `6px solid ${isX ? VIO : p > 0.01 ? GRN : '#cfd4e2'}`, opacity: ease(f, s, 8), transform: `scale(${(0.9 + 0.1 * ease(f, s, 10)) * (1 + 0.1 * p)})` }}>
            {t.t === 'x' ? <Vx /> : t.t}
          </div>
        );
      })}
      {ring && f >= ring.at && (
        <>
          <div style={{ position: 'absolute', left: lx(ring.idx) - 9, top: y - 9, width: tw + 18, height: th + 18, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${rc2}`, opacity: ease(f, ring.at, 8) }} />
          {ring.text && <div style={{ position: 'absolute', left: lx(ring.idx) + tw / 2 - 250, top: y + th + 16, width: 500, textAlign: 'center', fontSize: 52, fontWeight: 900, color: rc2, opacity: ease(f, ring.at, 8) }}>{ring.text}</div>}
        </>
      )}
    </div>
  );
};
const LIST = ['4', '7', 'x', '9', '12'].map((t) => ({ t }));

// ---------- the three-pill trio (first middle / x / second middle) ----------
type PillState = 'act' | 'ok' | 'bad';
const Trio: React.FC<{ cx: number; y: number; labels: string[]; starts: number[]; states?: [number, PillState][][]; size?: number; gap?: number; end?: number; tags?: string[] }> = ({
  cx, y, labels, starts, states = [[], [], []], size = 56, gap = 230, end = INF, tags,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {labels.map((l, i) => {
        if (f < starts[i]) return null;
        let st: PillState | 'idle' = 'idle';
        for (const [t, s] of states[i]) if (f >= t) st = s;
        const filled = st === 'ok' || st === 'bad';
        const bg = st === 'ok' ? OK : st === 'bad' ? RED : '#fff';
        const border = st === 'act' ? AMB : filled ? 'transparent' : '#cfd4e2';
        const lastT = states[i].length ? Math.max(...states[i].filter(([t]) => f >= t).map(([t]) => t), starts[i]) : starts[i];
        const enter = pop(f, starts[i]);
        const bump = lastT > starts[i] ? 1 + 0.08 * Math.sin(Math.min(1, (f - lastT) / 8) * Math.PI) : 1;
        const sc = Math.min(1.1, enter) * bump * (st === 'act' ? 1.08 : 1);
        return (
          <div key={i} style={{ position: 'absolute', left: cx + (i - 1) * gap - 90, top: y, width: 180, height: size * 1.5, boxSizing: 'border-box', borderRadius: 999, background: bg, border: `6px solid ${border}`, color: filled ? '#fff' : C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: 1 - ease(f, end - 7, 7) }}>
            {l === 'x' ? <Vx color={filled ? '#fff' : VIO} /> : l}
            {tags && (
              <div style={{ position: 'absolute', top: size * 1.5 + 4, left: -100, width: 380, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#5b6580', whiteSpace: 'nowrap', opacity: ease(f, starts[i] + 6, 8) }}>{tags[i].split('x').map((t, k) => (k ? <span key={k}><Vx color="#5b6580" />{t}</span> : t))}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Soft: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = (p) => <Chip {...p} soft />;

// ---------- intro + question ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const pills: [number, number, string][] = [[w(0, 'mean'), 640, 'mean'], [w(0, 'median'), 1280, 'median']];
  return (
    <>
      <Tiles tiles={LIST.map((t) => (t.t === 'x' ? { ...t, hi: w(0, 'x') } : t))} cx={960} y={230} tw={200} />
      {pills.map(([t, x, s]) => <Chip key={s} x={x} y={600} center start={t} color={GRN} size={80}>{s}</Chip>)}
      <Label x={960} y={595} start={w(0, 'match')} size={96} weight={900}>=</Label>
      <Label x={960} y={490} start={w(0, 'match')} size={96} weight={900} color={VIO}>?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const k = ease(f, 0, 24);
  const lerp = (a: number, b: number) => a + (b - a) * k;
  const hi = ['four', 'seven', 'x', 'nine', 'twelve'].map((p) => w(1, p));
  const lit = ['twenty-one', 'twenty-four', 'twenty-seven', 'thirty-two', 'forty-five'].map((p) => w(3, p));
  return (
    <>
      <Tiles tiles={LIST.map((t, i) => ({ ...t, hi: hi[i] }))} cx={960} y={lerp(230, 130)} tw={lerp(200, 140)} />
      <QCard y={345} w={1800} sz={60} start={10} m1={w(1, 'list')} m2={w(2, 'mean')} m3={w(2, 'sum')} />
      <ChoiceRow y={620} size={76} start={14} lit={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  return (
    <>
      <QCard w={1800} sz={50} y={125} />
      <ChoiceRow x={60} y={335} size={54} />
      <Tiles tiles={LIST} cx={1510} y={325} tw={104} />
      <Soft x={60} y={480} start={w(0, 'mean')} color={GRN} size={54}>Mean = total ÷ how many</Soft>
      <Soft x={60} y={595} start={w(0, 'median')} color={GRN} size={54}>Median = middle number, once sorted</Soft>
      <Soft x={60} y={710} start={w(1, 'every')} color={VIO} size={54}>Goal: every <Vx /> with mean = median → add them</Soft>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={130} />
    <ChoiceRow x={60} y={420} size={56} />
    <Tiles tiles={LIST} cx={620} y={590} tw={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const L4 = at(scene, 3);
  const up = w(2, 'once'), land = w(2, 'land');
  const slot = kf(f, [[up + 10, 2], [up + 28, 0], [up + 36, 0], [land + 8, 4], [land + 14, 4]]);
  const strips: [number, string, string[], number, string, number][] = [
    [340, 'small', ['x', '4', '7', '9', '12'], w(3, 'small'), '7', w(3, 'seven')],
    [960, 'in between', ['4', '7', 'x', '9', '12'], w(3, 'between'), 'x', w(3, 'itself')],
    [1580, 'big', ['4', '7', '9', '12', 'x'], w(3, 'big'), '9', w(3, 'nine')],
  ];
  return (
    <>
      <EqSplit x={100} y={130} size={64} parts={[[T`4`, w(0, 'four')], [T`{}+ 7`, w(0, 'seven')], [T`{}+ 9`, w(0, 'nine')], [T`{}+ 12`, w(0, 'twelve')], [T`= 32`, w(0, 'thirty-two')]]} lastColor={OK} />
      <EqSplit x={100} y={220} size={64} parts={[[T`\text{total} =`, w(1, 'total')], [T`32`, w(1, 'thirty-two')], [T`{}+ ${XV}`, w(1, 'x', 1)]]} />
      <EqSplit x={100} y={338} size={64} parts={[[T`\text{mean} =`, w(1, 'mean')], [T`\dfrac{32 + ${XV}}{5}`, w(1, 'total', 1)]]} />
      <Win from={w(0, 'first')} to={L4 - 2}>
        <Tiles tiles={LIST} cx={960} y={650} tw={140} slot={slot} dy={-175 * ease(f, up, 12)} />
      </Win>
      {strips.map(([cx, head, ts, a, mid, m]) => (
        <Win key={head} from={a}>
          <Label x={cx} y={530} start={a} size={54}><Vx /> is {head}</Label>
          <Tiles tiles={ts.map((t) => ({ t }))} cx={cx} y={618} tw={92} ring={{ idx: 2, at: m }} />
          <Label x={cx} y={742} start={m} size={52} weight={900} color={OK}>middle: {mid === 'x' ? <Vx /> : mid}</Label>
        </Win>
      ))}
    </>
  );
};

const TRIO_X = 1370;
/** Right-hand check of one case: the sorted list, its middle, (its mean,) and the verdict. */
const CheckPanel: React.FC<{ tiles: Tile[]; x: string; midAt: number; mean?: Part[]; okAt: number }> = ({ tiles, x, midAt, mean, okAt }) => (
  <>
    <Tiles tw={124} cx={TRIO_X} y={285} xs={x} tiles={tiles} ring={{ idx: 2, at: midAt, text: `middle: ${tiles[2].t}` }} />
    {mean && <EqSplit x={TRIO_X} y={555} center size={64} parts={mean} lastColor={OK} />}
    <Chip x={TRIO_X} y={mean ? 730 : 570} center start={okAt} color={OK} size={60}><Vx color="#fff" /> = {x} works ✓</Chip>
  </>
);
const seq = (scene: Scene, ts: string[], words: string[], nth: number[] = []): Tile[] => ts.map((t, i) => ({ t, at: wf(scene, 2, words[i], 0, 0, nth[i] ?? 0) }));

/** The cases "middle 7" and "middle 9": total = 5 × middle, solve, check. */
const KnownMiddle: React.FC<{ scene: Scene; idx: 0 | 2 }> = ({ scene, idx }) => {
  const w = cues(scene);
  const [m, mw, tot, totW, x, xw] = idx === 0 ? ['7', 'seven', '35', 'thirty-five', '3', 'three'] : ['9', 'nine', '45', 'forty-five', '13', 'thirteen'];
  const mul = w(0, mw, idx === 0 ? 2 : 1); // "five times seven": the last time the middle is said
  const okAt = w(2, mw, 2) + 14; // right after the mean is said, so the chip stays up over 2 s
  const states: [number, PillState][][] = [[], [], []];
  if (idx === 2) { states[0] = [[-50, 'ok']]; states[1] = [[-50, 'ok']]; }
  states[idx] = [[0, 'act'], [okAt, 'ok']];
  const tiles = idx === 0 ? seq(scene, ['3', '4', '7', '9', '12'], ['three', 'four', 'seven', 'nine', 'twelve']) : seq(scene, ['4', '7', '9', '12', '13'], ['four', 'seven', 'nine', 'twelve', 'thirteen']);
  return (
    <>
      <Trio cx={TRIO_X} y={135} labels={['7', 'x', '9']} starts={[-50, -50, -50]} states={states} />
      <Label x={100} y={140} center={false} start={0} size={56} weight={900} color={AMB}>If the middle is {m}:</Label>
      <EqSplit x={100} y={260} size={68} parts={[[T`\text{total} =`, w(0, 'total')], [T`5`, w(0, 'five')], [T`\times`, w(0, 'times')], [m, mul], [T`= ${tot}`, w(0, totW)]]} lastColor={OK} />
      <EqSplit x={100} y={400} size={68} parts={[[T`32`, w(1, 'thirty-two')], [T`{}+ ${XV}`, w(1, 'x')], [T`= ${tot}`, w(1, totW)]]} />
      <EqSplit x={100} y={540} size={68} parts={[[T`${XV} =`, w(1, 'x', 1)], [x, w(1, xw)]]} lastColor={OK} />
      <CheckPanel tiles={tiles} x={x} midAt={w(2, mw, 1)} okAt={okAt} mean={[[T`\text{mean} =`, w(2, 'mean')], [T`\dfrac{${tot}}{5} =`, w(2, 'mean')], [m, w(2, mw, 2)]]} />
    </>
  );
};
const Seven: SceneComponent = ({ scene }) => <KnownMiddle scene={scene} idx={0} />;
const Nine: SceneComponent = ({ scene }) => <KnownMiddle scene={scene} idx={2} />;

const XCase: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const okAt = w(2, 'works');
  return (
    <>
      <Trio cx={TRIO_X} y={135} labels={['7', 'x', '9']} starts={[-50, -50, -50]} states={[[[-50, 'ok']], [[0, 'act'], [okAt, 'ok']], []]} />
      <Label x={100} y={140} center={false} start={0} size={56} weight={900} color={AMB}>If the middle is <Vx />:</Label>
      <EqSplit x={100} y={250} size={64} parts={[[T`\text{total} =`, w(0, 'total')], [T`5`, w(0, 'five')], [T`{}\times ${XV}`, w(0, 'times')]]} />
      <EqSplit x={100} y={355} size={64} parts={[[T`32`, w(1, 'thirty-two')], [T`{}+ ${XV}`, w(1, 'x')], [T`= 5${XV}`, w(1, 'five')]]} />
      <EqSplit x={100} y={460} size={64} parts={[[T`32 + ${XV} - ${XV} = 5${XV} - ${XV}`, w(1, 'take')]]} />
      <EqSplit x={100} y={565} size={64} parts={[[T`32`, w(1, 'thirty-two', 1)], [T`= 4${XV}`, w(1, 'four')]]} />
      <EqSplit x={100} y={670} size={64} parts={[[T`${XV} =`, w(1, 'x', 4)], [T`8`, w(1, 'eight')]]} lastColor={OK} />
      <CheckPanel tiles={seq(scene, ['4', '7', '8', '9', '12'], ['four', 'seven', 'eight', 'nine', 'twelve'])} x="8" midAt={w(2, 'middle')} okAt={okAt} />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const s24 = w(1, 'twenty-four');
  const pills: [number, string, string][] = [[420, '3', 'three'], [760, '8', 'eight'], [1100, '13', 'thirteen']];
  return (
    <>
      <Confetti x={960} y={720} start={s24} seed={7} />
      {pills.map(([x, v, p]) => <Chip key={v} x={x} y={210} center start={w(0, p, v === '3' ? 1 : 0)} color={OK} size={84}><span style={{ minWidth: 100, textAlign: 'center' }}>{v}</span></Chip>)}
      {[590, 930].map((x) => <Label key={x} x={x} y={215} start={w(0, 'add')} size={90} weight={900}>+</Label>)}
      <Label x={1270} y={215} start={w(0, 'sum')} size={90} weight={900}>=</Label>
      <Label x={1430} y={205} start={w(0, 'sum')} end={s24} size={100} weight={900} color={MET}>?</Label>
      <Label x={1430} y={195} start={s24} size={120} weight={900} color={OK}>24</Label>
      <ChoiceRow y={430} size={76} greenAt={w(1, 'choice')} />
      <Badge x={960} y={720} value="24" start={s24} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: the seesaw ----------
const BX0 = 150, BX1 = 1770, BLO = 0, BHI = 15, BY = 470;
const bpx = (v: number) => BX0 + ((v - BLO) / (BHI - BLO)) * (BX1 - BX0);
type Wt = { v: number; start: number; end?: number; color: string; label: string };
const Bracket: React.FC<{ v0: number; v1: number; y: number; start: number; end?: number; color: string; text: string; dx?: number }> = ({ v0, v1, y, start, end = INF, color, text, dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const a = bpx(Math.min(v0, v1)), b = bpx(Math.max(v0, v1));
  const w = (b - a) * p;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: a, top: y - 8, width: w, height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: a - 3, top: y - 30, width: 8, height: 30, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: a + w - 5, top: y - 30, width: 8, height: 30, borderRadius: 4, background: color, opacity: p > 0.95 ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: (a + b) / 2 - 150 + dx, top: y + 4, width: 300, textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.05, fontSize: 50, fontWeight: 900, color, opacity: ease(f, start + 8, 8) }}>{text}</div>
    </div>
  );
};
const Seesaw: React.FC<{ weights: Wt[]; pivot: (f: number) => number; pivotAt: number; pivotColor?: (f: number) => string; beamAt: number; children?: React.ReactNode }> = ({
  weights, pivot, pivotAt, pivotColor = () => GRN, beamAt, children,
}) => {
  const f = useCurrentFrame();
  const p = pivot(f);
  const pres = (w: Wt) => ease(f, w.start, 14) * (1 - ease(f, w.end ?? INF, 10));
  const torque = weights.reduce((s, w) => s + pres(w) * (w.v - p), 0);
  const angle = Math.max(-9, Math.min(9, torque)) * ease(f, pivotAt + 2, 10);
  const level = Math.abs(torque) < 0.5;
  const beamL = bpx(BLO), beamR = bpx(BHI);
  const bp = ease(f, beamAt, 20);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${bpx(p)}px ${BY}px`, transform: `rotate(${angle}deg)`, opacity: bp }}>
        <div style={{ position: 'absolute', left: beamL, top: BY - 7, width: beamR - beamL, height: 14, borderRadius: 7, background: MET }} />
        {Array.from({ length: BHI - BLO + 1 }, (_, k) => {
          const v = BLO + k;
          return <div key={k} style={{ position: 'absolute', left: bpx(v) - 2, top: BY + 6, width: 4, height: 16, borderRadius: 2, background: MET }} />;
        })}
        {weights.map((w, i) => {
          if (f < w.start - 1) return null;
          const dropY = (1 - Math.min(1, ease(f, w.start, 16))) * -260;
          return (
            <div key={i} style={{ position: 'absolute', left: bpx(w.v) - 40, top: BY - 7 - 80 + dropY, width: 80, height: 80, borderRadius: '50%', boxSizing: 'border-box', background: w.color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: pres(w) > 0 || f < (w.end ?? INF) ? ease(f, w.start, 6) * (1 - ease(f, w.end ?? INF, 10)) : 0, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }}>
              {w.label === 'x' ? <Vx color="#fff" /> : w.label}
            </div>
          );
        })}
        {children}
      </div>
      {f >= pivotAt && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g transform={`translate(${bpx(p)} ${BY})`} opacity={ease(f, pivotAt, 8)}>
            <path d="M -30 4 L 30 4 L 150 124 L -150 124 Z" fill={pivotColor(f)} />
            <text x={0} y={level ? 90 : 108} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" fontFamily="inherit">{level ? 'mean' : pivotColor(f) === VIO ? 'x?' : 'middle?'}</text>
          </g>
        </svg>
      )}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const L2 = at(scene, 2), L7 = at(scene, 7);
  const s0 = w(0, 'seesaw'), bal = w(0, 'balances');
  const p7 = w(2, 'seven'), up = w(4, 'middle'), x8 = w(4, 'eight'), p9 = w(5, 'middle');
  const x3 = w(3, 'three', 1), x13 = w(6, 'thirteen');
  const pivot = (ff: number) => kf(ff, [[s0, 13], [s0 + 32, 6], [bal + 6, 8], [p7, 8], [p7 + 22, 7], [x8, 7], [x8 + 14, 8], [p9, 8], [p9 + 20, 9]]);
  const weights: Wt[] = [
    ...[4, 7, 9, 12].map((v, i) => ({ v, start: w(0, 'numbers', 0, i * 7), color: GRN, label: String(v) })),
    { v: 3, start: x3, end: up, color: VIO, label: 'x' },
    { v: 8, start: x8, end: p9, color: VIO, label: 'x' },
    { v: 13, start: x13, color: VIO, label: 'x' },
  ];
  return (
    <>
      <Chip x={960} y={170} center start={w(1, 'distances')} end={L2} color={VIO} soft size={54}>distances below the middle = distances above</Chip>
      <Label x={960} y={650} start={w(0, 'numbers')} end={L2} size={52} color="#5b6580">only the 4 known numbers so far</Label>
      <Label x={960} y={150} start={w(2, 'middle')} end={w(3, 'three')} size={56} weight={900} color={AMB}>Middle 7?</Label>
      <EqSplit x={200} y={150} size={60} end={up} color={AMB} parts={[[T`\text{below: } 3`, w(3, 'three')]]} />
      <EqSplit x={1280} y={150} size={60} end={up} color={C.blue} parts={[[T`\text{above: } 2 + 5 = 7`, w(3, 'seven')]]} />
      <EqSplit x={960} y={240} center size={68} end={up} parts={[[T`${XV} =`, w(3, 'x')], [T`7 - 4`, w(3, 'seven', 1)], [T`= 3`, x3]]} lastColor={OK} />
      <EqSplit x={960} y={165} center size={64} end={p9 + 6} parts={[[T`${XV} = \dfrac{4 + 7 + 9 + 12}{4}`, w(4, 'balance')], [T`= \dfrac{32}{4}`, w(4, 'thirty-two')], [T`= 8`, x8]]} lastColor={OK} />
      <Label x={960} y={150} start={p9 + 8} end={w(6, 'seven')} size={56} weight={900} color={AMB}>Middle 9?</Label>
      <EqSplit x={200} y={150} size={60} end={L7} color={AMB} parts={[[T`\text{below: } 5 + 2 = 7`, w(6, 'seven')]]} />
      <EqSplit x={1450} y={150} size={60} end={L7} color={C.blue} parts={[[T`\text{above: } 3`, w(6, 'three')]]} />
      <EqSplit x={960} y={240} center size={68} end={L7} parts={[[T`${XV} =`, w(6, 'x')], [T`9 + 4`, w(6, 'nine')], [T`= 13`, x13]]} lastColor={OK} />
      <Chip x={960} y={735} center start={w(6, 'same')} color={OK} size={56}>Same three: 3, 8, 13</Chip>
      <Chip x={960} y={145} center start={L7} color={VIO} size={54}>When to use it</Chip>
      <Label x={960} y={260} start={w(7, 'distances')} size={54}>the distances to the middle are small and quick to add</Label>
      <Seesaw weights={weights} pivot={pivot} pivotAt={s0} pivotColor={(ff) => (ff >= up && ff < p9 ? VIO : GRN)} beamAt={w(0, 'picture')}>
        <Bracket v0={4} v1={7} y={BY + 165} start={w(2, 'three')} end={up} color={AMB} text="3 below" />
        <Bracket v0={7} v1={9} y={BY + 165} start={w(2, 'two')} end={up} color={C.blue} text="2 above" />
        <Bracket v0={7} v1={12} y={BY + 255} start={w(2, 'five')} end={up} color={C.blue} text="5 above" />
        <Bracket v0={3} v1={7} y={BY + 255} start={w(3, 'four')} end={up} color={VIO} text="4 below" />
        <Bracket v0={4} v1={9} y={BY + 255} start={w(5, 'five')} end={w(6, 'same')} color={AMB} text="5 below" />
        <Bracket v0={7} v1={9} y={BY + 165} start={w(5, 'two')} end={w(6, 'same')} color={AMB} text="2 below" />
        <Bracket v0={9} v1={12} y={BY + 165} start={w(5, 'three')} end={w(6, 'same')} color={C.blue} text="3 above" />
        <Bracket v0={9} v1={13} y={BY + 255} start={w(6, 'four')} end={w(6, 'same')} color={VIO} text="4 above" />
      </Seesaw>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; dim?: number; end?: number; head?: React.ReactNode; headAt: number; children?: React.ReactNode }> = ({ x, y, start, dim = 1, end = INF, head, headAt, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 340, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim }}>
      <div style={{ position: 'absolute', left: 30, top: 18, fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, headAt, 8) }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = cues(scene);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const dim = (i: number) => (f >= L[i + 1] ? 0.5 : 1);
  return (
    <>
      <TCard x={60} y={130} start={0} dim={dim(0)} head="A · 21" headAt={w(0, 'twenty-one')}>
        <Label x={30} y={125} center={false} size={52} color={RED} start={w(0, 'missed')}>missed the small value: <span style={{ opacity: ease(f, w(0, 'three'), 6) }}>3</span></Label>
        <EqSplit x={30} y={220} size={64} parts={[[T`8`, w(0, 'eight')], [T`{}+ 13`, w(0, 'thirteen')], [T`= 21`, w(0, 'twenty-one', 1)]]} />
      </TCard>
      <TCard x={980} y={130} start={L[1]} dim={dim(1)} head={<><Vx color={RED} /> left in the middle</>} headAt={w(1, 'leave')}>
        <Tiles tw={84} cx={264} y={112} tiles={LIST} ring={{ idx: 2, at: w(1, 'middle'), color: RED }} />
        <Label x={560} y={125} center={false} size={54} color={RED} start={w(1, 'only')}>only <span style={{ opacity: ease(f, w(1, 'eight'), 6) }}>8</span></Label>
        <Chip x={30} y={226} start={w(1, 'sort')} color={GRN} size={48}>Sort the list first!</Chip>
      </TCard>
      <TCard x={60} y={490} start={L[2]} dim={dim(2)} head="C · 27" headAt={w(2, 'twenty-seven')}>
        <EqSplit x={30} y={125} size={64} parts={[[T`3 + 8 + 13`, w(2, 'adds')], [rc('+\\,3'), w(2, 'three')], [T`= 27`, w(2, 'time')]]} />
        <Chip x={30} y={232} start={w(2, 'each')} color={RED} size={48}>each value counts once</Chip>
      </TCard>
      <TCard x={980} y={490} start={L[3]} head="D · 32" headAt={w(3, 'thirty-two')}>
        <EqSplit x={300} y={22} size={58} parts={[[T`4 + 7 + 9 + 12`, w(3, 'adds')]]} />
        <Label x={30} y={98} center={false} size={48} start={w(3, 'known')}>only the 4 known numbers</Label>
        <Label x={30} y={172} center={false} size={64} weight={900} color={RED} start={w(3, 'forty-five')}>E · 45</Label>
        <EqSplit x={300} y={176} size={58} parts={[[T`32`, w(3, 'total')], [T`{}+ 13`, w(3, 'thirteen')]]} />
        <Label x={30} y={252} center={false} size={48} start={w(3, 'total')}>the list's total when <Vx /> = <span style={{ opacity: ease(f, w(3, 'thirteen'), 6) }}>13</span></Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VLIST = ['2', '10', 'x', '11', '13'];
const VW = ['two', 'ten', 'x', 'eleven', 'thirteen'];
const Variant: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const nums = VW.map((p) => w(0, p));
  return (
    <>
      <Tiles tiles={VLIST.map((t, i) => ({ t, at: nums[i] }))} cx={960} y={170} tw={190} />
      <VCard y={500} w={1800} sz={64} start={6} nums={nums} have={w(0, 'have')} second={at(scene, 1)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={56} y={150} />
    <Tiles tiles={VLIST.map((t) => ({ t }))} cx={680} y={500} tw={170} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const t19 = w(4, 'nineteen'), strip = w(5, 'two');
  const cx = [350, 960, 1570];
  const trio = w(0, 'known');
  const row = (ts: string[], a: number) => ts.map((t) => ({ t, at: a }));
  return (
    <>
      <Confetti x={cx[2]} y={630} start={t19} seed={11} />
      <EqSplit x={960} y={125} center size={64} parts={[[T`2 + 10 + 11 + 13`, w(0, 'known')], [T`= 36`, w(0, 'thirty-six')]]} lastColor={OK} />
      <Trio cx={960} y={222} gap={610} labels={['10', 'x', '11']} starts={[trio, trio, trio]}
        states={[[[L[1], 'act'], [w(1, 'out'), 'bad']], [[L[2], 'act'], [w(2, 'out'), 'bad']], [[L[3], 'act'], [w(5, 'works'), 'ok']]]} />
      {/* middle ten */}
      <EqSplit x={cx[0]} center y={322} size={60} parts={[[T`\text{total} =`, w(1, 'total')], [T`5 \times 10`, w(1, 'be')], [T`= 50`, w(1, 'fifty')]]} />
      <EqSplit x={cx[0]} center y={410} size={60} parts={[[T`${XV} = 50 - 36`, w(1, 'x')], [T`= 14`, w(1, 'fourteen')]]} />
      <Tiles tw={92} cx={cx[0]} y={525} xs="14" tiles={row(['2', '10', '11', '13', '14'], w(1, 'sort'))} ring={{ idx: 2, at: w(1, 'eleven'), text: 'middle: 11 ✗', color: RED }} />
      {/* middle x */}
      <EqSplit x={cx[1]} center y={340} size={60} parts={[[T`${XV} =`, w(2, 'x')], [T`\dfrac{36}{4}`, w(2, 'thirty-six')], [T`= 9`, w(2, 'nine')]]} />
      <Tiles tw={92} cx={cx[1]} y={525} xs="9" tiles={row(['2', '9', '10', '11', '13'], w(2, 'sorts'))} ring={{ idx: 2, at: w(2, "isn't"), text: 'middle: 10 ✗', color: RED }} />
      {/* middle eleven */}
      <EqSplit x={cx[2]} center y={322} size={60} parts={[[T`\text{total} =`, w(3, 'total')], [T`5 \times 11`, w(3, 'be')], [T`= 55`, w(3, 'fifty-five')]]} />
      <EqSplit x={cx[2]} center y={410} size={60} parts={[[T`${XV} = 55`, w(3, 'take')], [T`{}- 36`, w(3, 'thirty-six')], [T`=`, w(3, 'is')], [T`19`, t19]]} lastColor={OK} />
      <Badge x={cx[2]} y={630} value="19" start={t19} end={strip} />
      <Tiles tw={92} cx={cx[2]} y={525} xs="19" tiles={['2', '10', '11', '13', '19'].map((t, i) => ({ t, at: w(5, [...VW.slice(0, 2), 'eleven', 'thirteen', 'nineteen'][i]) }))} ring={{ idx: 2, at: w(5, 'middle'), text: 'middle: 11 ✓' }} />
      <Chip x={960} y={732} center start={w(5, 'only')} color={OK} size={52}>Only <Vx color="#fff" /> = 19 works</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = cues(scene);
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={230} start={w(0, 'one')} end={L2} size={80} weight={900}>One unknown in a list</Label>
      <Label x={960} y={370} start={w(0, 'middle')} end={L2} size={62} color="#5b6580">→ the middle can only be a few numbers</Label>
      <Chip x={960} y={530} center start={w(0, 'try')} end={L2} color={GRN} size={70}>Try each one</Chip>
      <Chip x={960} y={200} center start={w(1, 'solve')} color={GRN} soft size={66}>Solve for <Vx /></Chip>
      <Chip x={960} y={370} center start={w(1, 'sort')} color={VIO} soft size={66}>Sort, then check the middle</Chip>
      <Chip x={960} y={540} center start={w(1, 'keep')} color={OK} size={66}>Keep every value that fits</Chip>
      <SignOff start={w(1, 'happy')} text="Happy sorting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-seven': Seven,
  'sol1-x': XCase,
  'sol1-nine': Nine,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the printed tiles with x lifted out of its slot. No value of x, no seesaw.
export const Thumb: React.FC = () => {
  const box: React.CSSProperties = { position: 'absolute', width: 122, height: 150, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 82, fontWeight: 900 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Does', <span key="x"><Vx /> Go?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 480 }}>
        {['4', '7', 'x', '9', '12'].map((t, i) => (
          <div key={t} style={{ ...box, left: i * 134, top: 300, background: t === 'x' ? 'transparent' : NEU, border: t === 'x' ? `7px dashed ${VIO}` : '6px solid #cfd4e2' }}>{t === 'x' ? '' : t}</div>
        ))}
        <div style={{ ...box, left: 239, top: 30, width: 180, height: 200, fontSize: 130, background: VT, border: `8px solid ${VIO}`, transform: 'rotate(-6deg)' }}><Vx /></div>
      </div>
    </ThumbFrame>
  );
};
