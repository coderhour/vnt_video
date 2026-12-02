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

export const SLUG = '2026-12-01-six-shuffles-sum';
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

type Words = Record<string, [string, number][]>;
const WCACHE: Record<string, [string, number][]> = {};
/** Word frames of line i, hyphenated words split ("twenty-three" -> twenty, three at the same frame). */
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WCACHE[key]) WCACHE[key] = (WORDS as unknown as Words)[key].flatMap(([w, f]) => w.split('-').map((p) => [p, f] as [string, number]));
  return WCACHE[key];
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string, color?: string) => <span style={color ? { color } : undefined}>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dim?: number; dimTo?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, dim = INF, dimTo = 0.35, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const o = f >= dim ? dimTo : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * o, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** The answer box of `3 + 3 + 1 = [ ]`: empty until `val` is said. */
const Box: React.FC<{ at: number; val: string; color?: string; size?: number }> = ({ at: t, val, color = OK, size = 64 }) => {
  const f = useCurrentFrame();
  const on = f >= t;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 100, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `5px ${on ? 'solid' : 'dashed'} ${on ? color : MET}`, background: on ? '#fff' : 'transparent', color, fontSize: size, fontWeight: 900, transform: on ? `scale(${Math.min(1.15, pop(f, t))})` : 'none' }}>
      {on ? val : ''}
    </span>
  );
};

