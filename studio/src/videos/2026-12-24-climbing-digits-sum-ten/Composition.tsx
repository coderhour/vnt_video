import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-climbing-digits-sum-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const TEAL = C.primary;
const RED = C.red;

// ---------- building blocks ----------
const At: React.FC<{ x: number; y: number; s: number; e?: number; center?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e = INF, center = false, w, style, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const p = ease(f, s, 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 12}px)`, opacity: p * (1 - ease(f, e - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', fontSize: 52, fontWeight: 800, color: C.ink, lineHeight: 1.2, ...style }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- number cards: each digit is a bar as tall as the digit, side by side like a staircase ----------
const GAP = 6, PAD = 24, NUMH = 52;
const cw = (d: string, bw: number) => d.length * (bw + GAP) + PAD;
const ch = (u: number) => 9 * u + NUMH + 28;

type CardP = {
  d: string; x: number; y: number; start?: number; end?: number; u?: number; bw?: number;
  rise?: number; // bars grow one by one, `rise` frames apart
  red?: number[]; // bar indexes drawn red
  dimAt?: number; dashed?: boolean; border?: string;
  to?: [number, number]; mvAt?: number; // slides to `to` from `mvAt`
  grow?: number; // last bar grows by one (1234 -> 1235) from this frame
  hot?: number; // green border from this frame
};
const NumCard: React.FC<CardP> = ({ d, x, y, start = 0, end = INF, u = 16, bw = 56, rise = 0, red = [], dimAt = INF, dashed = false, border, to, mvAt = INF, grow = INF, hot = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = to ? ease(f, mvAt, 22) : 0;
  const px = to ? x + (to[0] - x) * m : x;
  const py = to ? y + (to[1] - y) * m - 40 * Math.sin(Math.PI * m) : y;
  const g = ease(f, grow, 18);
  const H = ch(u);
  const dim = 1 - 0.7 * ease(f, dimAt, 8);
  const hh = ease(f, hot, 8);
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: cw(d, bw), height: H, boxSizing: 'border-box', borderRadius: 22, background: '#fff',
      border: `5px ${dashed ? 'dashed' : 'solid'} ${hh > 0.5 ? OK : border ?? '#cfd4e2'}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${Math.min(1.04, 0.9 + 0.1 * pop(f, start))})` }}>
      {d.split('').map((c, i) => {
        const last = i === d.length - 1;
        const n = Number(c) || 0;
        const val = last && grow < INF ? n + g : n;
        const rs = start + i * rise;
        const k = rise ? ease(f, rs, 18) : 1;
        const isRed = red.includes(i);
        return (
          <div key={i} style={{ position: 'absolute', left: 10 + i * (bw + GAP), bottom: NUMH + 4, width: bw, height: val * u * k, borderRadius: '8px 8px 0 0', background: isRed ? RED : TEAL }}>
            {u >= 999 && <div style={{ position: 'absolute', top: 6, width: '100%', textAlign: 'center', color: '#fff', fontSize: 40, fontWeight: 900, opacity: k }}>{c}</div>}
          </div>
        );
      })}
      {d.split('').map((c, i) => {
        const last = i === d.length - 1;
        const sw = last && grow < INF && f >= grow + 9;
        return (
          <div key={i} style={{ position: 'absolute', left: 10 + i * (bw + GAP), bottom: 2, width: bw, height: NUMH, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: `${NUMH}px`, color: red.includes(i) ? RED : sw ? OK : C.ink, opacity: rise ? ease(f, start + i * rise + 10, 8) : 1 }}>
            {sw ? Number(c) + 1 : c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choice row ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; start?: number; variant?: boolean }> = ({ x, y, w, sz, m1 = INF, m2 = INF, start = 0, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {variant ? (
        <>How many positive whole numbers have strictly increasing digits that add up to 11?</>
      ) : (
        <>How many positive whole numbers have digits that {mk(m1, 'strictly increase')} from left to right and {mk(m2, 'add up to 10')}?</>
      )}
    </div>
  );
};
const CHOICES = ['4', '8', '9', '10', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mkS = (scene: Scene) => (i: number, t = 0) => at(scene, i, t);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  return (
    <>
      <NumCard d="127" x={700} y={100} u={46} bw={140} start={6} rise={22} />
      <At x={960} y={700} center s={a(0, 0.62)} style={{ fontSize: 84, fontWeight: 900 }}>1 + 2 + 7 = <span style={{ color: OK }}>10</span></At>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const pulses = [0.25, 0.4, 0.55, 0.7, 0.85].map((t) => a(3, t));
  return (
    <>
      <Chip x={60} y={275} start={0} color={TEAL} soft size={48}>AMC 8-style</Chip>
      <QCard x={60} y={380} w={1800} sz={56} start={0} m1={a(2, 0.3)} m2={a(2, 0.65)} />
      <ChoiceRow x={330} y={620} size={54} start={a(1, 0.8)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const L1 = a(1), L2 = a(2);
  return (
    <>
      <QCard x={60} y={125} w={1800} sz={46} />
      <ChoiceRow x={60} y={290} size={44} />
      <NumCard d="127" x={100} y={400} u={20} />
      {[0, 1].map((i) => (
        <At key={i} x={115 + i * 50} y={500 - i * 25} s={a(0, 0.5 + i * 0.2)} e={L2} style={{ fontSize: 54, color: VIO, fontWeight: 900 }}>↗</At>
      ))}
      <At x={340} y={460} s={L1 + 20} style={{ color: OK, fontSize: 64, fontWeight: 900 }}>127 ✓</At>
      <NumCard d="118" x={700} y={400} u={20} start={a(1, 0.3)} red={[0, 1]} />
      <At x={980} y={470} s={a(1, 0.3) + 10} style={{ fontSize: 56 }}>1 + 1 + 8 = 10</At>
      <At x={980} y={560} s={a(1, 0.6)} style={{ fontSize: 52, color: RED }}>the 1 repeats</At>
      <Strike x={705} y={625} w={120} start={a(1, 0.6)} />
      <Win from={L2} to={INF}>
        {[2, 3, 4, 5].map((n, i) => (
          <NumCard key={n} d={'?'.repeat(n)} x={100 + [0, 200, 480, 800][i]} y={700} u={0} bw={50} dashed start={L2 + i * 8} />
        ))}
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Short: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const L1 = a(1), L2 = a(2), L3 = a(3), L4 = a(4);
  const two = [19, 28, 37, 46];
  return (
    <>
      <Chip x={100} y={150} start={a(0, 0.5)} color={VIO} soft size={50}>1 digit</Chip>
      <Chip x={560} y={150} start={a(0, 0.7)} color={VIO} soft size={50}>2 digits</Chip>
      <Win from={L1} to={L2}>
        <NumCard d="019" x={560} y={560} red={[0]} />
        <Strike x={575} y={745} w={50} start={L1 + 30} />
        <At x={830} y={640} s={L1 + 40} style={{ color: RED }}>no 0 in front</At>
      </Win>
      <At x={100} y={300} s={L2 + 20} style={{ fontSize: 60, fontWeight: 900 }}>9 &lt; 10</At>
      <At x={100} y={400} s={L2 + 60} style={{ fontSize: 48, color: C.muted }}>none</At>
      {two.map((n, i) => <NumCard key={n} d={String(n)} x={560 + i * 180} y={270} start={a(3, 0.15 + i * 0.2)} />)}
      <NumCard d="55" x={1300} y={270} start={L4 + 10} red={[0, 1]} dimAt={L4 + 30} />
      <At x={1300} y={520} s={L4 + 30} style={{ color: RED, fontSize: 48 }}>= doesn't climb</At>
      <Chip x={1450} y={150} start={a(4, 0.75)} color={OK} size={50}>2 digits: 4</Chip>
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const L2 = a(2), L3 = a(3);
  return (
    <>
      <Chip x={60} y={140} start={0} color={VIO} soft size={50}>3 digits</Chip>
      <At x={60} y={250} s={a(0, 0.1)} style={{ fontSize: 56 }}>1 + _ + _ : 9 left</At>
      {[127, 136, 145].map((n, i) => <NumCard key={n} d={String(n)} x={780 + i * 240} y={210} start={a(1, 0.45 + i * 0.2)} />)}
      <At x={60} y={500} s={L2 + 5} style={{ fontSize: 56 }}>2 + _ + _ : 8 left</At>
      <NumCard d="235" x={780} y={470} start={a(2, 0.6)} />
      <Win from={L3} to={INF}>
        <At x={1100} y={500} s={L3 + 10} style={{ color: RED, fontSize: 60, fontWeight: 900 }}>3 + 4 + 5 = 12 ✗</At>
        <Chip x={1100} y={600} start={a(3, 0.8)} color={OK} size={50}>3 digits: 4</Chip>
      </Win>
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const L1 = a(1), L2 = a(2), L3 = a(3);
  const gp = a(3, 0.7);
  return (
    <>
      <Chip x={60} y={140} start={0} color={VIO} soft size={50}>4 digits</Chip>
      <NumCard d="1234" x={100} y={260} start={a(0, 0.4)} />
      <At x={100} y={500} s={a(0, 0.9)} style={{ fontSize: 52 }}>1 + 2 + 3 + 4 = 10</At>
      <Chip x={460} y={350} start={a(0, 0.8)} color={OK} size={50}>4 digits: 1</Chip>
      <At x={760} y={230} s={L1 + 25} style={{ color: RED, fontSize: 60, fontWeight: 900 }}>1 + 2 + 3 + 4 + 5 = 15 ✗</At>
      <At x={760} y={400} s={L2 + 5} style={{ fontSize: 76, fontWeight: 900 }}>4 + 4 + 1 = <Reveal at={gp} t="9 numbers" /></At>
      <ChoiceRow x={330} y={640} size={54} greenAt={gp} start={5} />
      <Confetti x={1600} y={640} start={gp} seed={3} />
      <Chime start={gp} />
    </>
  );
};

// ---------- solution 2 ----------
const ALL = [19, 28, 37, 46, 127, 136, 145, 235, 1234];
const U2 = 8, BW2 = 44;
const slot = (() => {
  let x = 100;
  return ALL.map((n) => { const p = x; x += cw(String(n), BW2) + 20; return p; });
})();
const dest: Record<number, [number, number]> = {};
{
  let x = 100;
  [19, 127, 136, 145, 1234].forEach((n) => { dest[n] = [x, 130]; x += cw(String(n), BW2) + 20; });
  dest[28] = [100, 305]; dest[235] = [100 + cw('28', BW2) + 20, 305];
  dest[37] = [100, 480]; dest[46] = [100 + cw('37', BW2) + 200, 480];
}
const Sol2: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const when: Record<number, number> = { 19: a(1, 0.3), 127: a(1, 0.45), 136: a(1, 0.6), 145: a(1, 0.75), 1234: a(1, 0.88), 28: a(2, 0.4), 235: a(2, 0.7), 37: a(3, 0.25), 46: a(3, 0.75) };
  const L4 = a(4), L5 = a(5), L6 = a(6);
  return (
    <>
      {ALL.map((n, i) => (
        <NumCard key={n} d={String(n)} x={slot[i]} y={650} u={U2} bw={BW2} start={a(0, 0.1 + i * 0.07)} to={dest[n]} mvAt={when[n]} />
      ))}
      <Chip x={1100} y={150} start={a(1, 0.92)} color={TEAL} soft size={48}>first digit 1: 5</Chip>
      <Chip x={1100} y={325} start={a(2, 0.9)} color={TEAL} soft size={48}>first digit 2: 2</Chip>
      <Chip x={1100} y={500} start={a(3, 0.9)} color={TEAL} soft size={48}>3 and 4: 1 each</Chip>
      <Win from={L4} to={L5}>
        <At x={1100} y={640} s={L4 + 10} style={{ color: RED, fontSize: 60, fontWeight: 900 }}>5 + 6 = 11 ✗</At>
      </Win>
      <Win from={L5} to={INF}>
        <At x={1100} y={640} s={L5 + 10} style={{ color: OK, fontSize: 60, fontWeight: 900 }}>5 + 2 + 1 + 1 = 9</At>
      </Win>
      <Win from={L6} to={INF}>
        <At x={1100} y={720} s={L6 + 10} w={760} style={{ fontSize: 46, color: VIO, fontWeight: 800 }}>Two sorts, same total: a good sign</At>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ s: number; e: number; letter: string; v: string; children: React.ReactNode }> = ({ s, e, letter, v, children }) => (
  <Win from={s} to={e}>
    <Chip x={100} y={140} start={s} color={RED} size={60}>{letter}  {v}</Chip>
    {children}
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const L = [0, 1, 2, 3].map((i) => a(i));
  const row = (list: number[], from: number, y: number, extra: Partial<CardP> = {}) => {
    let x = 100;
    return list.map((n) => { const p = x; x += cw(String(n), BW2) + 20; return <NumCard key={n} d={String(n)} x={p} y={y} u={U2} bw={BW2} start={from + 10} {...extra} />; });
  };
  const nine = [19, 28, 37, 46, 127, 136, 145, 235, 1234];
  return (
    <>
      <Trap s={L[0]} e={L[1]} letter="A" v="4">
        {row([19, 28, 37, 46], L[0], 330)}
        <At x={100} y={560} s={L[0] + 40} style={{ color: RED, fontSize: 54 }}>only the 2-digit numbers</At>
      </Trap>
      <Trap s={L[1]} e={L[2]} letter="B" v="8">
        {row(nine.slice(0, 8), L[1], 330)}
        <NumCard d="1234" x={100} y={560} u={U2} bw={BW2} start={L[1] + 50} dashed border={RED} />
        <At x={400} y={620} s={L[1] + 60} style={{ color: RED, fontSize: 54 }}>1234 left out</At>
      </Trap>
      <Trap s={L[2]} e={L[3]} letter="D" v="10">
        {row(nine, L[2], 330)}
        <NumCard d="55" x={100} y={560} u={U2} bw={BW2} start={L[2] + 80} red={[0, 1]} />
        <At x={300} y={610} s={L[2] + 90} style={{ color: RED, fontSize: 54 }}>55 let in: equal digits don't climb</At>
      </Trap>
      <Win from={L[3]} to={INF}>
        <Chip x={100} y={140} start={L[3]} color={RED} size={60}>E  12</Chip>
        {row(nine, L[3], 330)}
        {[0, 1, 2].map((i) => <NumCard key={i} d="?" x={100 + i * 150} y={560} u={U2} bw={44} dashed border={RED} start={L[3] + 70 + i * 6} />)}
        <At x={600} y={610} s={L[3] + 90} style={{ color: RED, fontSize: 54 }}>3 more? Both sorts say no</At>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  return (
    <>
      <Chip x={60} y={175} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <QCard x={60} y={380} w={1800} sz={56} variant start={a(0, 0.15)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={TEAL} size={52}>Your turn!</Chip>
    <QCard x={60} y={250} w={1240} sz={52} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  const L3 = a(3), L4 = a(4), L5 = a(5), L6 = a(6);
  const row = (list: number[], from: number, y: number, x0 = 100, step = 0.2) => {
    let x = x0;
    return list.map((n, i) => { const p = x; x += cw(String(n), BW2) + 20; return <NumCard key={n} d={String(n)} x={p} y={y} u={10} bw={BW2} start={from + i * 14 + 6} />; });
  };
  return (
    <>
      {row([29, 38, 47, 56], a(0, 0.3), 130)}
      {row([128, 137, 146], a(1, 0.3), 330)}
      {row([236, 245], a(2, 0.2), 330, 100 + 3 * (cw('128', BW2) + 20))}
      <NumCard d="1234" x={100} y={530} u={10} bw={BW2} start={a(3, 0.05)} grow={a(3, 0.5)} />
      <Chip x={1200} y={150} start={a(0, 0.9)} color={TEAL} soft size={48}>2 digits: 4</Chip>
      <Chip x={1200} y={350} start={a(2, 0.9)} color={TEAL} soft size={48}>3 digits: 5</Chip>
      <Chip x={1200} y={550} start={a(3, 0.9)} color={TEAL} soft size={48}>4 digits: 1</Chip>
      <Win from={a(2, 0.7)} to={a(3)}>
        <At x={420} y={560} s={a(2, 0.7)} style={{ color: RED, fontSize: 54, fontWeight: 900 }}>3 + 4 + 5 = 12 ✗</At>
      </Win>
      <At x={420} y={560} s={a(3, 0.5)} style={{ fontSize: 48, color: VIO }}>only the last bar grows</At>
      <Win from={L4} to={INF}>
        <At x={420} y={640} s={L4 + 5} style={{ color: RED, fontSize: 54, fontWeight: 900 }}>5 digits: 15 or more ✗</At>
      </Win>
      <At x={100} y={730} s={L5 + 5} style={{ fontSize: 76, fontWeight: 900 }}>4 + 5 + 1 = {f10(L6)}</At>
      <Confetti x={1500} y={700} start={L6} seed={11} />
      <Chime start={a(6, 0.8)} />
    </>
  );
};
const f10 = (g: number) => <Reveal at={g} />;
const Reveal: React.FC<{ at: number; t?: string }> = ({ at: s, t = '10 numbers' }) => {
  const f = useCurrentFrame();
  return f >= s ? <span style={{ color: OK, display: 'inline-block', transformOrigin: '0 50%', transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{t}</span> : <span>?</span>;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = mkS(scene);
  return (
    <>
      <NumCard d="127" x={160} y={200} u={32} bw={90} start={4} />
      <Chip x={800} y={230} start={a(0, 0.1)} color={VIO} soft size={52}>Key idea</Chip>
      <At x={800} y={330} s={a(0, 0.15)} w={1000} style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
        Sort by length. <span style={{ color: OK }}>The smallest digits show where to stop.</span>
      </At>
      <SignOff start={a(1, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-short': Short,
  'sol1-three': Three,
  'sol1-four': Four,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1-2-7 staircase and a "?" card. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Going', <span key="u" style={{ color: RED }}>Up!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <NumCard d="127" x={0} y={40} u={34} bw={90} start={-20} />
      <div style={{ position: 'absolute', left: 400, top: 190, width: 220, height: 220, borderRadius: 28, background: '#fff', border: `6px solid ${VIO}`, color: VIO, fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
