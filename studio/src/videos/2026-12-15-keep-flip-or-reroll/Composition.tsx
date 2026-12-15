import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-keep-flip-or-reroll';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -100; // already on screen
const GRN = C.primary; // Bob
const OK = C.green;
const VIO = C.violet; // Alice
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const LINE = '#cfd4e2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken `word` in line i (words.json), plus an offset. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- generic building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a value shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < (start ?? parts[0][1]) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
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
  const p = Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- icons and move chips ----------
const Ico: React.FC<{ kind: 'keep' | 'turn' | 'roll'; size?: number }> = ({ kind, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    {kind === 'keep' && <path d="M8 26 L19 37 L40 11" />}
    {kind === 'turn' && (
      <>
        <path d="M6 17 H40 M32 8 L41 17 L32 26" />
        <path d="M42 33 H8 M16 24 L7 33 L16 42" />
      </>
    )}
    {kind === 'roll' && (
      <>
        <path d="M39 24 A15 15 0 1 1 30 10.5" />
        <path d="M31 3 L31 12 L40 12" />
      </>
    )}
  </svg>
);
const MOVE = { keep: { label: 'Keep', color: OK }, turn: { label: 'Turn over', color: BLU }, roll: { label: 'Roll again', color: AMB } } as const;
const MoveChip: React.FC<{ kind: 'keep' | 'turn' | 'roll'; x: number; y: number; start: number; end?: number; center?: boolean; soft?: boolean; strike?: number; text?: string }> = ({
  kind, x, y, start, end = INF, center = false, soft = true, strike, text,
}) => {
  const f = useCurrentFrame();
  const m = MOVE[kind];
  const sp = strike !== undefined ? ease(f, strike, 12) : 0;
  return (
    <Chip x={x} y={y} start={start} end={end} color={sp > 0 ? RED : m.color} soft={soft} center={center}>
      <Ico kind={kind} />
      <span style={{ position: 'relative' }}>
        {text ?? m.label}
        {sp > 0 && <span style={{ position: 'absolute', left: -8, top: '52%', width: `calc(${sp * 100}% + 16px)`, height: 8, borderRadius: 4, background: RED }} />}
      </span>
    </Chip>
  );
};

// ---------- dice ----------
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const DieBody: React.FC<{ face: number | '?'; size: number; stroke: string; fill?: string; pip?: string }> = ({ face, size, stroke, fill = '#fff', pip = C.ink }) => (
  <div style={{ position: 'relative', width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: fill, border: `${Math.max(5, size * 0.045)}px solid ${stroke}`, boxShadow: '0 5px 16px rgba(30,40,80,0.14)' }}>
    {face === '?' ? (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, color: stroke }}>?</div>
    ) : (
      PIPS[face].map((k) => (
        <div key={k} style={{ position: 'absolute', width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: pip, left: size * (0.22 + (k % 3) * 0.28) - size * 0.085 - size * 0.02, top: size * (0.22 + Math.floor(k / 3) * 0.28) - size * 0.085 - size * 0.02 }} />
      ))
    )}
  </div>
);

