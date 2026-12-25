import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-coffee-f-pair-e-apart';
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
const RT = 'rgba(239, 67, 67, 0.12)';
const DARKG = '#0a9b68';

/** Frame just after most of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + Math.max(10, s.lines[i].frames - 24);
/** `n` evenly spaced frames from a to b (inclusive). */
const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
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
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8 }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

const BigBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 130, width: 300, height: 260, borderRadius: 130, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 110 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- letter tiles ----------
const TS = 120; // tile edge at scale 1
type Kind = 'n' | 'o' | 'r';
const TileBox: React.FC<{ ch: string; kind: Kind; size: number; glow?: number; hot?: boolean }> = ({ ch, kind, size, glow = 0, hot = false }) => {
  const col = kind === 'o' ? VIO : kind === 'r' ? RED : C.ink;
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.7), fontWeight: 900,
      background: kind === 'o' ? VT : kind === 'r' ? RT : '#fff', color: col, border: `${size > 80 ? 5 : 4}px solid ${hot ? AMB : kind === 'n' ? '#333' : col}`, boxShadow: glow > 0 ? `0 0 ${glow}px ${RED}` : hot ? `0 0 22px ${AMB}` : '0 3px 10px rgba(30,40,80,0.12)' }}>
      {ch}
    </div>
  );
};

type KF = number[]; // [frame, x, y, scale]
const posAt = (kf: KF[], f: number, arc: number) => {
  let i = 0;
  while (i < kf.length - 1 && f >= kf[i + 1][0]) i++;
  const a = kf[i];
  if (i >= kf.length - 1) return { x: a[1], y: a[2], s: a[3] };
  const b = kf[i + 1];
  const p = ease(f, a[0], Math.max(1, b[0] - a[0]));
  const moved = a[1] !== b[1] || a[2] !== b[2];
  return { x: a[1] + (b[1] - a[1]) * p, y: a[2] + (b[2] - a[2]) * p - (moved ? arc * Math.sin(Math.PI * p) : 0), s: a[3] + (b[3] - a[3]) * p };
};
/** A tile on keyframes [frame, x, y, scale] (x, y = centre). `kinds` switches colour, `hot` pulses amber from each listed frame, `flash` glows red. */
const Tl: React.FC<{ ch: string; kind?: Kind; kf: KF[]; end?: number; arc?: number; kinds?: [number, Kind][]; hot?: number[]; flash?: number[] }> = ({
  ch, kind = 'n', kf, end = INF, arc = 0, kinds, hot = [], flash = [],
}) => {
  const f = useCurrentFrame();
  if (f < kf[0][0] || f >= end) return null;
  const { x, y, s } = posAt(kf, f, arc);
  const k = kinds ? ([...kinds].reverse().find(([t]) => f >= t)?.[1] ?? kind) : kind;
  const h = hot.some((t) => f >= t && f < t + 26);
  const g = flash.some((t) => f >= t && f < t + 24) ? 22 : 0;
  const size = TS * s;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: ease(f, kf[0][0], 6) * (1 - ease(f, end - 7, 7)), transform: h ? 'scale(1.12)' : undefined }}>
      <TileBox ch={ch} kind={k} size={size} glow={g} hot={h} />
    </div>
  );
};

const PITCH = 134; // tile pitch at scale 1 (tile + gap)
const WORD = 'COFFEE';
const kd = (ch: string): Kind => (ch === 'F' ? 'o' : 'n');
const rx = (j: number, s: number, cx = 960) => cx + (j - 2.5) * PITCH * s;
const L = at;

/** A wide glued block (two letters taped into one piece). */
const Blk: React.FC<{ x: number; y: number; label: string; kind?: Kind; start: number; end?: number; w?: number; s?: number; tape?: boolean }> = ({
  x, y, label, kind = 'o', start, end = INF, w = 254, s = 1, tape = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'r' ? RED : VIO;
  const h = TS * s;
  const ww = w * s;
  return (
    <div style={{ position: 'absolute', left: x - ww / 2, top: y - h / 2, width: ww, height: h, boxSizing: 'border-box', borderRadius: h * 0.18, background: kind === 'r' ? RT : VT, border: `5px solid ${col}`, color: col,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, h * 0.7), fontWeight: 900, letterSpacing: 6, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }}>
      {label}
      {tape && <div style={{ position: 'absolute', left: -10, right: -10, top: -12, height: 22, background: 'rgba(245,159,10,0.6)', transform: 'rotate(-1.5deg)', borderRadius: 4 }} />}
    </div>
  );
};

