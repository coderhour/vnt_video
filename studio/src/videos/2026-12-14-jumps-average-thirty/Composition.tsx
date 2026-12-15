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

export const SLUG = '2026-12-14-jumps-average-thirty';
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
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json; hyphenated numbers are one word). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

// ---------- the hop line: x = 160 + 28 * value ----------
const PX = (v: number) => 160 + 28 * v;
const HALO = { stroke: C.bg, strokeWidth: 12, paintOrder: 'stroke' } as const;

const Axis: React.FC<{ y: number; start?: number }> = ({ y, start = 0 }) => {
  const f = useCurrentFrame();
  return <line x1={160} x2={160 + 1680 * ease(f, start, 22)} y1={y} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />;
};

type DotP = { v: number; s: number; y: number; label?: string | false; above?: boolean; color?: string; faint?: boolean; hollow?: boolean; size?: number };
const Dot: React.FC<DotP> = ({ v, s, y, label, above = false, color = GRN, faint = false, hollow = false, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const p = pop(f, s);
  const r = faint ? 11 : 22;
  const lab = label === undefined ? String(v) : label;
  return (
    <g>
      <g transform={`translate(${PX(v)} ${y}) scale(${p})`}>
        <circle r={r} fill={hollow ? C.bg : color} stroke={hollow ? color : 'none'} strokeWidth={hollow ? 7 : 0} opacity={faint ? 0.55 : 1} />
      </g>
      {lab !== false && (
        <text x={PX(v)} y={above ? y - 50 : y + 66} fontSize={size} fontWeight={900} textAnchor="middle" fill={color === GRN ? C.ink : color} opacity={ease(f, s, 8)} {...HALO}>{lab}</text>
      )}
    </g>
  );
};

/** Purple hop arc between two values (drawn over 14 frames ending at `s`). `lift` = y of its end points. */
const Arc: React.FC<{ a: number; b: number; y: number; s: number; color?: string; h?: number; dash?: boolean; w?: number }> = ({ a, b, y, s, color = VIO, h, dash = false, w = 8 }) => {
  const f = useCurrentFrame();
  const x1 = PX(a), x2 = PX(b);
  const hh = h ?? Math.max(60, Math.min(220, Math.abs(x2 - x1) * 0.5));
  const p = ease(f, s - 14, 14);
  if (f < s - 14) return null;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * hh} ${x2} ${y}`;
  return dash ? (
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="4 18" opacity={p} />
  ) : (
    <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  );
};

const Brace: React.FC<{ a: number; b: number; y: number; start: number; end?: number; color?: string; label?: string; size?: number; labelDy?: number; gx?: [number, number] }> = ({
  a, b, y, start, end = INF, color = VIO, label, size = 56, labelDy = 18, gx,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = gx ? gx[0] : PX(a), x2 = gx ? gx[1] : PX(b);
  const p = ease(f, start, 14);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <>
      <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * p, height: 8, borderRadius: 4, background: color, opacity: o }} />
      <div style={{ position: 'absolute', left: x1, top: y - 14, width: 8, height: 36, borderRadius: 4, background: color, opacity: o }} />
      <div style={{ position: 'absolute', left: x1 + (x2 - x1) * p - 8, top: y - 14, width: 8, height: 36, borderRadius: 4, background: color, opacity: o }} />
      {label && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + labelDy, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start + 6, 10) * o }}>{label}</div>
      )}
    </>
  );
};

const Pivot: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
      <polygon points="0,0 -46,76 46,76" fill={AMB} />
    </g>
  );
};

// ---------- the list tiles ----------
type Tile = [string, number, number]; // text, width, start frame
const TileRow: React.FC<{ tiles: Tile[]; x: number; y: number; scale?: number; chip?: { text: string; start: number }; chipDy?: number }> = ({ tiles, x, y, scale = 1, chip, chipDy = 0 }) => {
  const f = useCurrentFrame();
  let left = 0;
  const out = tiles.map(([t, w, s], i) => {
    const el = (
      <div key={i} style={{ position: 'absolute', left, top: 0, width: w, height: 120, boxSizing: 'border-box', borderRadius: 24, background: NEU, border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'pre', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
        {t.split(/(\?)/).map((p, k) => (p === '?' ? <span key={k} style={{ color: VIO, fontStyle: 'italic' }}>?</span> : <span key={k}>{p}</span>))}
      </div>
    );
    left += w + 20;
    return el;
  });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1800, height: 120, transformOrigin: '0 0', transform: `scale(${scale})` }}>
      {out}
      {chip && (
        <div style={{ position: 'absolute', left: left + 30, top: 8 + chipDy, opacity: ease(f, chip.start, 8), transform: `scale(${0.9 + 0.1 * ease(f, chip.start, 12)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: C.card, border: `5px solid ${AMB}`, borderRadius: 999, padding: '4px 34px', fontSize: 72, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          {chip.text}
        </div>
      )}
    </div>
  );
};
const TILES12 = (s = -10): Tile[] => [['12', 170, s], ['12 + ?', 330, s], ['12 + ? + ?', 470, s], ['…', 100, s]];

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A list of whole numbers {mk(m1, 'starts at 12')} and goes up by {mk(m2, 'the same whole number each time')}. {mk(m3, 'The average of the numbers in the list is 30')}. How many such lists are there?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A new list starts at 3 and goes up by the same whole number each time. The average of the numbers in the list is 27. How many such lists are there?
    </div>
  );
};
const CHOICES = ['6', '8', '9', '18', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; redAt?: Record<number, number>; greenAt?: number; start?: number; end?: number }> = ({
  x, y, size, pulses = [], redAt = {}, greenAt = INF, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {'ABCDE'[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bet = wf(scene, 0, 'every');
  const tiles = TILES12(-10);
  const cx = (i: number) => 60 + tiles.slice(0, i).reduce((a, t) => a + t[1] + 20, 0) + tiles[i][1] / 2;
  const bounce = (k: number) => -14 * Math.abs(Math.sin((f - bet - k * 12) / 6));
  return (
    <>
      <TileRow tiles={tiles} x={60} y={390} chip={{ text: 'average = 30', start: wf(scene, 0, 'averages') }} />
      <Chip x={60} y={130} start={0} color={VIO} size={56}>Bodhi</Chip>
      <Svg>
        <Arc a={(cx(0) - 160) / 28} b={(cx(1) - 160) / 28} y={375} s={bet + 14} h={50} />
        <Arc a={(cx(1) - 160) / 28} b={(cx(2) - 160) / 28} y={375} s={bet + 40} h={50} />
      </Svg>
      <Label x={(cx(0) + cx(1)) / 2} y={225 + bounce(0)} start={bet + 8} size={72} color={VIO} weight={900}>?</Label>
      <Label x={(cx(1) + cx(2)) / 2} y={225 + bounce(1)} start={bet + 34} size={72} color={VIO} weight={900}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 3, 'six eight nine eighteen thirty-six');
  return (
    <>
      <TileRow tiles={TILES12(-10)} x={60} y={390 - 250 * k} scale={1 - 0.3 * k} chip={{ text: 'average = 30', start: -10 }} />
      <QCard y={290} w={1800} sz={52} m1={wf(scene, 1, 'starts')} m2={wf(scene, 2, 'same')} m3={wf(scene, 2, 'average')} />
      <ChoiceRow x={60} y={600} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={140} />
    <ChoiceRow x={60} y={392} size={48} />
    <Label x={60} y={480} center={false} size={56} color={VIO} weight={900} start={0}>What we know</Label>
    <Chip x={60} y={575} soft color={GRN} size={50} start={wf(scene, 0, 'jump')}>Pick one jump size (a whole number)</Chip>
    <Chip x={60} y={675} soft color={GRN} size={50} start={wf(scene, 0, 'decides')}>The list stops somewhere</Chip>
    <Chip x={1000} y={575} soft color={VIO} size={50} start={wf(scene, 1, 'different')}>Different jump → different list</Chip>
    <Chip x={1000} y={675} soft color={AMB} size={50} start={wf(scene, 1, 'average')}>The average must be exactly 30</Chip>
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: try a jump ----------
const SolTry: SceneComponent = ({ scene }) => {
  const Y = 470;
  const L3 = at(scene, 2);
  const [d12, d18, d24, d30] = sq(scene, 0, 'twelve eighteen twenty-four thirty');
  const [d36, d42] = sq(scene, 1, 'thirty-six forty-two');
  const d48 = wf(scene, 2, 'forty-eight');
  const a21 = wf(scene, 1, 'twenty-one');
  const a27 = wf(scene, 1, 'twenty-seven');
  const a30 = wf(scene, 2, 'thirty');
  return (
    <>
      <Chip x={60} y={150} start={wf(scene, 0, 'six')} color={VIO} size={56}>jump = 6</Chip>
      <Chip x={600} y={150} start={a21} end={a27} soft color={RED} size={56}>average = 21</Chip>
      <Label x={1090} y={160} center={false} start={wf(scene, 1, 'too')} end={a27} size={56} color={RED} weight={900}>too low</Label>
      <Chip x={600} y={150} start={a27} end={L3} soft color={AMB} size={56}>average = 27</Chip>
      <Label x={1090} y={160} center={false} start={wf(scene, 1, 'still')} end={L3} size={56} color={AMB} weight={900}>still low</Label>
      <Chip x={600} y={150} start={a30} color={OK} size={56}>average = 30 ✓</Chip>
      <Svg>
        <Axis y={Y} />
        <Arc a={12} b={18} y={Y - 24} s={d18} />
        <Arc a={18} b={24} y={Y - 24} s={d24} />
        <Arc a={24} b={30} y={Y - 24} s={d30} />
        <Arc a={30} b={36} y={Y - 24} s={d36} />
        <Arc a={36} b={42} y={Y - 24} s={d42} />
        <Arc a={42} b={48} y={Y - 24} s={d48} />
        <Dot v={12} s={d12} y={Y} />
        <Dot v={18} s={d18} y={Y} />
        <Dot v={24} s={d24} y={Y} />
        <Dot v={30} s={d30} y={Y} />
        <Dot v={36} s={d36} y={Y} />
        <Dot v={42} s={d42} y={Y} />
        <Dot v={48} s={d48} y={Y} />
      </Svg>
    </>
  );
};

// ---------- solution 1: balance ----------
const Balance: SceneComponent = ({ scene }) => {
  const Y = 500;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const vals = [12, 18, 24, 30, 36, 42, 48];
  const [e1] = sq(scene, 0, 'eighteen below');
  const above = sq(scene, 0, 'eighteen above', 'forty-eight');
  const f = useCurrentFrame();
  const glow = f >= L3 + 40 ? 1 : 0;
  const pairs: [number, number, number][] = [[12, 48, L2], [18, 42, L3], [24, 36, L3 + 30]];
  return (
    <>
      <Svg>
        <Axis y={Y} start={-30} />
        {/* dashed pivot line at 30 */}
        {f >= wf(scene, 0, 'thirty') && f < L2 && <line x1={PX(30)} x2={PX(30)} y1={250} y2={600} stroke={MET} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, wf(scene, 0, 'thirty'), 10) * (1 - ease(f, L2 - 8, 8))} />}
        {vals.map((v) => (
          <Dot key={v} v={v} s={-6} y={Y} above color={v === 30 && glow ? AMB : GRN} />
        ))}
        {f >= L3 + 40 && <circle cx={PX(30)} cy={Y} r={34 + 5 * Math.sin(f / 5)} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, L3 + 40, 10) * (1 - ease(f, L4 - 8, 8))} />}
        <Pivot x={PX(30)} y={Y + 30} start={L3 + 36} end={L4} />
      </Svg>
      <Win from={0} to={L4}>
        <Svg>
          {pairs.map(([a, b, s], k) => (
            <Arc key={k} a={a} b={b} y={Y - 110} s={s + 14} h={150 - 40 * k} color={k === 0 ? VIO : k === 1 ? GRN : AMB} />
          ))}
        </Svg>
      </Win>
      {/* L1: gaps */}
      <Brace a={12} b={30} y={570} start={e1} end={L2} label="18 below" color={VIO} />
      <Brace a={30} b={48} y={570} start={above[0]} end={L2} label="18 above" color={GRN} />
      {/* L2-L3: pair sums */}
      <EqSplit x={160} y={570} end={L4} parts={[[T`12 + 48 =`, wf(scene, 1, 'twelve')], [T`60`, wf(scene, 1, 'sixty')]]} lastColor={OK} />
      <EqSplit x={160} y={648} end={L4} parts={[[T`18 + 42 =`, wf(scene, 2, 'forty-two', 0, -14)], [T`60`, wf(scene, 2, 'sixty')]]} lastColor={OK} />
      <EqSplit x={160} y={726} end={L4} parts={[[T`24 + 36 =`, wf(scene, 2, 'thirty-six', 0, -14)], [T`60`, wf(scene, 2, 'each', 0, 4)]]} lastColor={OK} />
      <Label x={PX(30) + 330} y={600} start={wf(scene, 2, 'middle', 0, -20)} end={L4} size={56} color={AMB} weight={900}>30 sits in the middle</Label>
      {/* L4: rule */}
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 360, top: 150, width: 1200, height: 200, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{average} = \dfrac{\text{first} + \text{last}}{2}`} size={72} />
        </div>
      </Win>
      <Eq x={160} y={570} start={wf(scene, 4, 'twelve')} tex={T`\dfrac{12 + \text{last}}{2} = 30`} size={64} />
      <EqSplit x={160} y={745} parts={[[T`\text{last} =`, wf(scene, 4, 'end')], [T`48`, wf(scene, 4, 'forty-eight')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: which jumps ----------
const Jumps: SceneComponent = ({ scene }) => {
  const Y = 470;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const end = lineEnd(scene, 8);
  const [d12, d48] = sq(scene, 0, 'twelve forty-eight');
  // L3: jump of five
  const [t12, t17, t42, t47] = sq(scene, 2, 'twelve seventeen forty-two forty-seven');
  const onTo = wf(scene, 2, 'on');
  const inter = [22, 27, 32, 37];
  // L6-L7: divisor chips
  const jumpsList = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  const cs = sq(scene, 5, 'one two three four six nine twelve eighteen thirty-six');
  const ticks = jumpsList.map((_, i) => wf(scene, 6, 'lands') + 4 * i);
  const pairs: [string, number][] = [
    [T`1 \times 36`, wf(scene, 3, 'one', 0, 0, 0) + 20], [T`2 \times 18`, wf(scene, 3, 'two')],
    [T`3 \times 12`, wf(scene, 4, 'three')], [T`4 \times 9`, wf(scene, 4, 'four')], [T`6 \times 6`, wf(scene, 4, 'six')],
  ];
  const mini = (v: number) => 1100 + ((v - 12) / 36) * 700;
  const fadeBack = ease(f, L8, 14);
  return (
    <>
      {/* L1-L2: fresh line, 12 and 48 */}
      <Win from={0} to={L3}>
        <Svg>
          <Axis y={Y} />
          <path d={`M ${PX(12)} ${Y - 24} Q ${(PX(12) + PX(48)) / 2} ${Y - 24 - 440} ${PX(48)} ${Y - 24}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 18" opacity={ease(f, d48, 12)} />
          <Dot v={12} s={d12} y={Y} />
          <Dot v={48} s={d48} y={Y} />
        </Svg>
        <Label x={(PX(12) + PX(48)) / 2} y={130} start={d48 + 6} size={120} color={VIO} weight={900}>?</Label>
        <Brace a={12} b={48} y={575} start={wf(scene, 1, 'thirty-six')} end={L3} label="climb = 36" size={60} />
      </Win>
      {/* L3: jump of five */}
      <Win from={L3} to={L4 + 20}>
        <Chip x={60} y={150} start={wf(scene, 2, 'five')} color={VIO} size={56}>jump = 5</Chip>
        <Svg>
          <Axis y={Y} start={L3} />
          <Arc a={12} b={17} y={Y - 24} s={t17} />
          {inter.map((v, i) => (
            <Dot key={v} v={v} s={onTo + i * 7} y={Y} faint label={false} />
          ))}
          <Arc a={42} b={47} y={Y - 24} s={t47} />
          <Arc a={47} b={52} y={Y - 24} s={t47 + 12} color={RED} h={90} />
          <Dot v={12} s={t12} y={Y} />
          <Dot v={17} s={t17} y={Y} />
          <Dot v={42} s={t42} y={Y} />
          <Dot v={47} s={t47} y={Y} />
          <Dot v={52} s={t47 + 12} y={Y} color={RED} label={false} />
          <Dot v={48} s={wf(scene, 2, 'forty-eight')} y={Y} hollow above color={GRN} label={false} />
        </Svg>
        <Label x={PX(50)} y={225} start={wf(scene, 2, 'it')} size={64} color={RED} weight={900}>skips 48!</Label>
      </Win>
      {/* L4-L9: the divisor list */}
      <Win from={L4} to={INF}>
        {pairs.map(([t, s], k) => (
          <Eq key={k} x={200} y={165 + k * 92} start={s} tex={t} size={68} />
        ))}
        {/* chips of all nine jumps */}
        <div style={{ position: 'absolute', left: 160, top: 720, display: 'flex', gap: 16, opacity: 1 - ease(f, L9, 10) }}>
          {jumpsList.map((j, i) => {
            const on = f >= ticks[i] && f < L8;
            return (
              <div key={j} style={{ minWidth: 92, textAlign: 'center', boxSizing: 'border-box', background: on ? OK : C.card, color: on ? '#fff' : C.ink, border: `4px solid ${on ? OK : VIO}`, borderRadius: 18, padding: '6px 16px', fontSize: 56, fontWeight: 900, opacity: ease(f, cs[i], 8) * (1 - 0.45 * fadeBack), transform: `translateY(${(1 - ease(f, cs[i], 10)) * 14}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{j}</div>
            );
          })}
        </div>
      </Win>
      {/* L7: jump 36 in one hop */}
      <Win from={L7} to={L9}>
        <Svg>
          <line x1={mini(12) - 40} x2={mini(48) + 40} y1={420} y2={420} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${mini(12)} 396 Q ${(mini(12) + mini(48)) / 2} 140 ${mini(48)} 396`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, wf(scene, 6, 'thirty-six', 0, -8), 16)} />
          {[12, 48].map((v) => (
            <g key={v}>
              <circle cx={mini(v)} cy={420} r={22} fill={GRN} />
              <text x={mini(v)} y={486} fontSize={52} fontWeight={900} textAnchor="middle" fill={C.ink} {...HALO}>{v}</text>
            </g>
          ))}
        </Svg>
        <Label x={(mini(12) + mini(48)) / 2} y={190} start={wf(scene, 6, 'thirty-six')} size={56} color={VIO} weight={900}>jump 36</Label>
      </Win>
      {/* L9: the answer */}
      <ChoiceRow x={640} y={560} size={56} start={L9} greenAt={end} />
      <Confetti x={1560} y={330} start={end} seed={4} />
      <Badge x={1560} y={330} value="9" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the prime grid ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const fac = sq(scene, 1, 'two two three three', 'thirty-six is');
  const X0 = 700, Y0 = 470, CW = 220, RH = 90;
  const zs = sq(scene, 2, 'zero one two zero one two');
  const fill = wf(scene, 3, 'across');
  const nine = wf(scene, 4, 'nine');
  const cells: { r: number; c: number; v: number; s: number }[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push({ r, c, v: 2 ** c * 3 ** r, s: fill + (r * 3 + c) * 12 });
  const glow = ease(f, nine, 12);
  return (
    <>
      <Label x={160} y={160} center={false} start={wf(scene, 0, 'break')} end={L2} size={110} weight={900} color={C.ink}>36</Label>
      <EqSplit x={160} y={170} size={72} parts={[
        [T`36 =`, L2 + 4], [T`${vc(2)}`, fac[0]], [T`\times ${vc(2)}`, fac[1]], [T`\times ${gc(3)}`, fac[2]], [T`\times ${gc(3)}`, fac[3]],
      ]} />
      {/* headers */}
      <Label x={X0 + 1.5 * CW - 10} y={320} start={zs[0] - 10} size={52} color={VIO} weight={900}>twos used</Label>
      {[0, 1, 2].map((k) => (
        <Label key={k} x={X0 + CW * k + CW / 2 - 5} y={385} start={zs[k]} size={56} color={VIO} weight={900}>{k}</Label>
      ))}
      <Label x={160} y={395} center={false} start={zs[3] - 8} size={52} color={GRN} weight={900}>threes used</Label>
      {[0, 1, 2].map((k) => (
        <Label key={k} x={X0 - 60} y={Y0 + RH * k + 8} start={zs[3 + k]} size={56} color={GRN} weight={900}>{k}</Label>
      ))}
      {/* the grid */}
      <div style={{ position: 'absolute', left: X0 - 14, top: Y0 - 12, width: 3 * CW + 4, height: 3 * RH + 4, boxSizing: 'border-box', borderRadius: 24, border: `${6 + 4 * glow}px solid ${f >= nine ? OK : 'transparent'}`, boxShadow: `0 0 ${40 * glow}px rgba(33,196,93,0.55)` }} />
      {cells.map(({ r, c, v, s }) => (
        <div key={v} style={{ position: 'absolute', left: X0 + c * CW, top: Y0 + r * RH, width: CW - 16, height: RH - 14, boxSizing: 'border-box', borderRadius: 18, background: NEU, border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, s, 8), transform: `scale(${0.8 + 0.2 * pop(f, s)})` }}>{v}</div>
      ))}
      <EqSplit x={1420} y={480} parts={[[T`3 \times 3 =`, wf(scene, 4, 'three')], [T`9`, nine]]} lastColor={OK} />
      <Label x={1420} y={620} center={false} w={440} start={wf(scene, 5, 'when')} size={48} color={C.muted} weight={800}>Big climb, messy divisor list? Use the grid.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const mid = wf(scene, 1, 'middle');
  const jl = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  const cross = wf(scene, 3, 'thirty-six');
  const Y = 440;
  const jumpsRow = (end: number, tint: (j: number) => string, strikeAt: number) => (
    <div style={{ position: 'absolute', left: 160, top: 300, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 8, 8) }}>
      {jl.map((j, i) => {
        const c = tint(j);
        return (
          <div key={j} style={{ position: 'relative', minWidth: 92, textAlign: 'center', boxSizing: 'border-box', background: C.card, color: c, border: `4px solid ${c}`, borderRadius: 18, padding: '6px 16px', fontSize: 56, fontWeight: 900, opacity: ease(f, wf(scene, 3, 'dropped') + i * 3, 8), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            {j}
            {j === 36 && f >= strikeAt && f < L5 && <div style={{ position: 'absolute', left: -4, top: '50%', width: 'calc(100% + 8px)', height: 9, borderRadius: 5, background: RED, transform: 'rotate(-12deg)' }} />}
          </div>
        );
      })}
    </div>
  );
  return (
    <>
      <ChoiceRow x={60} y={140} size={52} redAt={{ 0: 0, 4: L3, 1: L4, 3: L6 }} />
      {/* A: 6 */}
      <Win from={0} to={L3}>
        <Svg>
          <Axis y={Y} start={wf(scene, 0, 'thirty', 0, -20)} />
          <Dot v={12} s={wf(scene, 0, 'thirty', 0, -16)} y={Y} above />
          <Dot v={30} s={wf(scene, 0, 'thirty')} y={Y} color={RED} above />
          <Pivot x={PX(30)} y={Y + 28} start={mid} />
          <circle cx={PX(48)} cy={Y} r={22} fill="none" stroke={MET} strokeWidth={6} strokeDasharray="8 8" opacity={ease(f, mid, 10)} />
        </Svg>
        <Label x={PX(30)} y={Y - 175} start={wf(scene, 0, 'last')} end={mid} size={56} color={RED} weight={900}>last?</Label>
        <Label x={PX(30)} y={Y - 175} start={mid + 10} size={56} color={OK} weight={900}>middle</Label>
        <Brace a={12} b={30} y={Y + 130} start={wf(scene, 1, 'eighteen')} label="climb = 18" size={56} />
        <Label x={100} y={672} center={false} size={56} weight={900} start={wf(scene, 1, 'six')}>18 has 6 divisors:</Label>
        <div style={{ position: 'absolute', left: 640, top: 670, display: 'flex', gap: 12 }}>
          {[1, 2, 3, 6, 9, 18].map((d, i) => (
            <div key={d} style={{ minWidth: 80, textAlign: 'center', background: C.card, border: `4px solid ${RED}`, borderRadius: 16, padding: '4px 14px', fontSize: 52, fontWeight: 900, opacity: ease(f, wf(scene, 1, 'six', 0, 10 + i * 5), 8) }}>{d}</div>
          ))}
        </div>
      </Win>
      {/* E: 36 */}
      <Win from={L3} to={L4}>
        <Label x={960} y={330} start={0} size={90} weight={900}>36 = the climb</Label>
        <Label x={960} y={470} start={wf(scene, 2, 'not')} size={64} color={RED} weight={900}>not a count of jumps</Label>
      </Win>
      {/* B: 8 */}
      <Win from={L4} to={L6}>
        {jumpsRow(L6, (j) => (f >= L5 + 20 && j === 36 ? OK : j === 36 && f >= cross ? RED : VIO), cross)}
        <Label x={960} y={420} start={cross + 14} end={L5} size={64} color={RED} weight={900}>8 left</Label>
        <Chip x={160} y={440} start={wf(scene, 4, 'twelve')} color={OK} soft size={52}>12, 48</Chip>
        <Label x={560} y={445} center={false} start={wf(scene, 4, 'two')} size={52} color={C.ink} weight={900}>2 numbers</Label>
        <Eq x={160} y={570} start={wf(scene, 4, 'average')} tex={T`\dfrac{12 + 48}{2} = 30`} size={72} />
      </Win>
      {/* D: 18 */}
      <Win from={L6}>
        <Svg>
          <Axis y={Y} start={L6 + 60} />
          <Dot v={12} s={wf(scene, 5, 'twelve')} y={Y} />
          <Dot v={30} s={wf(scene, 5, 'thirty')} y={Y} />
        </Svg>
        <Brace a={12} b={30} y={Y + 110} start={wf(scene, 5, 'thirty', 0, 6)} label="18 = the gap, not a count" size={56} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={48} y={150} />
    <TileRow tiles={[['3', 130, wf(scene, 0, 'three')], ['3 + ?', 270, wf(scene, 0, 'goes')], ['…', 100, wf(scene, 0, 'each')]]} x={60} y={420} chip={{ text: 'average = 27', start: wf(scene, 1, 'twenty-seven') }} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} />
    <TileRow tiles={[['3', 130, -10], ['3 + ?', 270, -10], ['…', 100, -10]]} x={60} y={560} scale={0.8} chip={{ text: 'average = 27', start: -10 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 500;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const [s3, s24, s27, s51] = sq(scene, 0, 'three twenty-four twenty-seven fifty-one');
  const ends = wf(scene, 0, 'ends');
  const fac = sq(scene, 1, 'two two two two three', "that's");
  const two = sq(scene, 2, 'zero four twos five choices');
  const three = sq(scene, 2, 'zero one three two choices', 'five');
  return (
    <>
      <Win from={0} to={L2}>
        <Svg>
          <Axis y={Y} start={-30} />
          <line x1={PX(27)} x2={PX(27)} y1={280} y2={620} stroke={MET} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, s27, 10)} />
          <Dot v={3} s={s3} y={Y} above />
          <Dot v={27} s={s27} y={Y} above />
          <Dot v={51} s={s51} y={Y} above color={OK} />
        </Svg>
        <Brace a={3} b={27} y={575} start={s24} label="24 below" color={VIO} />
        <Brace a={27} b={51} y={575} start={ends} label="24 above" color={GRN} />
        <Chip x={960} y={690} center start={ends + 8} color={OK} size={56}>last = 51</Chip>
      </Win>
      <Win from={L2}>
        <EqSplit x={100} y={170} parts={[[T`\text{climb} =`, wf(scene, 1, 'climb')], [T`48`, wf(scene, 1, 'forty-eight')]]} />
        <EqSplit x={100} y={265} parts={[
          [T`48 =`, wf(scene, 1, "that's")], [vc(2), fac[0]], [T`\times ${vc(2)}`, fac[1]], [T`\times ${vc(2)}`, fac[2]], [T`\times ${vc(2)}`, fac[3]], [T`\times ${gc(3)}`, fac[4]],
        ]} />
      </Win>
      <Win from={L3}>
        <EqSplit x={100} y={400} parts={[[T`\text{twos: } ${vc(0)} \text{ to } ${vc(4)}`, two[0]], [T`\rightarrow`, two[3]], [T`${vc(5)} \text{ choices}`, two[3] + 4]]} />
        <EqSplit x={100} y={500} parts={[[T`\text{threes: } ${gc(0)} \text{ or } ${gc(1)}`, three[0]], [T`\rightarrow`, three[3]], [T`${gc(2)} \text{ choices}`, three[3] + 4]]} />
      </Win>
      <Win from={L4}>
        <EqSplit x={100} y={650} size={84} parts={[[T`5 \times 2`, L4 + 4]]} />
      </Win>
      <Confetti x={1560} y={560} start={end} seed={9} />
      <Badge x={1560} y={560} value="10" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Seesaw: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const tilt = 8 * Math.sin((f - start) / 12) * (1 - ease(f, start + 10, 20));
  return (
    <svg width={520} height={260} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 12) }} viewBox="-260 -130 520 260">
      <polygon points="0,0 -50,100 50,100" fill={AMB} />
      <g transform={`rotate(${tilt})`}>
        <rect x={-230} y={-14} width={460} height={20} rx={10} fill={MET} />
        <circle cx={-190} cy={-48} r={34} fill={GRN} />
        <circle cx={190} cy={-48} r={34} fill={GRN} />
        <circle cx={0} cy={-34} r={24} fill={OK} />
      </g>
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={wf(scene, 0, 'balances', 0, -10)} to={L2}>
        <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{average} = \dfrac{\text{first} + \text{last}}{2}`} size={80} />
        </div>
      </Win>
      <Seesaw x={700} y={500} start={wf(scene, 0, 'balances')} />
      <Label x={960} y={240} start={wf(scene, 1, 'find')} end={L3 + 400} size={72} weight={900} color={GRN}>Find the last number</Label>
      <Chip x={960} y={400} center start={wf(scene, 1, 'count')} end={L3 + 400} color={VIO} soft size={64}>count the jumps that divide the climb</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun jumping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-try': SolTry,
  'sol1-balance': Balance,
  'sol1-jumps': Jumps,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the hop line from 12 with a "?" at the end. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Find', 'Every', <span key="u" style={{ color: RED }}>Jump</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <line x1={30} x2={630} y1={330} y2={330} stroke={MET} strokeWidth={10} strokeLinecap="round" />
        {[[90, 270], [270, 450], [450, 590]].map(([a, b], i) => (
          <path key={i} d={`M ${a} 300 Q ${(a + b) / 2} ${i === 2 ? 120 : 140} ${b} 300`} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        ))}
        {[90, 270, 450].map((x) => <circle key={x} cx={x} cy={330} r={28} fill={GRN} />)}
        <circle cx={590} cy={330} r={46} fill="#fff" stroke={VIO} strokeWidth={10} />
        <text x={590} y={366} fontSize={100} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>
        <text x={90} y={430} fontSize={84} fontWeight={900} textAnchor="middle" fill={C.ink}>12</text>
      </svg>
      <div style={{ position: 'absolute', left: 130, top: 450, background: AMB, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>average 30</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