// ---------- digit cards ----------
const TW = 110, TH = 150;
const BACKS = ['#7b61ff', '#8d77ff', '#6a4de6'];
/** A playing-card tile: dark digit on white, or a purple back with "?". */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; face?: string; back?: number; border?: string; size?: number; color?: string; dash?: boolean; mirror?: boolean; style?: React.CSSProperties }> = ({
  x, y, w = TW, h = TH, face = '', back, border = '#cfd4e2', size, color = C.ink, dash = false, mirror = false, style,
}) => {
  const sz = size ?? Math.round(h * 0.64);
  const isBack = back !== undefined;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(h * 0.15), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz, fontWeight: 900, fontStyle: 'normal',
      background: isBack ? BACKS[back % 3] : '#fff', color: isBack ? '#fff' : color, border: `${Math.max(4, Math.round(h / 25))}px ${dash ? 'dashed' : 'solid'} ${isBack ? '#fff' : border}`, boxShadow: '0 4px 12px rgba(30,40,80,0.16)', ...style }}>
      <span style={{ display: 'inline-block', transform: mirror ? 'rotateY(180deg)' : 'none' }}>{isBack ? '?' : face}</span>
    </div>
  );
};
/** A tile that turns over at each time in `seq` (first entry = starting face, "?" = face-down). */
const FlipTile: React.FC<{ x: number; y: number; w?: number; h?: number; seq: [string, number][]; start?: number; size?: number; back?: number; color?: string; border?: string }> = ({
  x, y, w = TW, h = TH, seq, start = 0, size, back = 0, color = C.ink, border,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let rot = 0;
  let shown = seq[0][0];
  for (let k = 1; k < seq.length; k++) {
    const p = ease(f, seq[k][1], 16);
    rot += p * 180;
    if (p > 0.5) shown = seq[k][0];
  }
  return (
    <Tile x={x} y={y} w={w} h={h} face={shown === '?' ? '' : shown} back={shown === '?' ? back : undefined} size={size} color={color} border={border} mirror={Math.cos((rot * Math.PI) / 180) < 0}
      style={{ transform: `rotateY(${rot}deg) scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) }} />
  );
};

// ---------- the big board (cards that shuffle + six slots + total bar) ----------
const CARD_X = [170, 310, 450];
const SLOT_X = 900, SLOT_W = 340, SLOT_H = 68, SLOT_Y = (i: number) => 190 + i * 84;
type Swap = [number, number, number, number]; // slot a, slot b, start frame, duration
const BigBoard: React.FC<{ total: string; totalAt: number; swaps?: Swap[]; cardsLabel: number; numsLabel: number; totalWord: number }> = ({ total, totalAt, swaps = [], cardsLabel, numsLabel, totalWord }) => {
  const f = useCurrentFrame();
  const pos = [0, 1, 2];
  const lift = [0, 0, 0];
  for (const [a, b, t0, d] of swaps) {
    const p = Math.min(1, Math.max(0, (f - t0) / d));
    const ca = pos.indexOf(a);
    const cb = pos.indexOf(b);
    if (p >= 1) { pos[ca] = b; pos[cb] = a; continue; }
    if (p > 0) {
      const e = p * p * (3 - 2 * p);
      pos[ca] = a + (b - a) * e;
      pos[cb] = b + (a - b) * e;
      lift[ca] = -Math.sin(Math.PI * p) * 44;
      lift[cb] = Math.sin(Math.PI * p) * 44;
    }
    break;
  }
  const px = (s: number) => CARD_X[0] + s * (CARD_X[1] - CARD_X[0]);
  return (
    <>
      {[0, 1, 2].map((c) => <Tile key={c} x={px(pos[c])} y={360 + lift[c]} back={c} size={96} />)}
      <Chip x={310 + 55 - 55} y={540} center start={cardsLabel} color={VIO} soft size={48}>3 cards</Chip>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: SLOT_X, top: SLOT_Y(i), width: SLOT_W, height: SLOT_H, boxSizing: 'border-box', borderRadius: 16, border: `5px dashed ${MET}`, background: 'rgba(255,255,255,0.7)' }} />
          {i > 0 && <div style={{ position: 'absolute', left: SLOT_X - 64, top: SLOT_Y(i) - 4, fontSize: 56, fontWeight: 900, color: MET }}>+</div>}
        </div>
      ))}
      <Chip x={1290} y={330} start={numsLabel} color={VIO} soft size={48}>6 numbers</Chip>
      <div style={{ position: 'absolute', left: SLOT_X - 20, top: 700, width: SLOT_W + 40, height: 8, borderRadius: 4, background: C.ink }} />
      <div style={{ position: 'absolute', left: SLOT_X, top: 722, width: SLOT_W, height: 92, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${AMB}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, color: C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
        {f >= totalAt ? <span style={{ transform: `scale(${Math.min(1.1, pop(f, totalAt))})` }}>{total}</span> : <span style={{ fontSize: 48, color: MET, opacity: ease(f, totalWord, 8) }}>total</span>}
      </div>
    </>
  );
};

/** The compact board at the top of the question card scenes. */
const CompactBoard: React.FC<{ total: string; y?: number }> = ({ total, y = 140 }) => (
  <>
    {[0, 1, 2].map((c) => <Tile key={c} x={100 + c * 94} y={y} w={80} h={112} back={c} size={64} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div key={i} style={{ position: 'absolute', left: 440 + i * 178, top: y + 22, width: 160, height: 68, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${MET}`, background: 'rgba(255,255,255,0.7)' }} />
    ))}
    <div style={{ position: 'absolute', left: 1530, top: y + 10, width: 280, height: 92, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${AMB}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>{total}</div>
  </>
);

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; instant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, instant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...(instant ? {} : fadeUp(f, 0, 8)) }}>
      {mk(m1, 'Three different nonzero digits')} can be arranged to make {mk(m2, 'six three-digit numbers')}. For some set of three digits, those six numbers {mk(m3, 'add up to 2886')}. How many different sets of three digits could it be?
    </div>
  );
};
const CHOICES = ['5', '6', '7', '8', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; instant?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, instant = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...(instant ? {} : fadeUp(f, start, 8)) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a set of three small digit cards ----------
const SW = 68, SH = 84, SG = 10;
const SetRow: React.FC<{ x: number; y: number; digits: number[]; start: number; end?: number; color: string; red?: boolean; glow?: number; glowAt?: number; glowEnd?: number; dim?: number }> = ({ x, y, digits, start, end = INF, color, red = false, glow, glowAt = 0, glowEnd = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 3 * SW + 2 * SG, height: SH, transform: `scale(${Math.min(1, p)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * dim }}>
      {digits.map((d, i) => (
        <Tile key={i} x={i * (SW + SG)} y={0} w={SW} h={SH} face={String(d)} size={56} color={red ? RED : C.ink} border={red ? RED : color}
          style={glow === i && f >= glowAt && f < glowEnd ? { boxShadow: `0 0 0 6px ${AMB}, 0 0 24px ${AMB}`, background: '#fff7e0' } : { borderWidth: 5 }} />
      ))}
    </div>
  );
};
/** A group label in two lines: "start with 1" then "other two add to 12". */
const GroupLabel: React.FC<{ x: number; y: number; k: string; sum: string; color: string; t0: number; t1: number; t2: number }> = ({ x, y, k, sum, color, t0, t1, t2 }) => (
  <>
    <Label x={x} y={y} center={false} size={52} weight={900} color={color} start={t0}>{`start with ${k}`}</Label>
    <EqSplit x={x} y={y + 62} size={62} parts={[[W('other two add to', color), t1], [W(sum, color), t2]]} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const inAt = scene.lines[0].from + scene.lines[0].frames - 4;
  return (
    <>
      <Win from={0} to={inAt + 8}>
        <BigBoard total="2886" totalAt={wf(scene, 0, 'eighty six')} swaps={[[0, 1, 70, 30], [1, 2, 110, 30]]} cardsLabel={wf(scene, 0, 'three')} numsLabel={wf(scene, 0, 'shuffles')} totalWord={wf(scene, 0, 'total')} />
      </Win>
      <Win from={inAt}>
        <CompactBoard total="2886" />
        <QCard w={1800} sz={50} y={285} instant />
        <ChoiceRow x={120} y={590} size={56} instant />
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'five'), wf(scene, 3, 'six'), wf(scene, 3, 'seven'), wf(scene, 3, 'eight'), wf(scene, 3, 'nine')];
  return (
    <>
      <CompactBoard total="2886" />
      <QCard w={1800} sz={50} y={285} instant m1={wf(scene, 1, 'three different nonzero')} m2={wf(scene, 1, 'six')} m3={wf(scene, 2, 'add up to')} />
      <ChoiceRow x={120} y={590} size={56} pulses={pulses} instant />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = wf(scene, 1, 'zero');
  const r = wf(scene, 1, 'repeats');
  const zIn = ease(f, z, 12);
  const zOut = 1 - ease(f, z + 70, 10);
  return (
    <>
      <QCard w={1800} sz={48} y={150} instant />
      <ChoiceRow x={100} y={410} size={48} instant />
      <Chip x={100} y={530} start={wf(scene, 0, 'counting every')} color={GRN} soft size={48}>Count EVERY set of 3 digits whose 6 numbers total 2886</Chip>
      <Chip x={100} y={660} start={wf(scene, 1, 'no')} color={VIO} soft size={48}>no 0 card</Chip>
      {f >= z && f < z + 80 && (
        <>
          <Tile x={440} y={638 - (1 - zIn) * 60} w={70} h={92} face="0" size={58} style={{ opacity: zIn * zOut }} />
          <Label x={448} y={644} center={false} size={80} weight={900} color={RED} start={z + 14} end={z + 80}>✕</Label>
        </>
      )}
      <Chip x={900} y={660} start={wf(scene, 1, 'no', 0, 0, 1)} color={VIO} soft size={48}>no repeats</Chip>
      <Tile x={1260} y={652} w={70} h={92} back={0} size={58} style={{ opacity: ease(f, r, 10) }} />
      <Label x={1342} y={662} center={false} size={56} weight={900} color={C.ink} start={r + 4}>=</Label>
      <Tile x={1404} y={652} w={70} h={92} back={0} size={58} style={{ opacity: ease(f, r, 10) }} />
      <Strike x={1244} y={694} w={250} start={r + 16} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} instant />
    <ChoiceRow x={60} y={650} size={48} instant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: test small sets ----------
const NUMS1 = ['123', '132', '213', '231', '312', '321'];
const NUMS1_P = ['one hundred twenty three', 'one hundred thirty two', 'two hundred thirteen', 'two hundred thirty one', 'three hundred twelve', 'three hundred twenty one'];
const NUMS2 = ['124', '142', '214', '241', '412', '421'];
const StackRows: React.FC<{ nums: string[]; starts: number[]; end?: number; pale?: boolean }> = ({ nums, starts, end = INF, pale = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => (
        f >= starts[i] && f < end ? (
          <div key={i} style={{ position: 'absolute', left: 1080, top: 170 + i * 78, width: 420, textAlign: 'right', fontSize: 64, fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: pale ? '#a9afc0' : C.ink, opacity: ease(f, starts[i], 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 14}px)` }}>
            {i === 5 && <span style={{ position: 'absolute', left: 20, color: MET }}>+</span>}
            {n}
          </div>
        ) : null
      ))}
    </>
  );
};
const StackTotal: React.FC<{ val: string; start: number; end?: number }> = ({ val, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1080, top: 668, width: 420, textAlign: 'right', fontSize: 84, fontWeight: 900, fontVariantNumeric: 'tabular-nums', color: OK, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '100% 50%' }}>{val}</div>
  );
};
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const s1 = NUMS1_P.map((p) => wf(scene, 1, p));
  return (
    <>
      <FlipTile x={100} y={170} seq={[['?', 0], ['1', wf(scene, 0, 'one')]]} back={0} />
      <FlipTile x={250} y={170} seq={[['?', 0], ['2', wf(scene, 0, 'two')]]} back={1} />
      <FlipTile x={400} y={170} seq={[['?', 0], ['3', wf(scene, 0, 'three')], ['4', wf(scene, 4, 'four')]]} back={2} />
      <StackRows nums={NUMS1} starts={s1} end={L5 + 6} />
      <div style={{ position: 'absolute', left: 1070, top: 648, width: 440, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, s1[0], 10) }} />
      <StackTotal val="1332" start={wf(scene, 2, 'thousand')} end={L5 + 6} />
      {/* L4 */}
      <EqSplit x={100} y={370} parts={[[T`1 + 2 + 3 =`, wf(scene, 3, 'digit sum')], [T`6`, wf(scene, 3, 'six')]]} end={L5} lastColor={GRN} />
      <EqSplit x={100} y={470} parts={[[T`1332 =`, wf(scene, 3, 'thousand')], [T`6 \times`, wf(scene, 3, 'six', 0, 0, 1)], [T`222`, wf(scene, 3, 'two hundred')]]} end={L5} />
      {/* L5 */}
      <StackRows nums={NUMS2} starts={NUMS2.map(() => wf(scene, 4, 'six numbers'))} pale />
      <StackTotal val="1554" start={wf(scene, 4, 'thousand')} />
      <EqSplit x={100} y={370} parts={[[T`1 + 2 + 4 =`, wf(scene, 4, 'digit sum')], [T`7`, wf(scene, 4, 'seven')]]} lastColor={GRN} />
      {/* L6 */}
      <EqSplit x={100} y={470} parts={[[T`1554 =`, wf(scene, 5, "that's")], [T`7 \times`, wf(scene, 5, 'seven')], [T`222`, wf(scene, 5, 'two hundred')]]} />
      <Chip x={100} y={600} start={wf(scene, 5, 'the total')} color={VIO} soft size={52}><Tex tex={T`\text{total} = 222 \times (\text{digit sum})`} size={52} color={VIO} /></Chip>
    </>
  );
};