/** Green link under a pair of touching tiles. */
const Link: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ww = w * ease(f, start, 12);
  return <div style={{ position: 'absolute', left: x - ww / 2, top: y, width: ww, height: 18, borderRadius: 9, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; ok?: boolean }> = ({ x, y, start, end = INF, size = 100, ok = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, textAlign: 'center', lineHeight: 1, fontSize: size, fontWeight: 900, color: ok ? OK : RED, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{ok ? '✓' : '✗'}</div>;
};

// ---------- question card + choice chips ----------
const CH = ['24', '36', '48', '60', '96'];
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      In how many arrangements of the letters in the word COFFEE are {mk(m1, "the two F's next to each other")} but {mk(m2, "the two E's not next to each other")}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#d7dbe6'}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            ({'ABCDE'[i]}) {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.3);
  const b = L(scene, 0, 0.55);
  const XE = [rx(4, 1), rx(5, 1) + 90];
  return (
    <>
      {WORD.split('').map((ch, i) => {
        const kf: KF[] = i >= 4 ? [[0, rx(i, 1), 420, 1], [b, rx(i, 1), 420, 1], [b + 24, XE[i - 4], 420, 1]] : [[0, rx(i, 1), 420, 1]];
        return <Tl key={i} ch={ch} kind={kd(ch)} arc={30} kf={kf} hot={ch === 'F' ? [a] : []} />;
      })}
      <Link x={rx(2.5, 1)} y={500} w={2 * TS + 14} start={a} />
      <Chip x={rx(2.5, 1)} y={560} center start={a} color={OK} size={56}>F's stick</Chip>
      <Chip x={(XE[0] + XE[1]) / 2 + 40} y={660} center start={b} color={RED} size={56}>E's won't</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const m1 = L(scene, 2, 0.35);
  const m2 = L(scene, 2, 0.62);
  const pulses = [0.28, 0.42, 0.56, 0.7, 0.86].map((t) => L(scene, 3, t));
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={0} kf={[[0, rx(i, 1), 420, 1], [26, rx(i, 0.6), 150, 0.6]]} />
      ))}
      <Chip x={1330} y={112} start={L(scene, 1, 0.8)} color={VIO} soft size={50}>6 letters</Chip>
      <QCard y={260} w={1800} sz={54} m1={m1} m2={m2} start={28} />
      <ChoiceRow x={60} y={540} w={1800} size={56} pulses={pulses} start={L(scene, 1, 0)} />
    </>
  );
};

const RuleCards: React.FC<{ a: number; b: number; y?: number; l1: string; l2: string; end?: number }> = ({ a, b, y = 540, l1, l2, end = INF }) => (
  <>
    <Panel x={150} y={y} w={780} h={150} start={a} end={end} color={OK} />
    <Label x={540} y={y + 14} center start={a} end={end} size={64} color={OK} weight={900}>{l1}</Label>
    <Link x={540} y={y + 112} w={300} start={a + 8} end={end} />
    <Panel x={990} y={y} w={780} h={150} start={b} end={end} color={RED} />
    <Label x={1380} y={y + 14} center start={b} end={end} size={64} color={RED} weight={900}>{l2}</Label>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 1);
  const L3 = L(scene, 2);
  const back = L3 - 30;
  // sorted: C, O, FF, EE
  const sx = [420, 580, 810, 944, 1250, 1384];
  const sorted = [L(scene, 0, 0.12), L(scene, 0, 0.3), L(scene, 0, 0.45), L(scene, 0, 0.7)];
  const hotT = [L(scene, 0, 0.14), L(scene, 0, 0.32), L(scene, 0, 0.5), L(scene, 0, 0.74)];
  const grp = [0, 1, 2, 2, 3, 3];
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} arc={50} hot={[hotT[grp[i]]]}
          kf={[[0, rx(i, 1), 330, 1], [sorted[0] - 8, rx(i, 1), 330, 1], [sorted[0] + 20, sx[i], 330, 1], [back, sx[i], 330, 1], [back + 28, rx(i, 1), 330, 1]]} />
      ))}
      <Label x={sx[0]} y={410} start={sorted[0]} end={L2} size={52}>C</Label>
      <Label x={sx[1]} y={410} start={sorted[1]} end={L2} size={52}>O</Label>
      <Label x={(sx[2] + sx[3]) / 2} y={410} start={sorted[2]} end={L2} size={52} color={VIO}>2 F's</Label>
      <Label x={(sx[4] + sx[5]) / 2} y={410} start={sorted[3]} end={L2} size={52} color={C.ink}>2 E's</Label>
      <RuleCards a={L(scene, 1, 0.25)} b={L(scene, 1, 0.6)} l1="F's touch" l2="E's don't touch" />
      <Link x={rx(2.5, 1)} y={410} w={2 * TS + 14} start={L3 + 40} />
      <Cross x={rx(2.5, 1)} y={210} start={L3 + 40} ok size={110} />
      <Cross x={rx(4.5, 1)} y={210} start={L(scene, 2, 0.55)} size={110} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={250} y={470} w={860} size={48} />
    {WORD.split('').map((ch, i) => (
      <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 0.7, 660), 730, 0.7]]} />
    ))}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: glue, then take away ----------
