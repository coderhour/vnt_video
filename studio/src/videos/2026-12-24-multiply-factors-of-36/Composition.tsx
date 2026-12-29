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

export const SLUG = '2026-12-24-multiply-factors-of-36';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const NEU = '#e8eaf1';
const SIX = 'linear-gradient(90deg, #0cc281 50%, #7b61ff 50%)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if it is not spoken. */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={`${i > 0 && /^\s*(\+|=|\\times)/.test(t) ? '{}' : ''}${t}${/(\\times|\+|=)\s*$/.test(t) ? '{}' : ''}`} size={size} color={color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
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

const Outline: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number }> = ({ x, y, w, h, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A square number tile: pops in at `start`, fades out at `end`, can hop once at `hop` and sink by `dy`. */
const Tile: React.FC<{ x: number; y: number; s?: number; bg?: string; fg?: string; start?: number; end?: number; dash?: boolean; fs?: number; hop?: number; dy?: number; op?: number; children: React.ReactNode }> = ({
  x, y, s = 100, bg = GRN, fg = '#fff', start = 0, end = INF, dash = false, fs, hop = INF, dy = 0, op = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = f >= hop && f < hop + 20 ? -22 * Math.sin((Math.PI * (f - hop)) / 20) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy + h, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, background: dash ? 'rgba(255,255,255,0.6)' : bg, border: dash ? `5px dashed ${bg}` : 'none', color: dash ? bg : fg, fontSize: fs ?? Math.max(48, Math.round(s * 0.58)), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: op * (1 - ease(f, end - 7, 7)), boxShadow: dash ? 'none' : '0 4px 10px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const PairCard: React.FC<{ x: number; y: number; a: number; b: number; start?: number; op?: number; w?: number }> = ({ x, y, a, b, start = 0, op = 1, w = 340 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: '5px solid #cfd4e2', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op * ease(f, start, 8) }}>
      <Tex tex={`${gc(a)} \\times ${vc(b)}`} size={56} color={INK} />
    </div>
  );
};

const SX = (k: number) => 465 + k * 110; // nine slots in a row, 100 px tiles
const FACT = [1, 2, 3, 4, 6, 9, 12, 18, 36];

// ---------- the question card and the choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; w: number; sz: number; m1?: number }> = ({ y = 150, w: ww, sz, m1 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the {mk(m1, 'product of all the positive factors of 36')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const EXPO = [2, 4, 8, 9, 18];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {EXPO.map((e, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 18)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span>
            <Tex tex={T`6^{${e}}`} size={size} color={green ? '#fff' : INK} />
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the multiplying machine (intro, thumb) ----------
const Machine: React.FC<{ op?: number }> = ({ op = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: op }}>
    <div style={{ position: 'absolute', left: 560, top: 330, width: 800, height: 340, borderRadius: 48, background: '#dfe3ee', border: '6px solid #c3c9da', boxShadow: '0 12px 36px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 230, fontWeight: 900, color: GRN, lineHeight: 1 }}>×</div>
    <div style={{ position: 'absolute', left: 905, top: 690, width: 110, height: 110, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
  </div>
);

const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Machine />
      {Array.from({ length: 14 }, (_, i) => {
        const st = 4 + i * 13;
        const p = (f - st) / 38;
        if (p < 0 || p > 1) return null;
        const cx = 720 + ((i * 173) % 520);
        const x = cx + (960 - cx) * p;
        const y = 150 + 180 * p * p;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 45, top: y, width: 90, height: 90, borderRadius: 18, background: '#5b6578', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.5 * p}) rotate(${(i % 2 ? 1 : -1) * 14 * (1 - p)}deg)`, opacity: 1 - ease(f, st + 28, 10), boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>?</div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 2, 'squared'), wf(scene, 2, 'fourth'), wf(scene, 2, 'eighth'), wf(scene, 2, 'ninth'), wf(scene, 2, 'eighteenth')];
  return (
    <>
      <Machine op={1 - ease(f, 0, 20)} />
      <QCard w={1500} sz={52} y={150} m1={wf(scene, 1, 'product')} />
      <ChoiceRow x={60} y={400} size={64} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const [one, thirtysix] = [wf(scene, 0, 'one'), wf(scene, 0, 'thirty six', 0, 0, 1)];
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={270} size={60} />
      <Win from={0} to={L2}>
        <EqSplit x={160} y={430} size={72} parts={[[T`36 \div 3 =`, wf(scene, 0, 'into')], [T`12`, wf(scene, 0, 'nothing')]]} />
        <Chip x={720} y={430} start={wf(scene, 0, 'nothing')} color={OK} soft size={52}>✓ nothing left over</Chip>
        <Tile x={160} y={580} s={110} bg={GRN} start={one}>1</Tile>
        <Tile x={290} y={580} s={110} bg={VIO} start={thirtysix}>36</Tile>
        <Label x={440} y={600} center={false} start={thirtysix}>both count</Label>
      </Win>
      <Win from={L2} to={INF}>
        <Label x={160} y={430} center={false} size={64} weight={900} start={wf(scene, 1, 'product')}>product = multiply</Label>
        <EqSplit x={160} y={550} size={72} parts={[[T`1 \times 2 \times \cdots \times 36`, wf(scene, 1, 'multiply')]]} />
        <Label x={160} y={660} center={false} color={VIO} start={wf(scene, 1, 'multiply', 0, 12)}>factors only</Label>
        <EqSplit x={1480} y={410} center size={120} parts={[[vc(T`6^{?}`), wf(scene, 1, 'of six', 1)]]} />
        <Label x={1480} y={580} start={wf(scene, 1, 'sixes')} color={VIO}>how many 6s?</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1360} sz={48} y={160} />
    <ChoiceRow x={60} y={400} size={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: pairs ----------
const SolPairs: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const c = sq(scene, 1, 'one thirty two eighteen three twelve four nine');
  const rows: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9]];
  const six1 = wf(scene, 2, 'comes six', 1), six2 = wf(scene, 2, 'six again');
  const once = wf(scene, 3, 'once'), alone = wf(scene, 3, 'left');
  const [four, lone, nine] = [wf(scene, 4, 'four'), wf(scene, 4, 'lone'), wf(scene, 4, 'nine')];
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={960} y={340} center size={76} parts={[[gc(T`\text{factor}`), wf(scene, 0, 'factors')], [T`\times`, wf(scene, 0, 'that')], [vc(T`\text{partner}`), wf(scene, 0, 'partners')], [T`= 36`, wf(scene, 0, 'thirty')]]} />
      </Win>
      <Win from={L2} to={INF}>
        {rows.map(([a, b], i) => (
          <div key={i}>
            <Tile x={100} y={190 + i * 105} s={90} bg={GRN} start={c[i * 2]}>{a}</Tile>
            <Label x={212} y={202 + i * 105} center={false} size={56} start={c[i * 2]}>×</Label>
            <Tile x={275} y={190 + i * 105} s={90} bg={VIO} start={c[i * 2 + 1]}>{b}</Tile>
          </div>
        ))}
      </Win>
      <Win from={L3} to={INF}>
        <Tile x={1000} y={190} s={90} bg={RED} start={wf(scene, 2, 'five')}>5</Tile>
        <Label x={1120} y={205} center={false} color={RED} start={wf(scene, 2, 'five', 0, 12)}>✗ no partner</Label>
        <Tile x={1000} y={340} s={100} bg={GRN} start={six1} end={alone}>6</Tile>
        <Tile x={1000} y={340} s={100} bg={AMB} start={alone}>6</Tile>
        <Label x={1120} y={356} center={false} size={56} start={six2} end={once}>×</Label>
        <Tile x={1190} y={340} s={100} bg={VIO} dash start={six2} end={once}>6</Tile>
        <Label x={1050} y={460} color={AMB} start={alone}>left alone</Label>
      </Win>
      <Win from={at(scene, 4)} to={INF}>
        <EqSplit x={1000} y={540} size={60} parts={[[T`4 \text{ pairs}`, four], [T`+ \text{ lone } 6`, lone]]} />
        <EqSplit x={1000} y={640} size={72} parts={[[T`= ${gc(T`9 \text{ factors}`)}`, nine]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: count the sixes (KEY VISUAL) ----------
const SolSixes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const six = sq(scene, 0, 'six six', 'and thirty six');
  const times = wf(scene, 0, 'times');
  const tA = wf(scene, 1, 'four'), tB = wf(scene, 1, 'eight');
  const slide = wf(scene, 1, 'add in');
  const hop = wf(scene, 3, 'ninth');
  const pairStart = (j: number) => (j === 0 ? six[0] : tA + ((2 * j - 2) * (tB - tA)) / 5);
  const slideP = ease(f, slide, 24);
  return (
    <>
      {[0, 1, 2, 3].map((j) => (
        <PairCard key={j} x={60 + j * 370} y={160} a={[1, 2, 3, 4][j]} b={[36, 18, 12, 9][j]} start={0} op={1 - 0.65 * ease(f, pairStart(j), 10)} />
      ))}
      <Win from={0} to={L2}>
        <EqSplit x={960} y={290} center size={64} parts={[[T`36`, wf(scene, 0, 'and thirty', 1)], [T`=`, six[1]], [T`6`, six[0]], [T`\times`, times], [T`6`, six[1]]]} />
      </Win>
      {/* tiles: slots 0-7 are the eight sixes, slot 8 the lone one */}
      {Array.from({ length: 8 }, (_, k) => {
        const j = Math.floor(k / 2);
        const st = k < 2 ? six[k] : pairStart(j) + (k % 2) * 4;
        return <Tile key={k} x={SX(k)} y={400} bg={GRN} start={st} hop={hop + k * 2}>6</Tile>;
      })}
      <Tile x={1620 + (SX(8) - 1620) * slideP} y={175 + (400 - 175) * slideP} bg={AMB} start={0} hop={hop + 16}>6</Tile>
      <Label x={1670} y={290} size={48} color={AMB} start={4} end={slide}>lone 6</Label>
      <Label x={SX(0) + 100} y={505} color={GRN} start={wf(scene, 0, 'worth two', 1)} end={tB}>2 sixes</Label>
      <Label x={SX(0) + 435} y={505} color={GRN} start={tB}>8 sixes</Label>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={566} center size={100} parts={[[T`8`, wf(scene, 2, 'eight')], [T`+ 1`, wf(scene, 2, 'one')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={960} y={566} center size={110} parts={[[gc(T`6^{9}`), wf(scene, 3, 'ninth')]]} />
      </Win>
      <ChoiceRow x={60} y={718} size={60} greenAt={wf(scene, 4, 'd')} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: the factor table ----------
const G = { ox: 300, oy: 330, cw: 170, ch: 120, gap: 14 };
const gx = (c: number) => G.ox + c * (G.cw + G.gap);
const gy = (r: number) => G.oy + r * (G.ch + G.gap);
const GH = 3 * G.ch + 2 * G.gap;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const gridAt = wf(scene, 1, 'table');
  const colH = sq(scene, 1, 'one two four', 'across');
  const rowH = sq(scene, 1, 'one three nine', 'down');
  const cells = sq(scene, 2, 'one two four three six twelve nine eighteen thirty');
  const colT = sq(scene, 3, 'none one two');
  const [z, o, t, th1, th2, nn] = sq(scene, 4, 'zero one two three three nine');
  const rowT = [0, 1, 2].map((r) => wf(scene, 5, 'same') + r * 24);
  const [match, three, sixes, nine, ninth] = [wf(scene, 6, 'match'), wf(scene, 6, 'three'), wf(scene, 6, 'sixes'), wf(scene, 6, 'nine'), wf(scene, 6, 'ninth')];
  const m = ease(f, sixes, 16);
  const pick = wf(scene, 7, 'pick');
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={960 + 440 * ease(f, gridAt - 12, 18)} y={450} center size={76} parts={[[T`36`, wf(scene, 0, 'thirty')], [T`=`, wf(scene, 0, 'nine')], [T`4`, wf(scene, 0, 'four')], [T`\times 9`, wf(scene, 0, 'nine')], [T`=`, wf(scene, 0, 'three')], [gc('2^{2}'), wf(scene, 0, 'two')], [`\\times ${vc('3^{2}')}`, wf(scene, 0, 'three')]]} />
      </Win>
      {/* headers */}
      {[0, 1, 2].map((c) => (
        <Label key={`h${c}`} x={gx(c) + G.cw / 2} y={G.oy - 92} size={64} weight={900} color={GRN} start={colH[c]}>{2 ** c}</Label>
      ))}
      {[0, 1, 2].map((r) => (
        <Label key={`r${r}`} x={G.ox - 100} y={gy(r) + 28} size={60} weight={900} color={VIO} start={rowH[r]}>× {3 ** r}</Label>
      ))}
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => {
        const a = cells[r * 3 + c];
        const shown = f >= a;
        return (
          <div key={`${c}-${r}`} style={{ position: 'absolute', left: gx(c), top: gy(r), width: G.cw, height: G.ch, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, gridAt, 10), background: shown ? '#fff' : 'rgba(255,255,255,0.35)', border: shown ? '4px solid #cfd4e2' : '4px dashed #d6dae6', boxShadow: shown ? '0 4px 14px rgba(30,40,80,0.08)' : 'none' }}>
            {shown && <div style={{ fontSize: 60, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, a))})` }}>{2 ** c * 3 ** r}</div>}
          </div>
        );
      }))}
      {/* twos by column */}
      {[0, 1, 2].map((c) => (
        <div key={`ct${c}`}>
          <Outline x={gx(c) - 8} y={G.oy - 8} w={G.cw + 16} h={GH + 16} color={GRN} start={colT[c]} end={L6} />
          <Label x={gx(c) + G.cw / 2} y={G.oy + GH + 14} size={64} weight={900} color={GRN} start={colT[c]} end={L7}>{c}</Label>
        </div>
      ))}
      {/* threes by row */}
      {[0, 1, 2].map((r) => (
        <div key={`rt${r}`}>
          <Outline x={G.ox - 8} y={gy(r) - 8} w={3 * G.cw + 2 * G.gap + 16} h={G.ch + 16} color={VIO} start={rowT[r]} end={L7} />
          <Label x={gx(2) + G.cw + 60} y={gy(r) + 28} size={64} weight={900} color={VIO} start={rowT[r]} end={L7}>{r}</Label>
        </div>
      ))}
      <Win from={L4} to={L7}>
        <Label x={1000} y={250} center={false} color={GRN} start={wf(scene, 3, 'twos')}>twos in each number</Label>
      </Win>
      <Win from={L5} to={L7}>
        <EqSplit x={1000} y={340} size={64} parts={[[T`0`, z], [T`+ 1`, o], [T`+ 2`, t], [T`= 3`, th1]]} />
      </Win>
      <Win from={L5} to={nine}>
        <EqSplit x={1000} y={450} size={64} parts={[[T`3 \times 3 =`, th2], [gc(T`9 \text{ twos}`), nn]]} />
      </Win>
      <Win from={L6} to={nine}>
        <EqSplit x={1000} y={560} size={64} parts={[[vc(T`9 \text{ threes}`), wf(scene, 5, 'nine')]]} />
      </Win>
      <Win from={L7} to={INF}>
        {Array.from({ length: 9 }, (_, k) => (
          <div key={k}>
            <Tile x={1000 + k * 94} y={200 + 200 * m} s={84} bg={GRN} start={match + k * 3} end={sixes + 18} op={1 - m}>2</Tile>
            <Tile x={1000 + k * 94} y={292 + 108 * m} s={84} bg={VIO} start={three + k * 3} end={sixes + 18} op={1 - m}>3</Tile>
            <Tile x={1000 + k * 94} y={400} s={84} bg={SIX} start={sixes + 4} hop={ninth + k}>6</Tile>
          </div>
        ))}
        <EqSplit x={1000} y={520} size={64} parts={[[gc(T`2^{9}`), nine], [T`\times`, nine + 10], [vc(T`3^{9}`), nine + 16], [T`= 6^{9}`, ninth]]} />
        <Card x={1000} y={630} w={840} h={170} color={GRN} start={pick} />
        <Label x={1034} y={655} center={false} w={770} start={pick}>Pick the table to see the primes inside.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; e: number; start: number; strike: number }> = ({ letter, e, start, strike }) => (
  <>
    <Chip x={960} y={140} center start={start} color={RED} soft size={64}>{letter} <Tex tex={T`6^{${e}}`} size={64} color={INK} /></Chip>
    <Strike x={835} y={212} w={250} start={strike} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  // C: forgets the lone 6
  const drop = wf(scene, 0, 'forgets');
  const q = Math.min(1, Math.max(0, (f - drop) / 22));
  // E: every factor counted as 36
  const nineF = wf(scene, 1, 'nine');
  // E: a pair makes one 36
  const pair = wf(scene, 2, 'pair'), thirty = wf(scene, 2, 'thirty');
  // B: each pair is one 6, lone 6 lost
  const four = wf(scene, 3, 'four'), oneSix = wf(scene, 3, 'one six'), lost = wf(scene, 3, 'lone');
  const lq = Math.min(1, Math.max(0, (f - lost) / 22));
  return (
    <>
      {/* C: 6^8 */}
      <Win from={0} to={L[1]}>
        <TrapChip letter="C" e={8} start={wf(scene, 0, 'choice')} strike={wf(scene, 0, 'still')} />
        {Array.from({ length: 9 }, (_, k) => (
          <Tile key={k} x={SX(k)} y={300} bg={k === 4 ? AMB : GRN} start={4 + k * 3} end={k === 4 ? drop + 22 : INF} dy={k === 4 ? 200 * q * q : 0}>6</Tile>
        ))}
        <EqSplit x={960} y={490} center size={96} parts={[[T`6^{8}`, wf(scene, 0, 'eighth')]]} />
        <Label x={960} y={620} color={RED} start={drop}>forgot the middle 6</Label>
      </Win>
      {/* E: 6^18 */}
      <Win from={L[1]} to={L[3]}>
        <TrapChip letter="E" e={18} start={wf(scene, 1, 'choice')} strike={wf(scene, 2, 'so')} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        {Array.from({ length: 9 }, (_, k) => (
          <Tile key={k} x={SX(k)} y={300} bg={NEU} fg={INK} start={nineF + k * 3}>36</Tile>
        ))}
      </Win>
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={960} y={490} center size={90} parts={[[T`36^{9}`, wf(scene, 1, 'thirty')], [T`= 6^{18}`, wf(scene, 1, 'thirty', 0, 16)]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Tile x={700} y={310} s={120} bg={NEU} fg={INK} start={pair}>2</Tile>
        <Label x={855} y={336} size={60} start={pair}>×</Label>
        <Tile x={890} y={310} s={120} bg={NEU} fg={INK} start={pair}>18</Tile>
        <Label x={1055} y={336} size={60} start={thirty}>=</Label>
        <Tile x={1100} y={310} s={120} bg={GRN} start={thirty}>36</Tile>
        <Label x={960} y={650} color={RED} start={wf(scene, 2, 'so')}>two factors, one 36: counted twice</Label>
      </Win>
      {/* B: 6^4 */}
      <Win from={L[3]} to={L[4]}>
        <TrapChip letter="B" e={4} start={wf(scene, 3, 'choice')} strike={lost} />
        {[0, 1, 2, 3].map((j) => (
          <div key={j}>
            <PairCard x={60 + j * 370} y={290} a={[1, 2, 3, 4][j]} b={[36, 18, 12, 9][j]} start={four + j * 4} />
            <Tile x={60 + j * 370 + 125} y={415} s={90} bg={RED} dash start={oneSix + j * 6}>6</Tile>
            <Strike x={60 + j * 370 + 110} y={456} w={120} start={oneSix + j * 6 + 8} />
          </div>
        ))}
        <Tile x={1620} y={295} s={100} bg={AMB} start={four} end={lost + 22} dy={220 * lq * lq}>6</Tile>
        <EqSplit x={960} y={545} center size={72} parts={[[T`\text{each pair} = 6 \times 6`, oneSix + 24]]} />
        <Label x={960} y={650} color={RED} start={wf(scene, 3, 'and')}>one 6 per pair, lone 6 lost</Label>
      </Win>
      {/* A: 6^2 */}
      <Win from={L[4]} to={INF}>
        <TrapChip letter="A" e={2} start={wf(scene, 4, 'choice')} strike={wf(scene, 4, 'just')} />
        {FACT.map((v, k) => (
          <Tile key={k} x={SX(k)} y={300} bg={k === 8 ? RED : NEU} fg={k === 8 ? '#fff' : '#9aa3b5'} start={4 + k * 3}>{v}</Tile>
        ))}
        <EqSplit x={960} y={490} center size={90} parts={[[T`6^{2} = 36`, wf(scene, 4, 'thirty')]]} />
        <Label x={960} y={620} color={RED} start={wf(scene, 4, 'just')}>just one factor</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Sp: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, s, 8) }}>{children}</span>;
};
const VCard: React.FC<{ y: number; w: number; sz: number; s: number[] }> = ({ y, w: ww, sz, s }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, textWrap: 'balance', ...fadeUp(f, s[0], 10) }}>
      <Sp s={s[0]}>Multiply all the positive factors of 64.</Sp>{' '}
      <Sp s={s[1]}>Write the product as a power of 8.</Sp>{' '}
      <Sp s={s[2]}>Which power is it?</Sp>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={270} w={1800} sz={64} s={[wf(scene, 0, 'multiply'), wf(scene, 1, 'write'), wf(scene, 1, 'which')]} />
    <EqSplit x={960} y={620} center size={110} parts={[[T`\text{product} = 8^{?}`, wf(scene, 1, 'of eight', 1)]]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={250} w={1300} sz={56} s={[0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const c = sq(scene, 0, 'one sixty two thirty four sixteen eight');
  const rows: [number, number][] = [[1, 64], [2, 32], [4, 16]];
  const [e8, three, eights] = [wf(scene, 1, 'eight'), wf(scene, 1, 'three'), wf(scene, 1, 'eights')];
  return (
    <>
      <Win from={0} to={INF}>
        {rows.map(([a, b], i) => (
          <div key={i}>
            <Tile x={100} y={190 + i * 105} s={90} bg={GRN} start={c[i * 2]}>{a}</Tile>
            <Label x={212} y={202 + i * 105} center={false} size={56} start={c[i * 2]}>×</Label>
            <Tile x={275} y={190 + i * 105} s={90} bg={VIO} start={c[i * 2 + 1]}>{b}</Tile>
          </div>
        ))}
        <Tile x={100} y={520} s={100} bg={AMB} start={c[6]}>8</Tile>
        <Label x={230} y={545} center={false} color={AMB} start={wf(scene, 0, 'left')}>left alone</Label>
      </Win>
      <Win from={L2} to={INF}>
        <EqSplit x={1000} y={200} size={64} parts={[[T`64 = 8 \times 8`, e8]]} />
        {Array.from({ length: 6 }, (_, k) => (
          <Tile key={k} x={1000 + k * 110} y={330} bg={GRN} start={three + (k * (eights - three)) / 5}>8</Tile>
        ))}
      </Win>
      <Win from={L3} to={INF}>
        <Tile x={1000 + 6 * 110} y={330} bg={AMB} start={wf(scene, 2, 'one')}>8</Tile>
        <EqSplit x={1000} y={470} size={100} parts={[[T`6`, wf(scene, 2, 'six')], [T`+ 1`, wf(scene, 2, 'one')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={1000} y={620} size={130} parts={[[gc(T`8^{7}`), wf(scene, 3, 'seventh')]]} />
        <Confetti x={1500} y={640} start={wf(scene, 3, 'seventh')} seed={9} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const pairAt = wf(scene, 0, 'pair');
  return (
    <>
      {FACT.map((v, k) => (
        <Tile key={k} x={SX(k)} y={300} bg={k === 4 ? AMB : NEU} fg={k === 4 ? '#fff' : INK} start={4 + k * 3} hop={k === 4 ? wf(scene, 0, 'left') : INF}>{v}</Tile>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2, 3].map((i) => {
          const a = SX(i) + 50, b = SX(8 - i) + 50;
          const p = ease(f, pairAt + i * 10, 16);
          return <path key={i} d={`M${a},410 Q${(a + b) / 2},${410 + (b - a) * 0.28} ${b},410`} pathLength={1} fill="none" stroke={i % 2 ? VIO : GRN} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} />;
        })}
      </svg>
      <Label x={SX(4) + 50} y={195} color={AMB} start={wf(scene, 0, 'square root')}>the square root</Label>
      <Win from={L2} to={INF}>
        <EqSplit x={960} y={650} center size={80} parts={[[T`2 \text{ per pair}`, wf(scene, 1, 'two')], [T`+ 1 \text{ for the loner}`, wf(scene, 1, 'plus')]]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep on pairing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': SolPairs,
  'sol1-sixes': SolSixes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the "×" machine with face-down tiles going in and "36" on its front. No answer, no pairs, no powers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Comes', <span key="o" style={{ color: RED }}>Out?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 580 }}>
      <div style={{ position: 'absolute', left: -40, top: 150, width: 700, height: 300, borderRadius: 44, background: '#dfe3ee', border: '6px solid #c3c9da', boxShadow: '0 12px 30px rgba(30,40,80,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'space-around', fontWeight: 900, lineHeight: 1 }}>
        <span style={{ fontSize: 220, color: GRN }}>×</span>
        <span style={{ color: INK, textAlign: 'center' }}><div style={{ fontSize: 64 }}>factors of</div><div style={{ fontSize: 150 }}>36</div></span>
      </div>
      {[[60, -10, -12], [190, 20, 10], [320, -20, -8], [450, 10, 14]].map(([x, y, r], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, borderRadius: 20, background: '#5b6578', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${r}deg)`, boxShadow: '0 4px 10px rgba(30,40,80,0.22)' }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 275, top: 470, width: 110, height: 110, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