// ---------- solution 1: divide ----------
const Thirteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = wf(scene, 1, 'three');
  return (
    <>
      <EqSplit x={960} y={200} center size={96} parts={[[T`2886`, wf(scene, 0, 'thousand')], [T`\div 222 =`, wf(scene, 0, 'by')], [T`13`, wf(scene, 0, 'thirteen')]]} lastColor={GRN} />
      {[0, 1, 2].map((i) => (
        <Tile key={i} x={330 + i * 230} y={430} dash border={VIO} style={{ opacity: ease(f, t3, 10), transform: `scale(${Math.min(1, pop(f, t3 + i * 4))})` }} />
      ))}
      <Label x={500} y={462} size={72} weight={900} color={MET} start={t3}>+</Label>
      <Label x={730} y={462} size={72} weight={900} color={MET} start={t3}>+</Label>
      <EqSplit x={960} y={440} size={92} parts={[[T`= 13`, wf(scene, 1, 'thirteen')]]} lastColor={GRN} />
      <EqSplit x={960} y={650} center size={62} parts={[[W('different digits, from'), wf(scene, 1, 'different')], [W('1'), wf(scene, 1, 'one')], [W('to'), wf(scene, 1, 'to')], [W('9'), wf(scene, 1, 'nine')]]} />
    </>
  );
};