const GY = 380;
// five pieces: C, O, FF, E, E
const P5 = [625, 759, 960, 1161, 1295];
const BX = 260, BW = 1000, BCX = BX + BW / 2; // the "60 rows" box
const Glue: SceneComponent = ({ scene }) => {
  const L1 = L(scene, 1), L2 = L(scene, 2), L5 = L(scene, 5);
  const move = L(scene, 1, 0.12);
  const tape = L(scene, 1, 0.3);
  const xs = [rx(0, 1), rx(1, 1)];
  const sw = L(scene, 4, 0.3);
  const fade = L(scene, 4, 0.75);
  const fac: Part[] = [[T`5`, L(scene, 2, 0.45)], [T`\times 4`, L(scene, 2, 0.55)], [T`\times 3`, L(scene, 2, 0.65)], [T`\times 2`, L(scene, 2, 0.75)], [T`\times 1`, L(scene, 2, 0.85)], [T`= 120`, L(scene, 3, 0.4)]];
  return (
    <>
      <Tl ch="C" arc={30} end={L5} kf={[[0, xs[0], GY, 1], [move, xs[0], GY, 1], [move + 24, P5[0], GY, 1]]} />
      <Tl ch="O" arc={30} end={L5} kf={[[0, xs[1], GY, 1], [move, xs[1], GY, 1], [move + 24, P5[1], GY, 1]]} />
      <Tl ch="F" kind="o" arc={30} end={tape + 6} kf={[[0, rx(2, 1), GY, 1], [move, rx(2, 1), GY, 1], [move + 24, P5[2] - 67, GY, 1]]} />
      <Tl ch="F" kind="o" arc={30} end={tape + 6} kf={[[0, rx(3, 1), GY, 1], [move, rx(3, 1), GY, 1], [move + 24, P5[2] + 67, GY, 1]]} />
      <Blk x={P5[2]} y={GY} label="FF" start={tape} end={L5} />
      <Tl ch="E" arc={30} end={L5} kf={[[0, rx(4, 1), GY, 1], [move, rx(4, 1), GY, 1], [move + 24, P5[3], GY, 1], [sw, P5[3], GY, 1], [sw + 20, P5[4], GY, 1], [sw + 40, P5[4], GY, 1], [sw + 60, P5[3], GY, 1]]}
        kinds={[[sw - 12, 'r'], [fade, 'n']]} />
      <Tl ch="E" arc={30} end={L5} kf={[[0, rx(5, 1), GY, 1], [move, rx(5, 1), GY, 1], [move + 24, P5[4], GY, 1], [sw, P5[4], GY, 1], [sw + 20, P5[3], GY, 1], [sw + 40, P5[3], GY, 1], [sw + 60, P5[4], GY, 1]]}
        kinds={[[sw - 12, 'o'], [fade, 'n']]} />
      <Chip x={960} y={500} center start={L(scene, 1, 0.55)} end={L2} color={VIO} soft size={56}>5 pieces</Chip>
      <Chip x={1150} y={200} start={L(scene, 0, 0.3)} end={L1} color={GRN} size={52}>glue what must touch</Chip>
      <EqSplit x={960} y={560} center size={80} end={L5} parts={fac} lastColor={OK} />
      <Label x={960} y={480} start={L(scene, 4, 0.78)} end={L5} size={60} color={VIO} weight={900}>same row!</Label>
      <Panel x={BX} y={170} w={BW} h={400} start={L5} color={OK} />
      <Label x={BCX} y={195} start={L(scene, 5, 0.55)} size={60} color={OK} weight={900}>60 rows, F's touch</Label>
      <EqSplit x={BCX} y={640} center size={84} parts={[[T`120 \div 2`, L5 + 6], [T`= 60`, L(scene, 5, 0.3)]]} lastColor={OK} />
    </>
  );
};

