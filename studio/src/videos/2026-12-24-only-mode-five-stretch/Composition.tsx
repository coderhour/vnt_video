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

export const SLUG = '2026-12-24-only-mode-five-stretch';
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
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` (lower case, hyphens kept) in line i (words.json, whisper-aligned). Throws when missing. */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) if (w === word && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/([+-])$/, '$1{}')} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A cap bracket over a span of tiles. */
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y + 18} v -18 h ${(x2 - x1) * ease(f, start, 14)} v 18`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the five tiles on a rail; the 5th sits on a spring (its stretch is never to scale) ----------
type Tile = { t: string; s?: number; c?: string };
type Lay = { x0: number; top: number; w: number; h: number; pitch: number; gap: number; txt: number };
const FULL: Lay = { x0: 140, top: 560, w: 190, h: 150, pitch: 230, gap: 70, txt: 80 };
const COMP: Lay = { x0: 140, top: 140, w: 130, h: 100, pitch: 160, gap: 50, txt: 56 };
const ORD = ['1st', '2nd', '3rd', '4th', '5th'];
const tileX = (L: Lay, i: number, stretch: number) => (i < 4 ? L.x0 + i * L.pitch : L.x0 + 3 * L.pitch + L.w + L.gap + stretch);
const mid = (L: Lay, i: number, stretch = 0) => tileX(L, i, stretch) + L.w / 2;
const Q: Tile = { t: '?' };
const tl = (f: number, s: number, t: string, c?: string): Tile => (f >= s ? { t, s, c } : Q);