// ---------- solution 1: the list ----------
const CX = [100, 640, 1180];
const RYS = (k: number) => 310 + k * 90;
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const sevenAt = wf(scene, 6, 'seven');
  const end = lineEnd(scene, 6);
  const c1 = [0, 1, 2, 3].map((k) => wf(scene, 1, 'one', 0, 0, k));
  const c2 = [wf(scene, 2, 'two three eight'), wf(scene, 2, 'two four seven'), wf(scene, 2, 'two five six')];
  const br = (x: number, y0: number, y1: number, col: string, n: string, t: number) => (
    <div key={n + x} style={{ opacity: ease(f, t, 10) }}>
      <div style={{ position: 'absolute', left: x, top: y0, width: 10, height: y1 - y0, borderRadius: 5, background: col }} />
      <div style={{ position: 'absolute', left: x + 30, top: (y0 + y1) / 2 - 36, width: 72, height: 72, borderRadius: '50%', background: col, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t)})` }}>{n}</div>
    </div>
  );
  return (
    <>
      <Label x={960} y={112} size={56} weight={900} color={C.ink} start={0}>digits add to 13</Label>
      {/* group 1 */}
      <GroupLabel x={CX[0]} y={168} k="1" sum="12" color={VIO} t0={wf(scene, 0, 'start')} t1={wf(scene, 0, 'other')} t2={wf(scene, 0, 'twelve')} />
      <SetRow x={CX[0]} y={RYS(0)} digits={[1, 3, 9]} start={c1[0]} color={VIO} />
      <SetRow x={CX[0]} y={RYS(1)} digits={[1, 4, 8]} start={c1[1]} color={VIO} />
      <SetRow x={CX[0]} y={RYS(2)} digits={[1, 5, 7]} start={c1[2]} color={VIO} />
      <SetRow x={CX[0]} y={RYS(3)} digits={[1, 6, 6]} start={c1[3]} color={RED} red />
      <Strike x={CX[0] - 8} y={RYS(3) + 38} w={236} start={wf(scene, 1, 'repeats')} />
      <Label x={CX[0] + 250} y={RYS(3) + 14} center={false} size={48} color={RED} start={wf(scene, 1, 'repeats')}>repeat</Label>
      {/* group 2 */}
      <GroupLabel x={CX[1]} y={168} k="2" sum="11" color={GRN} t0={wf(scene, 2, 'start')} t1={wf(scene, 2, 'other')} t2={wf(scene, 2, 'eleven')} />
      <SetRow x={CX[1]} y={RYS(0)} digits={[2, 3, 8]} start={c2[0]} color={GRN} />
      <SetRow x={CX[1]} y={RYS(1)} digits={[2, 4, 7]} start={c2[1]} color={GRN} />
      <SetRow x={CX[1]} y={RYS(2)} digits={[2, 5, 6]} start={c2[2]} color={GRN} />
      {/* group 3 */}
      <GroupLabel x={CX[2]} y={168} k="3" sum="10" color={AMB} t0={wf(scene, 3, 'start')} t1={wf(scene, 3, 'other')} t2={wf(scene, 3, 'ten')} />
      <SetRow x={CX[2]} y={RYS(0)} digits={[3, 4, 6]} start={wf(scene, 3, 'three four six')} color={AMB} />
      {/* L5: start with four */}
      <EqSplit x={CX[2]} y={RYS(1) + 40} size={60} parts={[[T`4 + 5 + 6 =`, wf(scene, 4, 'four five six')], [rc('15'), wf(scene, 4, 'fifteen')]]} />
      <Label x={CX[2]} y={RYS(1) + 126} center={false} size={48} color={RED} start={wf(scene, 4, 'too big')}>15 &gt; 13, too big</Label>
      {/* L6: counting */}
      {br(CX[0] + 240, RYS(0), RYS(2) + SH, VIO, '3', wf(scene, 5, 'three'))}
      {br(CX[1] + 240, RYS(0), RYS(2) + SH, GRN, '3', wf(scene, 5, 'three', 0, 0, 1))}
      {br(CX[2] + 240, RYS(0), RYS(0) + SH, AMB, '1', wf(scene, 5, 'one'))}
      <EqSplit x={CX[2]} y={RYS(3) + 40} size={76} parts={[[T`3 + 3 + 1 =`, wf(scene, 5, 'three')], [<Box key="b" at={sevenAt} val="7" />, wf(scene, 5, 'one')]]} />
      <ChoiceRow x={300} y={760} size={56} start={L7} greenAt={end} />
      <Confetti x={1000} y={780} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: why 222 works ----------
const ROWS = ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'];
const COLX = [1000, 1340, 1680];
const TY = (i: number) => 240 + i * 70;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const L7 = at(scene, 6);
  const ex = wf(scene, 2, 'exactly');
  const hdrAt = [wf(scene, 0, 'column'), wf(scene, 0, 'by'), wf(scene, 0, 'column', 0, 0, 1)];
  const tableEnd = L5;
  const abc = (s: string) => s.split('').map((ch, j) => (
    <span key={j} style={{ position: 'absolute', left: COLX[j] - 40, width: 80, textAlign: 'center' }}>{ch}</span>
  ));
  return (
    <>
      {['a', 'b', 'c'].map((ch, i) => (
        <Tile key={ch} x={100 + i * 100} y={170} w={84} h={114} face={ch} size={64} color={VIO} border={VIO} style={{ fontStyle: 'italic', background: 'rgba(123,97,255,0.14)' }} />
      ))}
      <Chip x={100} y={330} start={wf(scene, 0, 'two hundred')} end={L5} color={VIO} soft size={64}>222 ?</Chip>
      {/* headers */}
      {['hundreds', 'tens', 'ones'].map((h, j) => (
        <Label key={h} x={COLX[j]} y={168} size={48} weight={900} color={MET} start={hdrAt[j]} end={tableEnd}>{h}</Label>
      ))}
      {/* column glows */}
      {[wf(scene, 1, 'hundreds'), wf(scene, 2, 'tens'), wf(scene, 2, 'ones')].map((t, j) => (
        f >= t && f < tableEnd ? <div key={j} style={{ position: 'absolute', left: COLX[j] - 140, top: 160, width: 280, height: 510, borderRadius: 28, background: 'rgba(245,159,10,0.13)', border: `4px solid ${AMB}`, opacity: ease(f, t, 10) * (1 - ease(f, tableEnd - 7, 7)) * (j === 0 && f >= wf(scene, 2, 'tens') && f < wf(scene, 3, 'every') ? 0.5 : 1) }} /> : null
      ))}
      {/* the six rows */}
      {f >= wf(scene, 1, 'put') && f < tableEnd && ROWS.map((r, i) => {
        const t = wf(scene, 1, 'put') + i * 3;
        const hot = i < 2 && f >= wf(scene, 1, 'hundreds');
        return (
          <div key={r} style={{ position: 'absolute', left: 0, top: TY(i), width: 1920, height: 60, opacity: ease(f, t, 8) * (1 - ease(f, tableEnd - 7, 7)), fontSize: 60, fontWeight: 900, fontStyle: 'italic', color: VIO, lineHeight: '60px' }}>
            {hot && <div style={{ position: 'absolute', left: COLX[0] - 44, top: 0, width: 88, height: 60, borderRadius: 14, border: `5px solid ${AMB}` }} />}
            {abc(r)}
          </div>
        );
      })}
      <Chip x={560} y={282} start={wf(scene, 1, 'two orders')} end={wf(scene, 2, 'exactly')} color={AMB} soft size={48}>2 orders</Chip>
      {/* L3 tallies */}
      {['a', 'b', 'c'].map((ch, i) => (
        <EqSplit key={ch} x={640} y={TY(i * 2) + 34} size={64} end={tableEnd} parts={[[`${vc(ch)}\\times 2`, ex + i * 14]]} />
      ))}
      {/* L4 sums */}
      {COLX.map((cx, j) => (
        <EqSplit key={j} x={cx} y={700} center size={56} end={tableEnd} parts={[[T`2(${vc('a')}{+}${vc('b')}{+}${vc('c')})`, wf(scene, 3, 'twice') + j * 10]]} />
      ))}
      {/* L5 */}
      <EqSplit x={960} y={230} center size={72} parts={[[T`\text{total} =`, wf(scene, 4, 'together')], [T`2(${vc('a')} + ${vc('b')} + ${vc('c')})`, wf(scene, 4, 'twice')], [T`\times`, wf(scene, 4, 'times')], [T`111`, wf(scene, 4, 'one hundred eleven')]]} />
      {/* L6 */}
      <EqSplit x={960} y={350} center size={72} parts={[[T`2 \times`, wf(scene, 5, 'two')], [T`111`, wf(scene, 5, 'one hundred eleven')], [T`= 222`, wf(scene, 5, 'two hundred')]]} />
      <EqSplit x={960} y={460} center size={72} parts={[[T`\text{total} = 222(${vc('a')} + ${vc('b')} + ${vc('c')})`, wf(scene, 5, 'pattern')]]} color={OK} lastColor={OK} />
      {/* L7 */}
      <Chip x={960} y={600} center start={L7 + 4} color={VIO} size={52}>When to use it</Chip>
      <Label x={960} y={690} size={56} weight={900} color={VIO} start={wf(scene, 6, 'whenever')}>a sum of EVERY order of some digits</Label>
      <Label x={960} y={766} size={56} weight={900} color={C.ink} start={wf(scene, 6, 'every')}>→ think column by column</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const hdr = (x: number, letter: string, val: string, s: number, dim: number) => (
    <Chip x={x} y={185} start={s} dim={dim} color={RED} size={52}>{letter}<span style={{ opacity: 0.8 }}>·</span>{val}</Chip>
  );
  const c1 = (k: number) => wf(scene, 0, 'sets that start with two') + k * 4;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr(150, 'B', '6', wf(scene, 0, 'six'), L3)}
      {hdr(420, 'A', '5', wf(scene, 2, 'five'), L4)}
      {hdr(690, 'D', '8', wf(scene, 3, 'eight'), L6)}
      {hdr(960, 'E', '9', wf(scene, 5, 'nine'), INF)}
      {/* the mini list (B, A, D) */}
      <SetRow x={150} y={320} digits={[1, 3, 9]} start={c1(0)} end={L6} color={VIO} glow={2} glowAt={wf(scene, 2, 'the set')} glowEnd={L4} />
      <SetRow x={150} y={410} digits={[1, 4, 8]} start={c1(1)} end={L6} color={VIO} />
      <SetRow x={150} y={500} digits={[1, 5, 7]} start={c1(2)} end={L6} color={VIO} />
      <SetRow x={480} y={320} digits={[2, 3, 8]} start={c1(3)} end={L6} color={GRN} />
      <SetRow x={480} y={410} digits={[2, 4, 7]} start={c1(4)} end={L6} color={GRN} />
      <SetRow x={480} y={500} digits={[2, 5, 6]} start={c1(5)} end={L6} color={GRN} />
      <Strike x={142} y={358} w={236} start={wf(scene, 2, 'one three nine')} end={L4} />
      {/* L1: tag */}
      <Chip x={1100} y={320} start={wf(scene, 0, 'stopped')} end={wf(scene, 2, 'missed')} color={RED} size={56}>6 sets</Chip>
      {/* L2: 3 4 6 */}
      <SetRow x={810} y={320} digits={[3, 4, 6]} start={wf(scene, 1, 'three four six')} end={L3} color={OK} />
      <Label x={810} y={420} center={false} size={48} color={OK} start={wf(scene, 1, 'still works')} end={L3}>still works</Label>
      <SetRow x={810} y={320} digits={[3, 4, 6]} start={L4} end={L6} color={AMB} />
      {/* L3: tag */}
      <Chip x={1100} y={320} start={wf(scene, 2, 'missed')} end={L4} color={RED} size={56}>5 sets</Chip>
      {/* L4: 1 6 6 comes back */}
      <SetRow x={150} y={590} digits={[1, 6, 6]} start={wf(scene, 3, 'one six six')} end={L6} color={RED} red />
      <Chip x={1100} y={320} start={wf(scene, 3, 'six', 0, 0, 1)} end={L6} color={RED} size={56}>8 sets</Chip>
      {/* L5: three numbers only */}
      <Label x={1100} y={418} center={false} size={48} color={RED} start={wf(scene, 4, 'only')} end={L6}>only 3 numbers, not 6</Label>
      <EqSplit x={1100} y={490} size={60} end={L6} parts={[[T`166`, wf(scene, 4, 'one hundred sixty six')]]} />
      <EqSplit x={1300} y={490} size={60} end={L6} parts={[[T`616`, wf(scene, 4, 'six hundred sixteen')]]} />
      <EqSplit x={1500} y={490} size={60} end={L6} parts={[[T`661`, wf(scene, 4, 'six hundred sixty one')]]} />
      <EqSplit x={1100} y={600} size={68} end={L6} parts={[[T`1443`, wf(scene, 4, 'thousand')]]} />
      <Label x={1400} y={608} center={false} size={56} weight={900} color={RED} start={wf(scene, 4, 'forty three')} end={L6}>≠ 2886</Label>
      {/* L6: E */}
      <Chip x={150} y={330} start={wf(scene, 5, 'two more')} color={AMB} soft size={56}>+2 sets?</Chip>
      <EqSplit x={150} y={450} size={72} parts={[[T`4 + 5 + 6 =`, wf(scene, 5, 'four')], [rc('15'), wf(scene, 5, 'fifteen')]]} />
      <Label x={150} y={570} center={false} size={56} weight={900} color={RED} start={wf(scene, 5, 'there are')}>15 &gt; 13 → none</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={52}>Your turn!</Chip>
    <BigBoard total="2442" totalAt={wf(scene, 1, 'two thousand')} cardsLabel={wf(scene, 0, 'three')} numsLabel={wf(scene, 0, 'six')} totalWord={wf(scene, 1, 'this')} />
    <Chip x={310} y={680} center start={wf(scene, 1, 'how many')} color={GRN} size={56}>How many sets?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={52}>Your turn!</Chip>
    <CompactBoard total="2442" y={210} />
    <div style={{ position: 'absolute', left: 60, top: 360, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Three different nonzero digits make six three-digit numbers. They add up to 2442. How many sets of digits could it be?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const five = wf(scene, 5, 'five');
  const g1 = [wf(scene, 1, 'one two eight'), wf(scene, 1, 'one three seven'), wf(scene, 1, 'one four six')];
  const g2 = [wf(scene, 2, 'two three six'), wf(scene, 2, 'two four five')];
  return (
    <>
      <EqSplit x={960} y={150} center size={84} parts={[[T`2442`, wf(scene, 0, 'forty two')], [T`\div 222 =`, wf(scene, 0, 'by')], [T`11`, wf(scene, 0, 'eleven')]]} lastColor={GRN} />
      {/* L2 */}
      <Label x={150} y={290} center={false} size={52} weight={900} color={VIO} start={wf(scene, 1, 'start')}>start with 1</Label>
      <SetRow x={150} y={370} digits={[1, 2, 8]} start={g1[0]} color={VIO} />
      <SetRow x={150} y={460} digits={[1, 3, 7]} start={g1[1]} color={VIO} />
      <SetRow x={150} y={550} digits={[1, 4, 6]} start={g1[2]} color={VIO} />
      {/* L3 */}
      <Label x={600} y={290} center={false} size={52} weight={900} color={GRN} start={wf(scene, 2, 'start')}>start with 2</Label>
      <SetRow x={600} y={370} digits={[2, 3, 6]} start={g2[0]} color={GRN} />
      <SetRow x={600} y={460} digits={[2, 4, 5]} start={g2[1]} color={GRN} />
      {/* L4 */}
      <EqSplit x={1050} y={380} size={60} parts={[[T`3 + 4 + 5 =`, wf(scene, 3, 'three four five')], [rc('12'), wf(scene, 3, 'twelve')]]} />
      <Label x={1050} y={466} center={false} size={52} weight={900} color={RED} start={wf(scene, 3, 'too big')}>too big</Label>
      {/* L5, L6 */}
      <EqSplit x={150} y={680} size={76} parts={[[T`3 + 2 =`, wf(scene, 4, 'three')], [<Box key="b" at={five} val="5" />, wf(scene, 4, 'two')]]} />
      <Confetti x={1660} y={600} start={end} seed={9} />
      <Badge x={1660} y={600} value="5" start={end} />
      <Chip x={1660} y={760} center start={end} color={OK} size={56}>5 sets</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={200} y={200} w={1520} h={440} start={wf(scene, 0, 'big')} end={L2} color={VIO} />
      <EqSplit x={960} y={260} center size={82} end={L2} parts={[[W('All'), wf(scene, 0, 'all')], [W('6'), wf(scene, 0, 'six')], [W('orders of'), wf(scene, 0, 'orders')], [W('3'), wf(scene, 0, 'three')], [W('different digits'), wf(scene, 0, 'different')]]} />
      <EqSplit x={960} y={400} center size={82} end={L2} parts={[[W('add up to'), wf(scene, 0, 'add')], [T`222`, wf(scene, 0, 'two hundred')], [T`\times`, wf(scene, 0, 'times')], [W('their sum', GRN), wf(scene, 0, 'their')]]} />
      <Card x={200} y={200} w={1520} h={440} start={L2} end={L3 + 400} color={GRN} />
      <Label x={960} y={270} start={wf(scene, 1, 'divide')} end={L3 + 400} size={72} weight={900} color={GRN}>Divide → digit sum.</Label>
      <Label x={960} y={400} start={wf(scene, 1, 'then')} end={L3 + 400} size={64} weight={900}>Then list the sets,</Label>
      <Label x={960} y={490} start={wf(scene, 1, 'smallest')} end={L3 + 400} size={64} weight={900} color={VIO}>smallest digit first.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Test,
  'sol1-thirteen': Thirteen,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): three face-down cards, six slots and the 2886 total.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="u" style={{ color: RED }}>3 Cards?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 580 }}>
      {[0, 1, 2].map((c) => <Tile key={c} x={50 + c * 200} y={10} w={170} h={230} back={c} size={140} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 50 + (i % 3) * 200, top: 275 + Math.floor(i / 3) * 62, width: 170, height: 48, boxSizing: 'border-box', borderRadius: 12, border: `5px dashed ${MET}`, background: '#fff' }} />
      ))}
      <div style={{ position: 'absolute', left: 50, top: 420, width: 570, height: 8, borderRadius: 4, background: C.ink }} />
      <div style={{ position: 'absolute', left: 150, top: 450, width: 370, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${AMB}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>2886</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void gc;