const RedPart: React.FC<{ start: number; leave?: number; label?: string; value?: string; valueAt?: number }> = ({ start, leave = INF, label = "E's touch too", value, valueAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, leave, 26);
  return (
    <div style={{ position: 'absolute', left: BX + 70 + p * 1000, top: 290, width: 500, height: 230, boxSizing: 'border-box', background: RT, border: `6px solid ${RED}`, borderRadius: 30, opacity: ease(f, start, 8) * (1 - p), transform: `scale(${pop(f, start)})` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED }}>{label}</div>
      {value && f >= valueAt && <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontSize: 84, fontWeight: 900, color: RED, transform: `scale(${pop(f, valueAt)})` }}>{value}</div>}
    </div>
  );
};

const Bad: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 1);
  const RY = 780;
  const glue = L(scene, 1, 0.45);
  const s = 0.75;
  // five pieces C, O, FF, E, E at scale .75, then four: FF, EE, C, O
  const w5 = P5.map((x) => 960 + (x - 960) * s);
  const w4 = [560, 800, 1000, 1140];
  return (
    <>
      <Panel x={BX} y={170} w={BW} h={400} start={0} color={OK} />
      <Label x={BCX} y={195} start={0} size={60} color={OK} weight={900}>60 rows, F's touch</Label>
      <RedPart start={L(scene, 0, 0.35)} value="24" valueAt={L(scene, 3, 0.8)} />
      <Win from={L2} to={glue + 4}>
        <Blk x={w5[2]} y={RY} label="FF" start={0} s={s} />
        <Tl ch="C" kf={[[0, w5[0], RY, s]]} />
        <Tl ch="O" kf={[[0, w5[1], RY, s]]} />
        <Tl ch="E" kf={[[0, w5[3], RY, s]]} hot={[L(scene, 1, 0.25)]} />
        <Tl ch="E" kf={[[0, w5[4], RY, s]]} hot={[L(scene, 1, 0.3)]} />
      </Win>
      <Win from={glue} to={INF}>
        <Blk x={w4[0]} y={RY} label="FF" start={glue} s={s} />
        <Blk x={w4[1]} y={RY} label="EE" kind="r" start={glue} s={s} />
        <Tl ch="C" kf={[[glue, w4[2], RY, s]]} />
        <Tl ch="O" kf={[[glue, w4[3], RY, s]]} />
      </Win>
      <Chip x={1330} y={735} start={L(scene, 2, 0.55)} color={VIO} soft size={52}>4 different pieces</Chip>
      <EqSplit x={BCX} y={620} center size={78} parts={[[T`4`, L(scene, 3, 0.18)], [T`\times 3`, L(scene, 3, 0.3)], [T`\times 2`, L(scene, 3, 0.42)], [T`\times 1`, L(scene, 3, 0.54)], [T`= 24`, L(scene, 3, 0.75)]]} lastColor={RED} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 1);
  const leave = L(scene, 0, 0.5);
  return (
    <>
      <Panel x={BX} y={170} w={BW} h={400} start={0} color={OK} />
      <Label x={BCX} y={195} start={0} size={60} color={OK} weight={900}>60 rows, F's touch</Label>
      <RedPart start={0} leave={leave} value="24" valueAt={0} label="bad rows" />
      <EqSplit x={BCX} y={610} center size={84} parts={[[T`60 - 24 =`, L(scene, 0, 0.1)], [T`36`, L2]]} lastColor={OK} />
      <ChoiceRow x={60} y={735} w={1800} size={52} greenAt={L2 + 6} />
      <Confetti x={1560} y={380} start={L2} seed={36} />
      <BigBadge x={1560} y={380} value="36" start={L2} />
      <Chime start={L2} />
    </>
  );
};