type DMark = [number, 'win' | 'amber' | 'red'];
/** A die with pips. Optional flip to the opposite face, and colour marks over time. Digit label under it. */
const Die: React.FC<{ x: number; y: number; size?: number; face: number | '?'; color: string; start?: number; end?: number; flipAt?: number; flipTo?: number; marks?: DMark[]; label?: string | boolean; labelColor?: string; ghost?: boolean }> = ({
  x, y, size = 130, face, color, start = 0, end = INF, flipAt, flipTo, marks = [], label = true, labelColor = C.ink, ghost = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = flipAt !== undefined ? ease(f, flipAt, 14) : 0;
  const back = p > 0.5 && flipTo !== undefined;
  const shown = back ? (flipTo as number) : face;
  let st: string | null = null;
  for (const [t, k] of marks) if (f >= t) st = k;
  const stroke = st === 'win' ? OK : st === 'amber' ? AMB : st === 'red' ? RED : color;
  const fill = st === 'win' ? OK : '#fff';
  const pip = st === 'win' ? '#fff' : st === 'red' ? RED : C.ink;
  const s = Math.min(1, pop(f, start));
  const flipLift = Math.sin(Math.PI * p) * 14;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, opacity: (ghost ? 0.4 : 1) * ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${s})`, transformOrigin: '50% 50%' }}>
      <div style={{ transform: `perspective(700px) translateY(${-flipLift}px) rotateY(${p * 180}deg)` }}>
        <div style={{ transform: back ? 'rotateY(180deg)' : 'none' }}>
          <DieBody face={shown} size={size} stroke={stroke} fill={fill} pip={pip} />
        </div>
      </div>
      {label !== false && (
        <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.15, marginTop: 4, color: st === 'win' ? OK : st === 'red' ? RED : labelColor, whiteSpace: 'nowrap' }}>
          {typeof label === 'string' ? label : shown === '?' ? '' : shown}
        </div>
      )}
    </div>
  );
};

// ---------- question card and choice row ----------
type MK = { on: number; color: string };
const Mk: React.FC<{ m?: MK; children: React.ReactNode }> = ({ m, children }) => {
  const f = useCurrentFrame();
  if (!m) return <span>{children}</span>;
  const p = ease(f, m.on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${m.color}, ${m.color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; keep?: MK; turn?: MK; roll?: MK; bob?: MK; bigger?: MK; ask?: MK; opacity?: number }> = ({
  x = 60, y = 140, w = 1800, sz = 48, keep, turn, roll, bob, bigger, ask, opacity = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.26, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * opacity }}>
      Alice rolls a fair six-sided die. She then does one of three things: <Mk m={keep}>keeps her number</Mk>, <Mk m={turn}>turns the die over so the opposite face (7 minus her number) is on top and keeps that</Mk>, or <Mk m={roll}>rolls once more and keeps the new number</Mk>.{' '}
      <Mk m={bob}>Then Bob, who sees Alice&apos;s final number, rolls his own die and has the same three choices.</Mk> Bob wins if his final number is <Mk m={bigger}>bigger</Mk> than Alice&apos;s; otherwise Alice wins. Both play to win as often as they can.{' '}
      <Mk m={ask}>What is the probability that Alice wins?</Mk>
    </div>
  );
};
const CHOICES = [T`\dfrac{31}{81}`, T`\dfrac{37}{81}`, T`\dfrac{16}{27}`, T`\dfrac{49}{81}`, T`\dfrac{50}{81}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; end?: number; redAt?: (number | undefined)[]; greenAt?: number; opacity?: number; gap?: number }> = ({
  x, y, start = 0, end = INF, redAt = [], greenAt = INF, opacity = 1, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', ...fadeUp(f, start, 8), opacity: opacity * ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CHOICES.map((c, i) => {
        const red = redAt[i] !== undefined && f >= (redAt[i] as number);
        const green = i === 4 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : red ? '#fff' : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `5px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 20, padding: '6px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${gp})` }}>
            <span>{LET[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : red ? RED : C.ink} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Bob's table (one strip, reused as the compact top strip) ----------
const LBL_X = 80;
const X0 = 460;
const CW = 140;
const cx = (c: number) => X0 + c * CW + CW / 2;
type Cell = { tex: string; at: number };
const BobTable: React.FC<{ y?: number; vals: (Cell | undefined)[]; start?: number; end?: number; head?: string; rowLabel?: string }> = ({ y = 120, vals, start = 0, end = INF, head = 'Alice ends on', rowLabel = 'Alice\u2019s chance' }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: LBL_X, top: y, fontSize: 48, fontWeight: 800, color: VIO, whiteSpace: 'nowrap', lineHeight: '56px' }}>{head}</div>
      <div style={{ position: 'absolute', left: LBL_X, top: y + 58, fontSize: 48, fontWeight: 800, color: GRN, whiteSpace: 'nowrap', lineHeight: '140px' }}>{rowLabel}</div>
      {[0, 1, 2, 3, 4, 5].map((c) => {
        const v = vals[c];
        const on = v && f >= v.at;
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: X0 + c * CW, top: y, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '56px', color: VIO }}>{c + 1}</div>
            <div style={{ position: 'absolute', left: X0 + c * CW + 6, top: y + 58, width: CW - 12, height: 140, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {on && v && (
                <div style={{ transform: `scale(${Math.min(1.1, pop(f, v.at))})`, opacity: ease(f, v.at, 6) }}>
                  <Tex tex={v.tex} size={56} color={C.ink} />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
const cell = (tex: string, at: number): Cell => ({ tex, at });
const ZERO3 = (): (Cell | undefined)[] => [cell('0', NOW), cell('0', NOW), cell('0', NOW)];

// ---------- Bob's six faces ----------
const FX = (i: number) => 520 + i * 164;
const FY = 380;
type Face = { flipAt?: number; flipTo?: number; marks?: DMark[]; start: number; end?: number };
const Faces: React.FC<{ faces: Face[]; end?: number }> = ({ faces, end = INF }) => (
  <>
    {faces.map((fc, i) => (
      <Die key={i} x={FX(i)} y={FY} size={130} face={i + 1} color={GRN} start={fc.start} end={Math.min(end, fc.end ?? INF)} flipAt={fc.flipAt} flipTo={fc.flipTo} marks={fc.marks} label />
    ))}
  </>
);
const faceMid = (a: number, b: number) => (FX(a) + FX(b) + 130) / 2;
const CHIP_Y = 576;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = wd(scene, 0, 'keep');
  const tt = wd(scene, 0, 'turn');
  const rr = wd(scene, 0, 'roll');
  const pill = wd(scene, 0, 'outsmart', 0, -8);
  return (
    <>
      <Die x={470} y={230} size={230} face={3} color={VIO} start={0} label="Alice" labelColor={VIO} />
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', fontSize: 96, fontWeight: 900, color: C.muted, opacity: ease(f, 6, 10) }}>vs</div>
      <Die x={1220} y={230} size={230} face="?" color={GRN} start={6} label="Bob" labelColor={GRN} />
      <MoveChip kind="keep" x={560} y={560} center start={k} />
      <MoveChip kind="turn" x={960} y={560} center start={tt} />
      <MoveChip kind="roll" x={1370} y={560} center start={rr} />
      <Chip x={960} y={710} center start={pill} color={VIO} size={64}>Can you outsmart Bob?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const dim = ease(f, wd(scene, 2, 'turning', 0, -2), 10) * (1 - ease(f, at(scene, 3) - 6, 10));
  const demo = wd(scene, 2, 'turning');
  const flipAt = wd(scene, 2, 'opposite', 0, 4);
  const chipAt = wd(scene, 2, 'seven');
  return (
    <>
      {/* L1: the dice shrink away, the card and choices are already up */}
      <Die x={470 - 330 * k} y={230 - 100 * k} size={230 - 100 * k} face={3} color={VIO} end={22} label={false} />
      <Die x={1220 + 100 * k} y={230 - 100 * k} size={230 - 100 * k} face="?" color={GRN} end={22} label={false} />
      <QCard
        opacity={1 - 0.82 * dim}
        keep={{ on: wd(scene, 1, 'keeps'), color: 'rgba(33,196,93,0.28)' }}
        turn={{ on: wd(scene, 1, 'turns'), color: 'rgba(60,131,246,0.26)' }}
        roll={{ on: wd(scene, 1, 'rolls', 1), color: 'rgba(245,159,10,0.30)' }}
        bob={{ on: wd(scene, 3, 'bob'), color: 'rgba(12,194,129,0.24)' }}
        bigger={{ on: wd(scene, 3, 'bigger'), color: 'rgba(239,67,67,0.22)' }}
        ask={{ on: wd(scene, 4, 'what'), color: 'rgba(123,97,255,0.24)' }}
      />
      <ChoiceRow x={60} y={672} start={4} opacity={1 - 0.82 * dim} />
      {/* L3: a demo die flips to its opposite face (pips only) */}
      <Die x={640} y={330} size={200} face={2} color={VIO} start={demo} end={at(scene, 3)} flipAt={flipAt} flipTo={5} label={false} />
      <Chip x={1060} y={400} start={chipAt} end={at(scene, 3)} color={BLU} size={60}>
        <Tex tex={T`7 - n`} size={64} color="#fff" />
      </Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eye = wd(scene, 0, 'knowing');
  return (
    <>
      <Die x={470} y={130} size={200} face={3} color={VIO} start={0} label="Alice" labelColor={VIO} />
      <Die x={1250} y={130} size={200} face="?" color={GRN} start={0} label="Bob" labelColor={GRN} />
      <div style={{ position: 'absolute', left: 1230, top: 90, opacity: ease(f, eye, 10), transform: `scale(${Math.min(1, pop(f, eye))})` }}>
        <svg width={100} height={64} viewBox="0 0 100 64" fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round">
          <path d="M6 32 C 26 4, 74 4, 94 32 C 74 60, 26 60, 6 32 Z" />
          <circle cx={50} cy={32} r={12} fill={GRN} />
        </svg>
      </div>
      <Chip x={960} y={430} center start={wd(scene, 0, 'ties')} color={VIO} soft size={56}>Tie: Alice wins</Chip>
      <Chip x={960} y={540} center start={wd(scene, 0, 'bob', 0, 4)} color={GRN} soft size={56}>Bob moves last and sees Alice&apos;s number</Chip>
      <ChoiceRow x={60} y={684} start={0} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={60} y={672} start={0} />
    <Label x={1100} y={700} start={0} center={false} size={56} weight={900}>
      Pause &amp; try it<span style={{ color: C.primary }}>!</span>
    </Label>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1630px 722px' }}>
      <Countdown scene={scene} seconds={5} x={1630} y={752} tick={TICK} label="" />
    </div>
  </>
);

// ---------- solution 1: Bob's move first ----------
const SolBob: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const fa = wd(scene, 1, 'rolls');
  const flips = [wd(scene, 2, 'six'), wd(scene, 2, 'five'), wd(scene, 2, 'four')];
  const wins = [wd(scene, 1, 'four'), wd(scene, 1, 'five'), wd(scene, 1, 'six')];
  const faces: Face[] = [0, 1, 2, 3, 4, 5].map((i) => {
    if (i < 3) return { start: fa + i * 4, flipAt: flips[i], flipTo: 6 - i, marks: [[flips[i] + 12, 'win']] as DMark[] };
    return { start: fa + i * 4, marks: [[wins[i - 3], 'win']] as DMark[] };
  });
  const zero = wd(scene, 3, 'zero');
  const stamp = wd(scene, 2, 'anyway');
  return (
    <>
      <BobTable vals={[cell('0', zero + 12), cell('0', zero + 6), cell('0', zero), undefined, undefined, undefined]} start={0} />
      {/* L1: work backwards */}
      <Win from={0} to={L2}>
        <Label x={100} y={314} start={4} center={false} color={C.muted}>Alice</Label>
        <Die x={100} y={380} size={150} face="?" color={LINE} ghost label={false} />
        <Label x={1020} y={314} start={wd(scene, 0, 'bob')} center={false} color={GRN}>Bob</Label>
        <Die x={1020} y={380} size={150} face="?" color={GRN} start={wd(scene, 0, 'bob')} label={false} />
        <Chip x={640} y={430} center start={wd(scene, 0, 'work')} color={VIO} size={52}>
          <span>←</span> Work backwards
        </Chip>
      </Win>
      {/* L2-L4 */}
      <Label x={100} y={314} start={L2} center={false} color={VIO}>Alice</Label>
      <Die x={100} y={FY} size={130} face={3} color={VIO} start={wd(scene, 1, 'three')} labelColor={VIO} />
      <Label x={FX(0)} y={314} start={fa} center={false} color={GRN}>Bob rolls</Label>
      <Faces faces={faces} />
      <MoveChip kind="keep" x={faceMid(3, 5)} y={CHIP_Y} center start={wd(scene, 1, 'keeps')} />
      <MoveChip kind="turn" x={faceMid(0, 2)} y={CHIP_Y} center start={wd(scene, 2, 'turns')} />
      <Label x={960} y={690} start={stamp} color={OK} size={72} weight={900} rot={-3}>Bob wins anyway!</Label>
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ---------- solution 1: against four and five ----------
const SolFourFive: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const t2 = wd(scene, 2, 'two', 2);
  const vals = [...ZERO3(), cell('\\dfrac29', t2 + 8), cell('\\dfrac59', wd(scene, 4, 'five')), cell('1', wd(scene, 5, 'one'))];
  // Alice 4
  const four = wd(scene, 0, 'bob', 0, 4);
  const w4 = (i: number, word: string) => [wd(scene, 0, word)];
  void w4;
  const nei = wd(scene, 1, 'neither');
  const rolls = wd(scene, 1, 'rolls');
  const f4: Face[] = [
    { start: four, flipAt: wd(scene, 0, 'one'), flipTo: 6, marks: [[wd(scene, 0, 'one', 0, 14), 'win']] },
    { start: four + 4, flipAt: wd(scene, 0, 'two'), flipTo: 5, marks: [[wd(scene, 0, 'two', 0, 14), 'win']] },
    { start: four + 8, flipAt: nei, flipTo: 4, marks: [[rolls, 'amber']] },
    { start: four + 12, flipAt: nei + 6, flipTo: 3, marks: [[rolls, 'amber']] },
    { start: four + 16, marks: [[wd(scene, 0, 'five'), 'win']] },
    { start: four + 20, marks: [[wd(scene, 0, 'six'), 'win']] },
  ];
  // Alice 5
  const five = wd(scene, 3, 'bob', 0, 4);
  const rl = wd(scene, 4, 'rolls');
  const f5: Face[] = [
    { start: five, flipAt: wd(scene, 3, 'one'), flipTo: 6, marks: [[wd(scene, 3, 'one', 0, 14), 'win']] },
    { start: five + 4, marks: [[rl, 'amber']] },
    { start: five + 8, marks: [[rl, 'amber']] },
    { start: five + 12, marks: [[rl, 'amber']] },
    { start: five + 16, marks: [[rl, 'amber']] },
    { start: five + 20, marks: [[wd(scene, 3, 'six'), 'win']] },
  ];
  // Alice 6
  const six = wd(scene, 5, 'bob', 0, 4);
  const no = wd(scene, 5, 'win');
  const f6: Face[] = [0, 1, 2, 3, 4, 5].map((i) => ({ start: six + i * 4, marks: [[no, 'red']] as DMark[] }));
  const eq1 = wd(scene, 2, 'four');
  return (
    <>
      <BobTable vals={vals} start={0} />
      {/* Alice 4: L1-L3 */}
      <Win from={0} to={L4}>
        <Label x={100} y={314} start={wd(scene, 0, 'alice')} center={false} color={VIO}>Alice</Label>
        <Die x={100} y={FY} size={130} face={4} color={VIO} start={wd(scene, 0, 'four')} labelColor={VIO} />
        <Faces faces={f4} />
        <MoveChip kind="keep" x={faceMid(4, 5)} y={CHIP_Y} center start={wd(scene, 0, 'wins')} end={L2} />
        <MoveChip kind="turn" x={faceMid(0, 1)} y={CHIP_Y} center start={wd(scene, 0, 'turning')} end={L2} />
        <MoveChip kind="roll" x={faceMid(2, 3)} y={CHIP_Y} center start={rolls} />
        <Chip x={1190} y={CHIP_Y} start={wd(scene, 1, 'two')} color={AMB} size={48}>2 in 6</Chip>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Chip key={n} x={1380 + (n - 1) * 78} y={CHIP_Y} start={wd(scene, 1, 'two', 0, 4 + n)} end={L3} color={n >= 5 ? OK : MET} soft={n < 5} size={48}>
            <span style={{ display: 'inline-block', width: 22, textAlign: 'center' }}>{n}</span>
          </Chip>
        ))}
      </Win>
      <EqSplit x={100} y={668} start={eq1} end={L4} parts={[
        [T`\dfrac46`, wd(scene, 2, 'four')],
        [T`+ \dfrac26`, wd(scene, 2, 'two')],
        [T`\times \dfrac26`, wd(scene, 2, 'two', 1)],
        [T`= \dfrac79`, wd(scene, 2, 'seven')],
      ]} />
      <EqSplit x={760} y={668} end={L4} parts={[
        [T`1 - \dfrac79 =`, wd(scene, 2, 'alice')],
        [T`\dfrac29`, t2],
      ]} lastColor={OK} />
      {/* Alice 5: L4-L5 */}
      <Win from={L4} to={L6}>
        <Label x={100} y={314} start={L4} center={false} color={VIO}>Alice</Label>
        <Die x={100} y={FY} size={130} face={5} color={VIO} start={wd(scene, 3, 'five')} labelColor={VIO} />
        <Faces faces={f5} />
        <MoveChip kind="keep" x={faceMid(5, 5)} y={CHIP_Y} center start={wd(scene, 3, 'once')} end={L5} />
        <MoveChip kind="turn" x={faceMid(0, 0)} y={CHIP_Y} center start={wd(scene, 3, 'turning')} end={L5} />
        <MoveChip kind="roll" x={faceMid(1, 4)} y={CHIP_Y} center start={rl} text="Roll again, need a 6" />
      </Win>
      <EqSplit x={100} y={668} start={wd(scene, 4, 'otherwise')} end={L6} parts={[
        [T`\dfrac26`, wd(scene, 4, 'otherwise')],
        [T`+ \dfrac46 \times \dfrac16`, wd(scene, 4, 'six')],
        [T`= \dfrac49`, wd(scene, 4, 'four')],
      ]} />
      <EqSplit x={800} y={668} end={L6} parts={[
        [T`1 - \dfrac49 =`, wd(scene, 4, 'so')],
        [T`\dfrac59`, wd(scene, 4, 'five')],
      ]} lastColor={OK} />
      {/* Alice 6: L6 */}
      <Win from={L6}>
        <Label x={100} y={314} start={L6} center={false} color={VIO}>Alice</Label>
        <Die x={100} y={FY} size={130} face={6} color={VIO} start={wd(scene, 5, 'six')} labelColor={VIO} />
        <Faces faces={f6} />
        <Chip x={960} y={CHIP_Y + 20} center start={no} color={RED} size={56}>Bob can&apos;t win</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: Alice's choices ----------
type ACell = { r: number; c: number; tex: string; at: number; green?: number; outline?: number };
const ARY = (r: number) => 334 + r * 146;
const AliceTable: React.FC<{ cells: ACell[]; start?: number; end?: number; glow?: [number, number]; yShift?: number; heads?: string }> = ({ cells, start = 0, end = INF, glow, yShift = 0, heads }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const rows = ['Keep', 'Turn over', 'Roll again'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${yShift}px)` }}>
      {heads && (
        <>
          <div style={{ position: 'absolute', left: LBL_X, top: ARY(0) - 58, fontSize: 48, fontWeight: 800, color: VIO, whiteSpace: 'nowrap', lineHeight: '56px' }}>{heads}</div>
          {[0, 1, 2, 3, 4, 5].map((c) => (
            <div key={c} style={{ position: 'absolute', left: X0 + c * CW, top: ARY(0) - 58, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '56px', color: VIO }}>{c + 1}</div>
          ))}
        </>
      )}
      {glow && f >= glow[0] && (
        <div style={{ position: 'absolute', left: X0 + 2 * CW, top: 328, width: 2 * CW, height: 444, borderRadius: 24, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.12)', opacity: ease(f, glow[0], 10) }} />
      )}
      {rows.map((rl, r) => (
        <div key={r}>
          <div style={{ position: 'absolute', left: LBL_X, top: ARY(r), height: 140, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: [OK, BLU, AMB][r], whiteSpace: 'nowrap' }}>{rl}</div>
          {[0, 1, 2, 3, 4, 5].map((c) => {
            const ce = cells.find((k) => k.r === r && k.c === c);
            const on = ce && f >= ce.at;
            const g = ce?.green !== undefined && f >= ce.green;
            const ol = ce?.outline !== undefined && f >= ce.outline;
            return (
              <div key={c} style={{ position: 'absolute', left: X0 + c * CW + 6, top: ARY(r), width: CW - 12, height: 140, boxSizing: 'border-box', borderRadius: 16, background: g ? 'rgba(33,196,93,0.2)' : '#fff', border: `4px solid ${g ? OK : ol ? AMB : LINE}`, boxShadow: ol ? `0 0 14px ${AMB}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {on && ce ? (
                  <div style={{ transform: `scale(${Math.min(1.1, pop(f, ce.at))})`, opacity: ease(f, ce.at, 6) }}>
                    <Tex tex={ce.tex} size={56} color={g ? '#14803a' : r === 2 ? MET : C.ink} />
                  </div>
                ) : (
                  <span style={{ fontSize: 48, fontWeight: 900, color: LINE }}>–</span>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
const ALL_BOB = (): (Cell | undefined)[] => [cell('0', NOW), cell('0', NOW), cell('0', NOW), cell('\\dfrac29', NOW), cell('\\dfrac59', NOW), cell('1', NOW)];
const R27 = '\\dfrac{8}{27}';

const SolAlice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L6 = at(scene, 5);
  const rt = wd(scene, 1, 'twenty-seven');
  const keep = wd(scene, 2, 'keep');
  const turn = wd(scene, 3, 'turn');
  const kk = wd(scene, 4, 'keeping');
  const tt = wd(scene, 4, 'turning');
  const mx = wd(scene, 4, 'ninths', 0);
  const eight = wd(scene, 5, 'eight');
  const cells: ACell[] = [
    { r: 2, c: 0, tex: R27, at: rt },
    { r: 2, c: 1, tex: R27, at: rt + 4 },
    { r: 2, c: 2, tex: R27, at: rt + 8, green: eight },
    { r: 2, c: 3, tex: R27, at: rt + 12, green: eight },
    { r: 2, c: 4, tex: R27, at: rt + 16 },
    { r: 2, c: 5, tex: R27, at: rt + 20 },
    { r: 0, c: 4, tex: '\\dfrac59', at: keep, green: keep },
    { r: 0, c: 5, tex: '1', at: keep + 8, green: keep + 8 },
    { r: 1, c: 0, tex: '1', at: turn, green: turn },
    { r: 1, c: 1, tex: '\\dfrac59', at: turn + 8, green: turn + 8 },
    { r: 0, c: 2, tex: '0', at: kk },
    { r: 0, c: 3, tex: '\\dfrac29', at: kk + 6, outline: mx },
    { r: 1, c: 2, tex: '\\dfrac29', at: tt, outline: mx },
    { r: 1, c: 3, tex: '0', at: tt + 6 },
  ];
  const bk = wd(scene, 0, 'average');
  return (
    <>
      <BobTable vals={ALL_BOB()} start={0} head="Alice's roll" rowLabel="Ends on it" />
      <AliceTable cells={cells} glow={[wd(scene, 4, 'sneaky'), 0]} />
      {/* L1: average bracket and the "Roll again = ?" chip */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${X0 + 6} 322 v 8 h ${6 * CW - 12} v -8`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" strokeDasharray={6 * CW} strokeDashoffset={(1 - ease(f, bk, 20)) * 6 * CW} opacity={f >= bk ? 1 : 0} />
      </svg>
      <Label x={1340} y={216} start={bk} center={false} color={AMB}>← average</Label>
      <Chip x={1350} y={ARY(2) - 100} start={wd(scene, 0, 'worth')} end={L2} color={AMB} soft size={48}>Roll again = ?</Chip>
      {/* L2 */}
      <EqSplit x={1320} y={330} start={bk} end={L3} size={56} parts={[[T`0\!+\!0\!+\!0\!+\!\dfrac29\!+\!\dfrac59\!+\!1`, bk]]} />
      <EqSplit x={1320} y={470} start={wd(scene, 1, 'sixteen')} end={L3} size={56} parts={[[T`= \dfrac{16}{9}`, wd(scene, 1, 'sixteen')]]} />
      <EqSplit x={1320} y={620} start={wd(scene, 1, 'six')} end={L3} size={56} parts={[
        [T`\dfrac{16}{9} \div 6`, wd(scene, 1, 'six')],
        [T`= \dfrac{8}{27}`, wd(scene, 1, 'eight')],
      ]} lastColor={OK} />
      {/* L6 */}
      <EqSplit x={1320} y={390} start={wd(scene, 5, 'two')} size={64} parts={[
        [T`\dfrac29 = \dfrac{6}{27}`, wd(scene, 5, 'two')],
      ]} />
      <EqSplit x={1320} y={590} start={eight} size={64} parts={[
        [T`\dfrac{6}{27} < \dfrac{8}{27}`, eight],
      ]} lastColor={OK} />
      <div style={{ opacity: 0 * L2 * L6 }} />
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const cells: ACell[] = [
    { r: 2, c: 0, tex: R27, at: NOW },
    { r: 2, c: 1, tex: R27, at: NOW },
    { r: 2, c: 2, tex: R27, at: NOW, green: NOW },
    { r: 2, c: 3, tex: R27, at: NOW, green: NOW },
    { r: 2, c: 4, tex: R27, at: NOW },
    { r: 2, c: 5, tex: R27, at: NOW },
    { r: 0, c: 4, tex: '\\dfrac59', at: NOW, green: NOW },
    { r: 0, c: 5, tex: '1', at: NOW, green: NOW },
    { r: 1, c: 0, tex: '1', at: NOW, green: NOW },
    { r: 1, c: 1, tex: '\\dfrac59', at: NOW, green: NOW },
    { r: 0, c: 2, tex: '0', at: NOW },
    { r: 0, c: 3, tex: '\\dfrac29', at: NOW },
    { r: 1, c: 2, tex: '\\dfrac29', at: NOW },
    { r: 1, c: 3, tex: '0', at: NOW },
  ];
  const win = (n: number) => wd(scene, 1, n === 0 ? 'one' : 'hundred');
  void win;
  return (
    <>
      <Win from={0} to={L3}>
        <BobTable vals={ALL_BOB()} start={0} end={12} head="Alice's roll" rowLabel="Ends on it" />
        <AliceTable cells={cells} yShift={-146} heads="Alice's roll" />
        <EqSplit x={100} y={650} parts={[
          [T`1`, wd(scene, 0, 'one')],
          [T`+ \dfrac59`, wd(scene, 0, 'five')],
          [T`+ \dfrac{8}{27}`, wd(scene, 0, 'eight')],
          [T`+ \dfrac{8}{27}`, wd(scene, 0, 'twice')],
          [T`+ \dfrac59`, wd(scene, 0, 'five', 1)],
          [T`+ 1`, wd(scene, 0, 'one', 1)],
        ]} />
        <EqSplit x={1080} y={650} start={wd(scene, 1, 'hundred')} parts={[
          [T`= \dfrac{100}{27}`, wd(scene, 1, 'hundred')],
        ]} />
        <Chip x={1500} y={670} start={wd(scene, 1, 'divide')} color={AMB} size={64}>÷ 6</Chip>
      </Win>
      <EqSplit x={960} y={130} center start={wd(scene, 2, 'eighty-one')} parts={[[T`\dfrac{50}{81}`, wd(scene, 2, 'eighty-one')]]} size={130} lastColor={OK} />
      <ChoiceRow x={330} y={600} start={L3} greenAt={end} />
      <Confetti x={960} y={350} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pair the opposite faces ----------
const PCX = [100, 680, 1260];
const PCY = 140;
const PairCard: React.FC<{ i: number; a: number; b: number; start: number; end?: number; tag: string; tagAt: number; vals: [string, number][]; chanceAt: number; winsAt: number }> = ({ i, a, b, start, end = INF, tag, tagAt, vals, chanceAt, winsAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = PCX[i];
  const val = [...vals].reverse().find(([, s]) => f >= s);
  const op = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <div style={{ position: 'absolute', left: x, top: PCY, width: 560, height: 600, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Die x={x + 50} y={PCY + 28} size={130} face={a} color={VIO} start={start} />
      <Die x={x + 380} y={PCY + 28} size={130} face={b} color={VIO} start={start + 6} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g stroke={BLU} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, start + 12, 10)}>
          <path d={`M ${x + 200} ${PCY + 70} Q ${x + 280} ${PCY + 10} ${x + 360} ${PCY + 70}`} />
          <path d={`M ${x + 200} ${PCY + 70} l 6 -18 M ${x + 200} ${PCY + 70} l 18 4`} />
          <path d={`M ${x + 360} ${PCY + 70} l -6 -18 M ${x + 360} ${PCY + 70} l -18 4`} />
        </g>
      </svg>
      <Label x={x + 280} y={PCY + 180} start={tagAt} size={52} color={tag.startsWith('roll') ? AMB : GRN} weight={900}>{tag}</Label>
      {f >= chanceAt && (
        <div style={{ position: 'absolute', left: x + 280, top: PCY + 250, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, chanceAt, 8), whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800 }}>
          chance <Tex tex={T`\dfrac13`} size={52} color={VIO} />
        </div>
      )}
      {f >= winsAt && val && (
        <div style={{ position: 'absolute', left: x + 280, top: PCY + 410, transform: `translateX(-50%) scale(${Math.min(1.08, pop(f, val[1]))})`, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, val[1], 8), whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800 }}>
          wins <Tex tex={val[0]} size={52} color={OK} />
        </div>
      )}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L5 = at(scene, 4), L6 = at(scene, 5);
  const cardsEnd = L5;
  const op = wd(scene, 0, 'opposite');
  const ch = wd(scene, 2, 'third');
  const w1 = wd(scene, 2, 'one', 1), w2 = wd(scene, 2, 'five'), w3 = wd(scene, 2, 'eight');
  const q1 = wd(scene, 3, 'twenty-seven', 1), q2 = wd(scene, 3, 'fifteen'), q3 = wd(scene, 3, 'eight');
  const tags: [string, number][] = [
    ['ends on 6', wd(scene, 1, 'end', 0)],
    ['ends on 5', wd(scene, 1, 'end', 1)],
    ['roll again', wd(scene, 1, 'roll')],
  ];
  const vs: [string, number][][] = [
    [['1', w1], [T`\dfrac{27}{27}`, q1]],
    [[T`\dfrac59`, w2], [T`\dfrac{15}{27}`, q2]],
    [[T`\dfrac{8}{27}`, w3], [T`\dfrac{8}{27}`, q3]],
  ];
  const ans = wd(scene, 4, 'fifty', 1);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <PairCard key={i} i={i} a={[1, 2, 3][i]} b={[6, 5, 4][i]} start={op + i * 12} end={cardsEnd} tag={tags[i][0]} tagAt={tags[i][1]} vals={vs[i]} chanceAt={ch} winsAt={w1} />
      ))}
      <Win from={wd(scene, 3, 'twenty-seven', 1)} to={cardsEnd}>
        <EqSplit x={960} y={760} center start={q1} parts={[
          [T`27`, q1],
          [T`+ 15`, q2],
          [T`+ 8`, q3],
          [T`= 50`, wd(scene, 3, 'fifty')],
        ]} size={64} lastColor={OK} />
      </Win>
      <EqSplit x={960} y={290} center start={wd(scene, 4, 'one')} end={L6 + 400} size={96} parts={[
        [T`\dfrac13 \times`, wd(scene, 4, 'one')],
        [T`\dfrac{50}{27}`, wd(scene, 4, 'fifty')],
        [T`= \dfrac{50}{81}`, ans],
      ]} lastColor={OK} />
      <Chip x={960} y={560} center start={wd(scene, 4, 'same')} end={L6} color={OK} size={64}>Choice E ✓</Chip>
      <Chip x={960} y={640} center start={wd(scene, 5, 'when')} color={VIO} soft size={54}>Use it when two starts lead to the same choices</Chip>
      <div style={{ opacity: 0 * L2 }} />
    </>
  );
};

// ---------- traps ----------
const TrapBox: React.FC<{ x: number; y: number; w?: number; tex: string; start: number; end: number; red?: boolean; n: number }> = ({ x, y, w = 180, tex, start, end, red, n }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, color: VIO, lineHeight: '56px' }}>{n}</div>
      <div style={{ width: w, height: 130, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${red ? RED : LINE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${red ? Math.min(1.06, pop(f, start)) : 1})` }}>
        <Tex tex={tex} size={48} color={red ? RED : C.ink} />
      </div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const redAt = [wd(scene, 0, 'a'), wd(scene, 1, 'b'), wd(scene, 2, 'c'), wd(scene, 3, 'd')];
  const rows: [string, boolean][][] = [
    [[T`1`, false], [T`\dfrac59`, false], [T`\dfrac{8}{27}`, false], [T`\dfrac{8}{27}`, false], [T`\dfrac59`, false], [T`1`, false]],
    [[T`\dfrac{8}{27}`, true], [T`\dfrac{8}{27}`, true], [T`\dfrac{8}{27}`, false], [T`\dfrac{8}{27}`, false], [T`\dfrac59`, false], [T`1`, false]],
    [[T`1`, false], [T`\dfrac59`, false], [T`\dfrac29`, true], [T`\dfrac29`, true], [T`\dfrac59`, false], [T`1`, false]],
    [[T`1`, false], [T`\dfrac59`, false], [T`\dfrac29`, true], [T`\dfrac{8}{27}`, false], [T`\dfrac59`, false], [T`1`, false]],
  ];
  const rowStart = [0, wd(scene, 1, 'never'), wd(scene, 2, 'never'), wd(scene, 3, 'turning')];
  const lab = ['Bob’s chance, not Alice’s', 'Alice never turns over', 'Alice never rolls again', 'A 3 turned into a 4'];
  const labAt = [wd(scene, 0, 'bob\'s'), wd(scene, 1, 'never'), wd(scene, 2, 'never'), wd(scene, 3, 'turning')];
  return (
    <>
      <ChoiceRow x={100} y={140} start={0} redAt={redAt} gap={26} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k}>
          <Label x={960} y={312} start={labAt[k]} end={L[k + 1]} color={RED} size={60} weight={900}>{lab[k]}</Label>
          {k > 0 && rows[k].map(([tex, red], c) => (
            <TrapBox key={c} n={c + 1} x={300 + c * 194} y={410} tex={tex} start={rowStart[k] + c * 3} end={L[k + 1]} red={red} />
          ))}
        </div>
      ))}
      <EqSplit x={960} y={440} center start={wd(scene, 0, 'thirty-one')} end={L[1]} size={80} parts={[[T`1 - \dfrac{50}{81} = \dfrac{31}{81}`, wd(scene, 0, 'thirty-one')]]} />
      <Label x={960} y={640} start={wd(scene, 3, 'two')} end={INF} color={RED} size={56} weight={900}>worth only 2/9, not 8/27</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wd(scene, 0, 'chance');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 110, top: 250, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', ...fadeUp(f, wd(scene, 0, 'same'), 10) }}>
        Same game, but Bob can only keep or turn his die over.
      </div>
      <MoveChip kind="keep" x={380} y={520} center start={wd(scene, 0, 'keep')} />
      <MoveChip kind="turn" x={800} y={520} center start={wd(scene, 0, 'turn')} />
      <MoveChip kind="roll" x={1290} y={520} center start={wd(scene, 0, 'bob', 0, 4)} strike={wd(scene, 0, 'only')} />
      <Chip x={960} y={680} center start={q} color={VIO} size={60}>Alice&apos;s chance = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 250, width: 1100, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 60, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
      Same game, but Bob can only keep or turn his die over.
    </div>
    <MoveChip kind="keep" x={330} y={590} center start={0} />
    <MoveChip kind="turn" x={700} y={590} center start={0} />
    <MoveChip kind="roll" x={1120} y={590} center start={0} strike={-100} />
    <Chip x={600} y={730} center start={0} color={VIO} size={56}>Alice&apos;s chance = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const alw = wd(scene, 0, 'always');
  const vals = [
    cell('0', alw), cell('0', alw + 6), cell('0', alw + 12),
    cell('\\dfrac26', wd(scene, 1, 'two')), cell('\\dfrac46', wd(scene, 2, 'four')), cell('1', wd(scene, 2, 'wins')),
  ];
  const fa = (i: number, s: number, marks: DMark[]): Face => ({ start: s + i * 4, marks });
  const f4: Face[] = [
    fa(0, wd(scene, 1, 'bob'), [[wd(scene, 1, 'one'), 'win']]),
    fa(1, wd(scene, 1, 'bob'), [[wd(scene, 1, 'two'), 'win']]),
    fa(2, wd(scene, 1, 'bob'), []),
    fa(3, wd(scene, 1, 'bob'), []),
    fa(4, wd(scene, 1, 'bob'), [[wd(scene, 1, 'five'), 'win']]),
    fa(5, wd(scene, 1, 'bob'), [[wd(scene, 1, 'six'), 'win']]),
  ];
  const f5: Face[] = [0, 1, 2, 3, 4, 5].map((i) => ({ start: wd(scene, 2, 'against'), marks: (i === 0 ? [[wd(scene, 2, 'one', 0), 'win']] : i === 5 ? [[wd(scene, 2, 'six', 0), 'win']] : []) as DMark[] }));
  const pairs = [[1, 6], [2, 5], [3, 4]];
  return (
    <>
      <BobTable vals={vals} start={0} />
      {/* L1 */}
      <Chip x={960} y={440} center start={wd(scene, 0, 'wins')} end={L2} color={OK} size={60}>Bob wins anyway</Chip>
      {/* L2 */}
      <Win from={L2} to={L4}>
        <Win from={L2} to={at(scene, 2)}>
          <Label x={100} y={314} start={L2} center={false} color={VIO}>Alice</Label>
          <Die x={100} y={FY} size={130} face={4} color={VIO} start={wd(scene, 1, 'four')} labelColor={VIO} />
          <Faces faces={f4} />
          <Chip x={FX(0)} y={CHIP_Y + 10} start={wd(scene, 1, 'wins')} color={OK} size={52}>Bob wins on 1, 2, 5, 6</Chip>
        </Win>
        <Win from={at(scene, 2)} to={L4}>
          <Label x={100} y={314} start={at(scene, 2)} center={false} color={VIO}>Alice</Label>
          <Die x={100} y={FY} size={130} face={5} color={VIO} start={wd(scene, 2, 'five')} labelColor={VIO} />
          <Faces faces={f5} />
          <Chip x={FX(0)} y={CHIP_Y + 10} start={wd(scene, 2, 'helps')} color={OK} size={52}>Bob wins on 1 or 6</Chip>
        </Win>
      </Win>
      {/* L4 */}
      <EqSplit x={960} y={400} center start={wd(scene, 3, 'two')} end={L5} size={90} parts={[
        [W('fresh roll'), wd(scene, 3, 'fresh')],
        [T`= \dfrac26`, wd(scene, 3, 'two')],
      ]} lastColor={OK} />
      <Chip x={960} y={660} center start={wd(scene, 3, 'same')} end={L5} color={VIO} soft size={56}>same as ending on 4</Chip>
      {/* L5 */}
      <Win from={L5} to={L6}>
        {pairs.map(([a, b], i) => (
          <div key={i}>
            <Die x={200 + i * 560} y={345} size={100} face={a} color={VIO} start={wd(scene, 4, 'pair')} label={false} />
            <Die x={380 + i * 560} y={345} size={100} face={b} color={VIO} start={wd(scene, 4, 'pair', 0, 4)} label={false} />
            <Label x={340 + i * 560} y={365} start={wd(scene, 4, 'pair')} size={60} color={BLU}>↔</Label>
          </div>
        ))}
        <EqSplit x={100} y={480} start={wd(scene, 4, 'one')} parts={[
          [T`\dfrac13 \Bigg(`, wd(scene, 4, 'one')],
          [T`\dfrac66`, wd(scene, 4, 'six')],
          [T`+ \dfrac46`, wd(scene, 4, 'four')],
          [T`+ \dfrac26 \Bigg)`, wd(scene, 4, 'two')],
        ]} size={64} />
        <EqSplit x={720} y={510} start={wd(scene, 4, 'twelve')} parts={[[T`= \dfrac{12}{18}`, wd(scene, 4, 'twelve')]]} size={64} />
      </Win>
      {/* L6 */}
      <EqSplit x={960} y={380} center start={wd(scene, 5, 'two')} size={190} parts={[[T`\dfrac23`, wd(scene, 5, 'two')]]} lastColor={OK} />
      <Confetti x={960} y={470} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const a = wd(scene, 0, 'solve');
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 190, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 48px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 62, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', opacity: (1 - ease(f, L2 + 10, 8)) * ease(f, 0, 10) }}>
        Games in turns: solve the <span style={{ color: GRN }}>last player&apos;s move</span> first, then <span style={{ color: VIO }}>work backwards</span>.
      </div>
      <Chip x={420} y={560} center start={a} end={L2 + 14} color={GRN} size={56}>Bob&apos;s best moves</Chip>
      <Label x={850} y={556} start={wd(scene, 0, 'work')} end={L2 + 14} size={72} color={C.muted}>→</Label>
      <Chip x={1330} y={560} center start={wd(scene, 0, 'work')} end={L2 + 14} color={VIO} size={56}>Alice&apos;s choice</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Next time dice come out, ask what Bob would do. Roll well!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-bob': SolBob,
  'sol1-four-five': SolFourFive,
  'sol1-alice': SolAlice,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Alice's die vs Bob's, the three moves. No fraction, no choices, no answer.
const ThumbIcon: React.FC<{ kind: 'keep' | 'turn' | 'roll'; color: string }> = ({ kind, color }) => (
  <div style={{ width: 130, height: 130, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>
    <Ico kind={kind} size={78} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Flip It or', <span key="u" style={{ color: VIO }}>Roll It?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 580, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <DieBody face={3} size={230} stroke={VIO} />
        <div style={{ fontSize: 72, fontWeight: 900, color: C.muted }}>vs</div>
        <DieBody face="?" size={230} stroke={GRN} />
      </div>
      <div style={{ display: 'flex', gap: 40 }}>
        <ThumbIcon kind="keep" color={OK} />
        <ThumbIcon kind="turn" color={BLU} />
        <ThumbIcon kind="roll" color={AMB} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void NEU;