const Tiles: React.FC<{ tiles: Tile[]; L?: Lay; stretch?: number; ords?: boolean }> = ({ tiles, L = FULL, stretch = 0, ords = true }) => {
  const f = useCurrentFrame();
  const x4 = L.x0 + 3 * L.pitch + L.w, x5 = tileX(L, 4, stretch), yM = L.top + L.h / 2, amp = L.h * 0.28, n = 9;
  const pts = Array.from({ length: n + 1 }, (_, k) => `${x4 + ((x5 - x4) * k) / n},${k === 0 || k === n ? yM : yM + (k % 2 ? -amp : amp)}`).join(' ');
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polyline points={pts} fill="none" stroke={MET} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      {tiles.map((tt, i) => {
        const bump = tt.s !== undefined && f >= tt.s ? 1 + 0.14 * Math.max(0, 1 - (f - tt.s) / 10) : 1;
        const c = tt.c ?? (tt.t === '?' ? MET : MET);
        const isQ = tt.t === '?';
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: tileX(L, i, stretch), top: L.top, width: L.w, height: L.h, boxSizing: 'border-box', borderRadius: 20, background: isQ ? '#e8eaf1' : tt.c ? tt.c + '22' : '#fff', border: `6px solid ${isQ ? '#cfd4e2' : c}`, color: isQ ? C.muted : tt.c ?? C.ink, fontSize: L.txt, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${bump})` }}>{tt.t}</div>
            {ords && <div style={{ position: 'absolute', left: tileX(L, i, stretch), width: L.w, top: L.top + L.h + 8, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{ORD[i]}</div>}
          </div>
        );
      })}
      {stretch > 5 && L === FULL && <div style={{ position: 'absolute', left: 140, top: L.top + L.h + 70, fontSize: 48, fontWeight: 700, color: C.muted }}>spring not drawn to scale</div>}
    </>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['11', '13', '14', '17', '22'];
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A list of {mk(m1, 'five whole numbers')} has {mk(m2, 'a mean of 8')}, {mk(m3, 'a median of 8')}, and {mk(m4, 'a mode of 5 that is the only mode')}. {mk(m5, 'What is the largest possible number in the list?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A list of five whole numbers has {mk(m1, 'a mean of 12')}, {mk(m2, 'a median of 11')}, and {mk(m3, 'a mode of 7 that is the only mode')}. {mk(m4, 'What is the largest possible number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; end?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, end = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wd(scene, 0, 'how');
  const stretch = ease(f, a, 24) * 80 + (f > a ? 14 * Math.sin((f - a) / 5) * ease(f, a, 24) : 0);
  const five = wd(scene, 0, 'five');
  return (
    <>
      <Tiles tiles={[Q, Q, Q, Q, Q]} stretch={stretch} />
      <Chip x={140} y={330} start={five} color={GRN} soft size={64}>
        <span style={{ opacity: 0.65 + 0.35 * Math.sin(f / 4) }}>5 most often</span>
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['eleven', 'thirteen', 'fourteen', 'seventeen', 'twenty-two'].map((w) => wd(scene, 4, w));
  return (
    <>
      <Tiles tiles={[Q, Q, Q, Q, Q]} L={COMP} />
      <QCard x={60} y={340} w={1800} sz={48} m1={wd(scene, 1, 'five')} m2={wd(scene, 1, 'mean')} m3={wd(scene, 1, 'median')} m4={wd(scene, 2, 'mode')} m5={wd(scene, 3, 'largest')} />
      <ChoiceRow x={60} y={650} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = ease(f, wd(scene, 1, 'big'), 24) * 20;
  return (
    <>
      <Tiles tiles={[Q, Q, tl(f, wd(scene, 0, 'eight'), '8', VIO), Q, Q]} L={COMP} stretch={st} />
      <QCard x={60} y={340} w={1800} sz={48} />
      <ChoiceRow x={60} y={650} size={48} />
      <Chip x={1400} y={150} start={wd(scene, 1, 'five')} color={GRN} soft size={52}>5 most often</Chip>
      <Label x={1040} y={150} start={wd(scene, 1, 'big')} size={56} color={AMB} weight={900} center={false}>→ biggest</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={430} size={48} />
    <Tiles tiles={[Q, Q, { t: '8', c: VIO }, Q, Q]} L={{ ...COMP, top: 610 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the forced spots ----------
const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const sp = wd(scene, 2, 'spots');
  const t22 = wd(scene, 3, 'twenty-two');
  return (
    <>
      <Tiles tiles={[tl(f, sp, '5', GRN), tl(f, wd(scene, 2, 'both'), '5', GRN), tl(f, wd(scene, 2, 'middle'), '8', VIO), Q, Q]} />
      <EqSplit x={140} y={190} parts={[[T`5 \times 8 =`, wd(scene, 0, 'mean')], [T`40`, wd(scene, 0, 'forty')]]} size={64} lastColor={OK} />
      <Chip x={140} y={330} start={wd(scene, 1, 'least')} end={sp} color={GRN} soft size={64}>5</Chip>
      <Chip x={270} y={330} start={wd(scene, 1, 'two')} end={sp} color={GRN} soft size={64}>5</Chip>
      <Label x={420} y={335} start={wd(scene, 1, 'two')} end={L3} size={52} center={false} color={GRN}>at least two 5s</Label>
      <EqSplit x={140} y={310} parts={[[T`5 +`, wd(scene, 3, 'five', 0)], [T`5 +`, wd(scene, 3, 'five', 1)], [T`8 =`, wd(scene, 3, 'eight')], [T`18`, wd(scene, 3, 'eighteen')]]} size={64} />
      <EqSplit x={140} y={400} parts={[[T`40 - 18 =`, wd(scene, 3, 'share')], [T`22`, t22]]} size={64} lastColor={AMB} />
      <Bracket x1={tileX(FULL, 3, 0)} x2={tileX(FULL, 4, 0) + FULL.w} y={500} start={t22} />
      <Label x={(tileX(FULL, 3, 0) + tileX(FULL, 4, 0) + FULL.w) / 2} y={430} start={t22} size={56} color={AMB} weight={900}>22 together</Label>
    </>
  );
};

// ---------- solution 1: keep the fourth low ----------
const Fourth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sT = wd(scene, 3, 'thirteen');
  const eight = wd(scene, 1, 'eight');
  const tie = wd(scene, 1, 'tie');
  const nine = wd(scene, 2, 'nine');
  const stretch = ease(f, sT, 24) * 180;
  const fourth: Tile = f >= nine ? { t: '9', s: nine, c: AMB } : f >= eight && f < L3 ? { t: '8', s: eight, c: f >= tie ? RED : VIO } : Q;
  const tiles = [{ t: '5', c: GRN }, { t: '5', c: GRN }, { t: '8', c: VIO }, fourth, f >= sT ? { t: '13', s: sT, c: OK } : Q];
  const last = f >= sT;
  return (
    <>
      <Tiles tiles={tiles} stretch={stretch} />
      <Label x={mid(FULL, 3)} y={400} start={wd(scene, 0, 'small')} end={wd(scene, 1, 'then')} size={90} color={AMB} weight={900}>↓</Label>
      <Chip x={mid(FULL, 3)} y={310} center start={wd(scene, 0, 'middle')} end={wd(scene, 1, 'then')} color={AMB} soft size={54}>floor: 8</Chip>
      <Label x={140} y={400} start={tie} end={L3} size={56} color={RED} weight={900} center={false}>8 twice, 5 twice: tie ✗</Label>
      <EqSplit x={140} y={270} parts={[[T`22 -`, wd(scene, 2, 'twenty-two')], [T`9 =`, wd(scene, 2, 'nine', 1)], [last ? T`13` : T`?`, wd(scene, 2, 'at', 1)]]} size={64} lastColor={last ? OK : VIO} />
      <Bracket x1={tileX(FULL, 3, 0)} x2={tileX(FULL, 4, stretch) + FULL.w} y={500} start={wd(scene, 2, 'twenty-two')} end={L4} />
      <Label x={(tileX(FULL, 3, 0) + tileX(FULL, 4, stretch) + FULL.w) / 2} y={430} start={wd(scene, 2, 'twenty-two')} end={L4} size={56} color={AMB} weight={900}>22 together</Label>
      <ChoiceRow x={60} y={140} size={54} start={L4} greenAt={wd(scene, 3, 'choice')} />
      <Win from={sT} to={L5}><Confetti x={1650} y={330} start={sT} seed={13} /></Win>
      <Win from={sT} to={INF}><Badge x={1650} y={400} value="13" start={sT} /></Win>
      <Chime start={lineEnd(scene, 3)} />
      <Chip x={140} y={400} start={wd(scene, 4, 'forty')} color={OK} soft size={52}>total 40 ✓</Chip>
      <Chip x={510} y={400} start={wd(scene, 4, 'middle')} color={VIO} soft size={52}>median 8 ✓</Chip>
      <Chip x={910} y={400} start={wd(scene, 4, 'repeats')} color={GRN} soft size={52}>only 5 repeats ✓</Chip>
    </>
  );
};

// ---------- solution 2: balance around eight ----------
const PX = 960, PY = 600, U = 80;
const nx = (v: number) => PX + U * (v - 8);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tip = at(scene, 5) + 30; // 8 + 5 = 13 stays 2 s before the tip card
  const tok = (x: number, y: number, t: string, c: string, start: number) =>
    f < start ? null : <div key={`${x}-${y}`} style={{ position: 'absolute', left: x - 36, top: y, width: 72, height: 72, boxSizing: 'border-box', borderRadius: 14, background: c + '22', border: `5px solid ${c}`, color: c, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{t}</div>;
  const poolStart = wd(scene, 3, 'least');
  const one = wd(scene, 3, 'one'), five = wd(scene, 3, 'five');
  // Six steps above 8. The 4th keeps one (8 to 9); the last one's five drop to their own row and slide back to start at 8, so they end at 13.
  const drop = ease(f, wd(scene, 3, 'last'), 24);
  const sixBlocks = Array.from({ length: 6 }, (_, k) => {
    const s = poolStart + k * 4;
    const c = k === 0 && f >= one ? AMB : k >= 1 && f >= five ? VIO : MET;
    const d = k === 0 ? 0 : drop;
    return f < s ? null : <div key={k} style={{ position: 'absolute', left: PX + (k - d) * U + 4, top: 312 + 68 * d, width: U - 8, height: 58, boxSizing: 'border-box', borderRadius: 10, background: c + '33', border: `5px solid ${c}`, transform: `scale(${pop(f, s)})` }} />;
  });
  return (
    <>
      <Win from={0} to={tip}>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 14) }} width={1920} height={1080}>
          <line x1={nx(3)} y1={PY} x2={nx(14)} y2={PY} stroke="#5a6275" strokeWidth={10} strokeLinecap="round" />
          <polygon points={`${PX},${PY + 8} ${PX - 55},${PY + 90} ${PX + 55},${PY + 90}`} fill={VIO} opacity={0.85} />
        </svg>
        <Label x={PX} y={PY + 100} start={0} size={64} color={VIO} weight={900}>8</Label>
        {tok(nx(5), PY - 72, '5', GRN, wd(scene, 1, 'five'))}
        {tok(nx(5), PY - 150, '5', GRN, wd(scene, 1, 'fives'))}
        <Chip x={380} y={420} center start={wd(scene, 1, 'three')} color={AMB} soft size={52}>3 below each</Chip>
        <Chip x={380} y={530} center start={wd(scene, 1, 'six', 0)} color={AMB} size={52}>6 below</Chip>
        {tok(PX, PY - 72, '8', VIO, wd(scene, 2, 'eight'))}
        <Chip x={PX + 6 * U / 2} y={206} center start={wd(scene, 2, 'six')} color={OK} size={52}>6 above</Chip>
        {sixBlocks}
        {tok(nx(9), PY - 72, '9', AMB, one)}
        <Label x={PX - 50} y={312} start={one} size={48} color={AMB}>4th</Label>
        <Label x={PX - 176} y={380} start={five} size={48} color={VIO}>last: at most 5</Label>
        {tok(nx(13), PY - 72, '13', OK, wd(scene, 4, 'thirteen'))}
        <EqSplit x={PX} y={110} center parts={[[T`8 + 5 =`, wd(scene, 4, 'five')], [T`13`, wd(scene, 4, 'thirteen')]]} size={64} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
      <Card x={260} y={250} w={1400} h={330} start={tip} color={VIO} />
      <Label x={960} y={290} start={tip + 4} size={64} weight={900} color={VIO}>Pick it when:</Label>
      <Label x={960} y={390} start={wd(scene, 5, 'small')} size={60}>you like small steps</Label>
      <Label x={960} y={480} start={wd(scene, 5, 'big')} size={60}>more than one big total</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const g = (s: number, t: string, c: string): Tile => tl(f, s, t, c);
  let tiles: Tile[]; let st = 0;
  const flash = (on: boolean) => (on ? RED : undefined);
  if (f < L3) {
    const put = wd(scene, 0, 'put'), e = wd(scene, 0, 'eight'), tie = wd(scene, 1, 'ties');
    const fl = f >= tie;
    tiles = [g(put, '5', flash(fl) ?? GRN), g(put, '5', flash(fl) ?? GRN), g(put, '8', VIO), g(e, '8', flash(fl) ?? AMB), g(wd(scene, 0, 'fourteen'), '14', RED)];
    st = f >= wd(scene, 0, 'fourteen') ? ease(f, wd(scene, 0, 'fourteen'), 20) * 130 : 0;
  } else if (f < L4) {
    const t = wd(scene, 2, 'twenty-two');
    tiles = [g(L3, '5', GRN), g(L3, '5', GRN), g(L3, '8', VIO), Q, g(wd(scene, 2, 'twenty-two'), '22', RED)];
    st = f >= t ? ease(f, t, 20) * 330 : 0;
  } else if (f < L5) {
    const sv = wd(scene, 3, 'seventeen'), th = wd(scene, 3, 'three'), e = wd(scene, 3, 'eight');
    tiles = [g(th, '5', GRN), g(th, '5', GRN), g(th, '5', GRN), g(e, '8', AMB), g(sv, '17', RED)];
    st = f >= sv ? ease(f, sv, 20) * 260 : 0;
  } else if (f < L6) {
    tiles = [{ t: '5', c: GRN }, { t: '5', c: GRN }, { t: '5', c: RED }, { t: '8', c: AMB }, { t: '17', c: RED }];
    st = 260;
  } else {
    const sp = wd(scene, 5, 'splits'), el = wd(scene, 5, 'eleven'), ev = wd(scene, 5, 'evenly'), tie = wd(scene, 5, 'tie');
    const fl = f >= tie;
    tiles = [g(sp, '5', fl ? RED : GRN), g(sp, '5', fl ? RED : GRN), g(sp, '8', VIO), g(el, '11', fl ? RED : AMB), g(ev, '11', fl ? RED : AMB)];
    st = f >= ev ? ease(f, ev, 20) * 100 : 0;
  }
  return (
    <>
      <Tiles tiles={tiles} stretch={st} />
      <Card x={140} y={150} w={1100} h={110} start={0} end={L3} />
      <Label x={180} y={170} start={wd(scene, 0, 'fourteen')} end={L3} size={64} color={RED} weight={900} center={false}>Choice C: 14</Label>
      <Label x={140} y={320} start={wd(scene, 1, 'ties')} end={L3} size={56} color={RED} weight={900} center={false}>two 5s, two 8s: tie ✗</Label>
      <Card x={140} y={150} w={1100} h={110} start={L3} end={L4} />
      <Label x={180} y={170} start={wd(scene, 2, 'twenty-two')} end={L4} size={64} color={RED} weight={900} center={false}>Choice E: 22</Label>
      <EqSplit x={140} y={320} end={L4} parts={[[T`\text{4th} + \text{5th} =`, wd(scene, 2, 'add')], [T`22`, wd(scene, 2, 'twenty-two')]]} size={64} />
      <Label x={140} y={410} start={wd(scene, 2, 'two')} end={L4} size={56} color={RED} weight={900} center={false}>two numbers share 22, not one</Label>
      <Card x={140} y={150} w={1100} h={110} start={L4} end={L6} />
      <Label x={180} y={170} start={wd(scene, 3, 'seventeen')} end={L6} size={64} color={RED} weight={900} center={false}>Choice D: 17</Label>
      <EqSplit x={140} y={320} end={L6} parts={[[T`40 -`, wd(scene, 3, 'forty')], [T`23 =`, wd(scene, 3, 'twenty-three')], [T`17`, wd(scene, 3, 'twenty-three') + 10]]} size={64} />
      <Bracket x1={tileX(FULL, 0, 0)} x2={tileX(FULL, 3, 0) + FULL.w} y={500} start={wd(scene, 3, 'twenty-three')} end={L5} />
      <Label x={(tileX(FULL, 0, 0) + tileX(FULL, 3, 0) + FULL.w) / 2} y={430} start={wd(scene, 3, 'twenty-three')} end={L5} size={56} color={AMB} weight={900}>23</Label>
      <Label x={140} y={410} start={wd(scene, 4, 'five')} end={L6} size={56} color={RED} weight={900} center={false}>the middle is 5, not 8 ✗</Label>
      <Card x={140} y={150} w={1100} h={110} start={L6} />
      <Label x={180} y={170} start={wd(scene, 5, 'eleven')} size={64} color={RED} weight={900} center={false}>Choice A: 11</Label>
      <Label x={140} y={320} start={wd(scene, 5, 'tie')} size={56} color={RED} weight={900} center={false}>two 11s, two 5s: tie ✗</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={170} w={1800} sz={52} m1={wd(scene, 0, 'mean')} m2={wd(scene, 0, 'median')} m3={wd(scene, 1, 'seven')} m4={wd(scene, 1, 'what')} />
    <Chip x={140} y={440} start={wd(scene, 0, 'mean')} color={GRN} size={56}>mean 12</Chip>
    <Chip x={520} y={440} start={wd(scene, 0, 'median')} color={VIO} size={56}>median 11</Chip>
    <Chip x={950} y={440} start={wd(scene, 1, 'seven')} color={AMB} size={56}>only mode 7</Chip>
    <Tiles tiles={[Q, Q, Q, Q, Q]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={150} w={1240} sz={50} />
    <Tiles tiles={[Q, Q, Q, Q, Q]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const el = wd(scene, 2, 'eleven'), so = wd(scene, 2, 'so'), tw = wd(scene, 2, 'twelve'), tie = wd(scene, 2, 'tie');
  const s23 = wd(scene, 4, 'twenty-three');
  const fourth: Tile = f >= tw ? { t: '12', s: tw, c: AMB } : f >= el && f < so ? { t: '11', s: el, c: f >= tie ? RED : VIO } : Q;
  const tiles = [tl(f, wd(scene, 0, 'two'), '7', GRN), tl(f, wd(scene, 0, 'sevens'), '7', GRN), tl(f, wd(scene, 0, 'eleven'), '11', VIO), fourth, f >= s23 ? { t: '23', s: s23, c: OK } : Q];
  const stretch = ease(f, s23, 24) * 220;
  const t35 = wd(scene, 1, 'thirty-five');
  const last = f >= s23;
  return (
    <>
      <Tiles tiles={tiles} stretch={stretch} />
      <EqSplit x={140} y={170} end={L3} parts={[[T`5 \times 12 =`, wd(scene, 0, 'twelves')], [T`60`, wd(scene, 0, 'sixty')]]} size={60} lastColor={OK} />
      <EqSplit x={140} y={250} end={L4} parts={[[T`7 + 7 +`, wd(scene, 1, 'seven', 0)], [T`11 =`, wd(scene, 1, 'eleven')], [T`25`, wd(scene, 1, 'twenty-five')]]} size={60} />
      <EqSplit x={140} y={330} end={L4} parts={[[T`60 - 25 =`, wd(scene, 1, 'leaves')], [T`35`, t35]]} size={60} lastColor={AMB} />
      <Bracket x1={tileX(FULL, 3, 0)} x2={tileX(FULL, 4, 0) + FULL.w} y={500} start={t35} end={L4} />
      <Label x={(tileX(FULL, 3, 0) + tileX(FULL, 4, 0) + FULL.w) / 2} y={430} start={t35} end={L4} size={56} color={AMB} weight={900}>35 together</Label>
      <Label x={140} y={410} start={tie} end={so} size={56} color={RED} weight={900} center={false}>two 11s, two 7s: tie ✗</Label>
      <EqSplit x={140} y={230} parts={[[T`35 -`, wd(scene, 3, 'thirty-five')], [T`12 =`, wd(scene, 3, 'twelve')], [last ? T`23` : T`?`, wd(scene, 3, 'at')]]} size={64} lastColor={last ? OK : VIO} />
      <Win from={s23} to={L6}><Confetti x={1650} y={330} start={s23} seed={23} /></Win>
      <Win from={s23} to={L6}><Badge x={1650} y={400} value="23" start={s23} /></Win>
      <Chime start={lineEnd(scene, 4)} />
      <Chip x={140} y={400} start={wd(scene, 5, 'sixty')} color={OK} soft size={52}>total 60 ✓</Chip>
      <Chip x={600} y={400} start={wd(scene, 5, 'repeats')} color={GRN} soft size={52}>only 7 repeats ✓</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={wd(scene, 0, 'fixed')} end={L2} size={74} weight={900}>Total fixed?</Label>
      <Chip x={960} y={360} center start={wd(scene, 0, 'low')} end={L2} color={GRN} size={62}>keep the others low</Chip>
      <Label x={960} y={250} start={wd(scene, 1, 'mode')} end={L3} size={74} weight={900} color={GRN}>Only mode?</Label>
      <Chip x={960} y={400} center start={wd(scene, 1, 'ties')} end={L3} color={VIO} soft size={62}>no ties allowed</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-forced': Forced,
  'sol1-fourth': Fourth,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): five tiles, the last on a stretched spring. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stretch It', <span key="g" style={{ color: RED }}>How Far?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 700, display: 'flex', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap' }}>
        {[['mean 8', GRN], ['median 8', VIO], ['mode 5', AMB]].map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 14px', fontSize: 48, fontWeight: 800 }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 60, width: 700, height: 130, display: 'flex', alignItems: 'center', gap: 10 }}>
        {['?', '?', '8', '?'].map((t, i) => (
          <div key={i} style={{ width: 90, height: 120, boxSizing: 'border-box', borderRadius: 16, background: i === 2 ? VIO + '22' : '#e8eaf1', border: `6px solid ${i === 2 ? VIO : '#cfd4e2'}`, color: i === 2 ? VIO : C.muted, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
        ))}
        <svg width={170} height={90} style={{ margin: '0 -10px' }}>
          <polyline points="0,45 10,10 35,80 60,10 85,80 110,10 135,80 160,10 170,45" fill="none" stroke={MET} strokeWidth={7} strokeLinejoin="round" />
        </svg>
        <div style={{ width: 90, height: 120, boxSizing: 'border-box', borderRadius: 16, background: '#e8eaf1', border: '6px solid #cfd4e2', color: C.muted, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