// ---------- solution 2: gaps ----------
const GPX = [687, 1024, 1294]; // FF, C, O at y 450 (gaps of 150)
const GAPX = [485, 889, 1159, 1429];
const TRAY_X = [1650, 1760];
const TRAY_Y = 205;
const Tray: React.FC<{ start: number; end?: number; label?: string }> = ({ start, end = INF, label = "E's wait" }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1580, top: 150, width: 300, height: 190, boxSizing: 'border-box', border: `5px dashed ${VIO}`, borderRadius: 26, background: 'rgba(123,97,255,0.06)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 48, fontWeight: 800, color: VIO }}>{label}</div>
    </div>
  );
};
const Arrow: React.FC<{ x: number; top: number; start: number; end?: number; color?: string; ring?: boolean }> = ({ x, top, start, end = INF, color = GRN, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 40, top, width: 80, height: 100, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - Math.min(1, p)) * -30}px)` }}>
      <svg width={80} height={100} viewBox="0 0 80 100"><path d="M28 0 H52 V52 H72 L40 98 L8 52 H28 Z" fill={color} /></svg>
      {ring && <div style={{ position: 'absolute', left: -16, top: -14, width: 112, height: 128, borderRadius: 999, border: `5px dashed ${color}`, boxSizing: 'border-box' }} />}
    </div>
  );
};

const Gaps: SceneComponent = ({ scene }) => {
  const L3 = L(scene, 3);
  const Y = 450;
  const reg = L(scene, 0, 0.2);
  const lift = L(scene, 0, 0.5);
  // inner gaps first, then the two ends
  const ar = [L(scene, 2, 0.15), L(scene, 2, 0.28), L(scene, 2, 0.45), L(scene, 2, 0.55)];
  const arrowAt = [ar[2], ar[0], ar[1], ar[3]];
  const d1 = L(scene, 3, 0.3), d2 = L(scene, 3, 0.5);
  return (
    <>
      <Tl ch="C" arc={40} kf={[[0, rx(0, 1), Y, 1], [reg, rx(0, 1), Y, 1], [reg + 26, GPX[1], Y, 1]]} hot={[L(scene, 3, 0.75)]} />
      <Tl ch="O" arc={40} kf={[[0, rx(1, 1), Y, 1], [reg, rx(1, 1), Y, 1], [reg + 26, GPX[2], Y, 1]]} />
      <Tl ch="F" kind="o" arc={40} end={reg + 40} kf={[[0, rx(2, 1), Y, 1], [reg, rx(2, 1), Y, 1], [reg + 26, GPX[0] - 67, Y, 1]]} />
      <Tl ch="F" kind="o" arc={40} end={reg + 40} kf={[[0, rx(3, 1), Y, 1], [reg, rx(3, 1), Y, 1], [reg + 26, GPX[0] + 67, Y, 1]]} />
      <Blk x={GPX[0]} y={Y} label="FF" start={reg + 36} />
      <Tl ch="E" arc={70} kf={[[0, rx(4, 1), Y, 1], [lift, rx(4, 1), Y, 1], [lift + 28, TRAY_X[0], TRAY_Y, 0.6], [d1, TRAY_X[0], TRAY_Y, 0.6], [d1 + 26, GAPX[0], Y, 1]]} />
      <Tl ch="E" arc={70} kf={[[0, rx(5, 1), Y, 1], [lift, rx(5, 1), Y, 1], [lift + 28, TRAY_X[1], TRAY_Y, 0.6], [d2, TRAY_X[1], TRAY_Y, 0.6], [d2 + 26, GAPX[2], Y, 1]]} />
      <Tray start={lift + 20} end={d2 + 20} />
      <EqSplit x={960} y={640} center size={84} parts={[[T`3`, L(scene, 1, 0.62)], [T`\times 2`, L(scene, 1, 0.72)], [T`\times 1`, L(scene, 1, 0.82)], [T`= 6`, L(scene, 1, 0.92)]]} lastColor={OK} />
      {GAPX.map((x, g) => (
        <Arrow key={g} x={x} top={285} start={arrowAt[g]} end={L(scene, 3, 0.3)} ring={g === 0 || g === 3} color={g === 0 || g === 3 ? DARKG : GRN} />
      ))}
      <Chip x={1560} y={560} center start={ar[3] + 20} end={L3} color={GRN} soft size={60}>4 spots</Chip>
      <Label x={960} y={545} start={L(scene, 3, 0.7)} size={60} color={OK} weight={900}>a piece in between!</Label>
    </>
  );
};

const Total2: SceneComponent = ({ scene }) => {
  const L3 = L(scene, 2);
  return (
    <>
      <EqSplit x={800} y={200} center size={84} end={L3} parts={[[T`4`, L(scene, 0, 0.1)], [T`\times 3`, L(scene, 0, 0.27)], [T`= 12`, L(scene, 0, 0.44)]]} />
      <Label x={1060} y={225} start={L(scene, 0, 0.1)} end={L3} size={48} color={C.muted} center={false}>4 spots, then 3</Label>
      <EqSplit x={800} y={330} center size={84} end={L3} parts={[[T`12 \div 2`, L(scene, 0, 0.62)], [T`= 6`, L(scene, 0, 0.85)]]} />
      <Label x={1060} y={355} start={L(scene, 0, 0.62)} end={L3} size={48} color={AMB} center={false}>E's match</Label>
      <EqSplit x={960} y={520} center size={96} parts={[[T`6`, L(scene, 1, 0.12)], [T`\times 6`, L(scene, 1, 0.45)], [T`= 36`, L(scene, 1, 0.8)]]} lastColor={OK} />
      <Label x={960} y={650} start={L(scene, 1, 0.12)} size={52} color={C.muted}>6 rows, 6 ways for the E's</Label>
      <Panel x={360} y={240} w={1040} h={220} start={L3} color={VIO} />
      <Label x={880} y={265} start={L3} size={56} color={VIO} weight={900}>Use the gaps when</Label>
      <Label x={880} y={345} start={L(scene, 2, 0.5)} size={56} weight={900}>some letters must stay apart</Label>
      <Confetti x={1560} y={470} start={L(scene, 1, 0.8)} seed={7} />
      <BigBadge x={1600} y={480} value="36" start={L(scene, 1, 0.8)} />
      <Chime start={lineEnd(scene, 1) - 20} />
    </>
  );
};

// ---------- traps ----------
const CARD = { x: 300, y: 170, w: 1320, h: 560 };
const TrapHead: React.FC<{ letter: string; value: string; start: number; strike?: number }> = ({ letter, value, start, strike = INF }) => (
  <Chip x={960} y={CARD.y + 24} center start={start} color={RED} size={64} strike={strike}>({letter}) {value}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => L(scene, i));
  const cx = 960;
  return (
    <>
      {/* D 60 */}
      <Win from={L1} to={L2}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L1} />
        <TrapHead letter="D" value="60" start={L1 + 4} />
        <Label x={cx} y={CARD.y + 135} start={L(scene, 0, 0.3)} size={60}>F's glued: 60 rows</Label>
        <Blk x={cx - 330} y={CARD.y + 370} label="FF" start={L(scene, 0, 0.3)} s={0.9} />
        <Tl ch="E" kf={[[L(scene, 0, 0.5), cx + 120, CARD.y + 370, 0.9]]} />
        <Tl ch="E" kf={[[L(scene, 0, 0.5), cx + 235, CARD.y + 370, 0.9]]} />
        <Cross x={cx + 178} y={CARD.y + 262} start={L(scene, 0, 0.7)} size={90} />
        <Label x={cx} y={CARD.y + 455} start={L(scene, 0, 0.7)} size={56} color={RED} weight={900}>E rule forgotten</Label>
      </Win>
      {/* A 24 */}
      <Win from={L2} to={L3}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L2} />
        <TrapHead letter="A" value="24" start={L2 + 4} />
        <Label x={cx} y={CARD.y + 160} start={L(scene, 1, 0.3)} size={60}>24 = rows where E's DO touch</Label>
        <Blk x={cx - 330} y={CARD.y + 340} label="FF" start={L(scene, 1, 0.3)} s={0.9} />
        <Blk x={cx} y={CARD.y + 340} label="EE" kind="r" start={L(scene, 1, 0.3)} s={0.9} />
        <Tl ch="C" kf={[[L(scene, 1, 0.3), cx + 220, CARD.y + 340, 0.9]]} />
        <Tl ch="O" kf={[[L(scene, 1, 0.3), cx + 340, CARD.y + 340, 0.9]]} />
        <Label x={cx} y={CARD.y + 450} start={L(scene, 1, 0.6)} size={56} color={RED} weight={900}>These are the ones to take away</Label>
      </Win>
      {/* C 48 */}
      <Win from={L3} to={L5}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L3} />
        <TrapHead letter="C" value="48" start={L3 + 4} />
        <EqSplit x={cx} y={CARD.y + 130} center size={72} parts={[[T`24 \div 2`, L(scene, 2, 0.3)], [T`= 12`, L(scene, 2, 0.5)]]} lastColor={RED} />
        <EqSplit x={cx} y={CARD.y + 235} center size={72} parts={[[T`60 - 12`, L(scene, 2, 0.7)], [T`= 48`, L(scene, 2, 0.9)]]} lastColor={RED} />
        <Blk x={cx - 380} y={CARD.y + 410} label="FF" start={L4} s={0.9} />
        <Blk x={cx - 100} y={CARD.y + 410} label="EE" kind="r" start={L4} s={0.9} />
        <Tl ch="C" kf={[[L4, cx + 140, CARD.y + 410, 0.9]]} />
        <Tl ch="O" kf={[[L4, cx + 270, CARD.y + 410, 0.9]]} />
        <Label x={cx} y={CARD.y + 480} start={L(scene, 3, 0.35)} size={50} color={OK} weight={900}>4 different pieces: nothing to halve</Label>
      </Win>
      {/* E 96 */}
      <Win from={L5} to={INF}>
        <Panel x={CARD.x} y={CARD.y} w={CARD.w} h={CARD.h} start={L5} />
        <TrapHead letter="E" value="96" start={L5 + 4} strike={L6 + 10} />
        <EqSplit x={cx} y={CARD.y + 160} center size={84} parts={[[T`120 - 24`, L(scene, 4, 0.5)], [T`= 96`, L(scene, 5, 0.1)]]} lastColor={RED} />
        <Label x={cx} y={CARD.y + 310} start={L(scene, 5, 0.45)} size={60} color={OK} weight={900}>The E's look alike: halve first</Label>
        <EqSplit x={cx} y={CARD.y + 410} center size={72} parts={[[T`120 \div 2 = 60`, L(scene, 5, 0.6)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const BAL = 'BALLOON';
const vx = (j: number, s: number, cx = 960) => cx + (j - 3) * PITCH * s;
const vkd = (ch: string): Kind => (ch === 'L' ? 'o' : 'n');
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {BAL.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={vkd(ch)} arc={50} kf={[[L(scene, 0, 0.35), vx(j, 1), 360, 1]]} />
    ))}
    <Chip x={960} y={470} center start={L(scene, 0, 0.55)} color={VIO} soft size={56}>7 letters</Chip>
    <RuleCards a={L(scene, 1, 0.3)} b={L(scene, 1, 0.6)} y={600} l1="L's touch" l2="O's don't touch" />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    {BAL.split('').map((ch, j) => (
      <Tl key={j} ch={ch} kind={vkd(ch)} kf={[[0, vx(j, 0.9, 640), 330, 0.9]]} />
    ))}
    <Label x={640} y={470} start={0} size={56} color={OK} weight={900}>L's touch</Label>
    <Label x={640} y={550} start={0} size={56} color={RED} weight={900}>O's don't touch</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const rowX = (n: number) => { const left = 960 - (254 + n * 120 + n * 14) / 2; const xs: number[] = [left + 127]; let r = left + 254; for (let k = 0; k < n; k++) { xs.push(r + 14 + 60); r += 134; } return xs; };
const VarAnswer: SceneComponent = ({ scene }) => {
  const [L3, L4, L5] = [2, 3, 4].map((i) => L(scene, i));
  const Y = 380;
  const p6 = rowX(5); // LL, B, A, N, O, O
  const p5 = [625, 893, 1094, 1228, 1362]; // LL, OO, B, A, N
  const mg = L(scene, 2, 0.12);
  return (
    <>
      <Win from={0} to={mg + 4}>
        <Blk x={p6[0]} y={Y} label="LL" start={L(scene, 0, 0.15)} />
        {['B', 'A', 'N'].map((c, k) => <Tl key={c} ch={c} kf={[[L(scene, 0, 0.3 + 0.08 * k), p6[k + 1], Y, 1]]} />)}
        <Tl ch="O" kf={[[L(scene, 0, 0.55), p6[4], Y, 1]]} />
        <Tl ch="O" kf={[[L(scene, 0, 0.6), p6[5], Y, 1]]} />
      </Win>
      <Win from={mg} to={INF}>
        <Blk x={p5[0]} y={Y} label="LL" start={mg} tape={false} />
        <Blk x={p5[1]} y={Y} label="OO" kind="r" start={mg} />
        {['B', 'A', 'N'].map((c, k) => <Tl key={c} ch={c} kf={[[mg, p5[k + 2], Y, 1]]} />)}
      </Win>
      <Chip x={1480} y={170} start={L(scene, 0, 0.5)} end={L(scene, 1)} color={VIO} soft size={52}>6 pieces</Chip>
      <EqSplit x={960} y={520} center size={72} end={L3}
        parts={[[T`6`, L(scene, 1, 0.02)], [T`\times 5`, L(scene, 1, 0.12)], [T`\times 4`, L(scene, 1, 0.2)], [T`\times 3`, L(scene, 1, 0.25)], [T`\times 2`, L(scene, 1, 0.3)], [T`\times 1`, L(scene, 1, 0.35)], [T`= 720`, L(scene, 1, 0.5)]]} />
      <EqSplit x={960} y={640} center size={80} end={L3} parts={[[T`720 \div 2`, L(scene, 1, 0.64)], [T`= 360`, L(scene, 1, 0.85)]]} lastColor={OK} />
      <Label x={960} y={520} start={L3} end={L4} size={56} color={VIO} weight={900}>5 different pieces</Label>
      <EqSplit x={960} y={620} center size={90} end={L4} parts={[[T`120`, L(scene, 2, 0.5)]]} lastColor={RED} />
      <Label x={1200} y={640} start={L(scene, 2, 0.5)} end={L4} size={50} color={RED} center={false}>bad rows</Label>
      <EqSplit x={960} y={560} center size={90} parts={[[T`360 - 120 =`, L4 + 4]]} end={L5} />
      <EqSplit x={960} y={560} center size={96} parts={[[T`360 - 120 =`, L5 - 1], [T`240`, L5 + 4]]} lastColor={OK} />
      <Confetti x={1560} y={560} start={L5} seed={24} />
      <BigBadge x={1600} y={560} value="240" start={L5} />
      <Chime start={L5 + 2} />
    </>
  );
};

// ---------- recap ----------
const BadBit: React.FC<{ start: number; leave: number }> = ({ start, leave }) => {
  const f = useCurrentFrame();
  const p = ease(f, leave, 26);
  return (
    <div style={{ position: 'absolute', left: BX + 300 + p * 800, top: 560, width: 360, height: 150, boxSizing: 'border-box', background: RT, border: `6px solid ${RED}`, borderRadius: 26, opacity: ease(f, start, 8) * (1 - p * 0.15), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED }}>
      E's touch
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 1), L3 = L(scene, 2);
  const Y = 330;
  const tape = L(scene, 0, 0.4);
  return (
    <>
      <Label x={960} y={150} start={0} size={72} weight={900} end={L3}>Glue the pair that touches</Label>
      <Win from={0} to={L3}>
        {WORD.split('').map((ch, i) => (ch === 'F' || ch === 'E' ? null : <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 1), Y, 1]]} />))}
        {[2, 3].map((i) => <Tl key={i} ch="F" kind="o" end={tape + 6} kf={[[0, rx(i, 1), Y, 1]]} />)}
        {[4, 5].map((i) => <Tl key={i} ch="E" kind="r" end={L(scene, 1, 0.25) + 6} kf={[[0, rx(i, 1), Y, 1]]} />)}
        <Blk x={rx(4.5, 1)} y={Y} label="EE" kind="r" start={L(scene, 1, 0.25)} />
        <Blk x={rx(2.5, 1)} y={Y} label="FF" start={tape} />
      </Win>
      <Panel x={BX + 260} y={480} w={BW - 260} h={260} start={L2} end={L3} color={OK} />
      <Label x={BX + 260 + (BW - 260) / 2} y={495} start={L2} end={L3} size={52} color={OK} weight={900}>60 rows, F's touch</Label>
      <Win from={L2} to={L3}>
        <BadBit start={L2} leave={L(scene, 1, 0.55)} />
      </Win>
      <SignOff start={L(scene, 2, 0.1)} text="Enjoy the puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-glue': Glue,
  'sol1-bad': Bad,
  'sol1-total': Total,
  'sol2-gaps': Gaps,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): COFFEE tiles, a green link on FF, a red zigzag between the E's.
export const Thumb: React.FC = () => {
  const S = 98, G = 10;
  const tile = (ch: string, k: number) => <TileBox key={k} ch={ch} kind={kd(ch)} size={S} />;
  const gapX = 5 * (S + G) - G / 2; // between the two E's
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Stick or', <span key="s" style={{ color: RED }}>Split?</span>]}>
      <div style={{ position: 'relative', width: 6 * S + 5 * G, height: S + 60 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, display: 'flex', gap: G }}>{WORD.split('').map((c, k) => tile(c, k))}</div>
        <div style={{ position: 'absolute', left: 2 * (S + G), top: S + 16, width: 2 * S + G, height: 20, borderRadius: 10, background: OK }} />
        <svg width={70} height={S + 30} style={{ position: 'absolute', left: gapX - 35, top: -15 }} viewBox="0 0 70 128">
          <polyline points="35,0 55,24 15,48 55,72 15,96 35,128" fill="none" stroke={RED} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
