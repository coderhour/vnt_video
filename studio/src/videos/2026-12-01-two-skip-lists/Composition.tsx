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

export const SLUG = '2026-12-01-two-skip-lists';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary; // List A
const PUR = C.violet; // List B
const OK = C.green;
const AMB = C.amber;
const RED = C.red;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken token `tok` in line i (words.json: whisper words snapped to the WAV). */
const wd = (s: Scene, i: number, tok: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [t, fr] of ws) if (t === tok && n++ === nth) return s.lines[i].from + fr;
  throw new Error(`token "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.84, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Tx = (t: string) => <span>{t}</span>;

/** "?" that turns into the green answer at `to`. */
const Swap: React.FC<{ to: number; a: string; b: string; size: number }> = ({ to, a, b, size }) => {
  const f = useCurrentFrame();
  const on = f >= to;
  return (
    <span style={{ display: 'inline-block', transform: `scale(${on ? Math.min(1.15, pop(f, to)) : 1})` }}>
      <Tex tex={on ? b : a} size={size} color={on ? OK : C.ink} />
    </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, ...(bg ? { background: '#fff', borderRadius: 16, padding: '0 10px' } : {}), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** Vertical gold connector between the two tracks. */
const Conn: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number }> = ({ x, y1, y2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 5, top: y1, width: 10, height: (y2 - y1) * ease(f, start, 10), borderRadius: 5, background: AMB, opacity: 1 - ease(f, end - 7, 7) }} />;
};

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

// ---------- the number tracks ----------
const CW = 112;
const CH = 64;
type TI = { t: string; at: number; x?: number; hot?: number; hotEnd?: number; dead?: number; gold?: boolean };
const terms = (ts: string[], at: number | number[]): TI[] => ts.map((t, i) => ({ t, at: Array.isArray(at) ? at[i] : at }));
const Track: React.FC<{ x: number; y: number; color: string; items: TI[]; gap?: number; label?: string; labelAt?: number; op?: number; end?: number; lx?: number }> = ({
  x, y, color, items, gap = 10, label, labelAt = -30, op = 1, end = INF, lx,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op * (1 - ease(f, end - 7, 7)) }}>
      {label && (
        <div style={{ position: 'absolute', left: (lx ?? x - 20) - 170, top: y + 4, width: 170, textAlign: 'right', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color, opacity: ease(f, labelAt, 10) }}>{label}</div>
      )}
      {items.map((it, i) => {
        if (f < it.at) return null;
        const ell = it.t === '…';
        const dead = it.dead !== undefined && f >= it.dead;
        const hot = it.hot !== undefined && f >= it.hot && f < (it.hotEnd ?? INF);
        const hs = hot ? 1 + 0.1 * Math.min(1, pop(f, it.hot as number)) : 1;
        const bg = ell ? '#fff' : dead ? '#d5d8e2' : it.gold ? AMB : color;
        return (
          <div key={i} style={{ position: 'absolute', left: it.x ?? x + i * (CW + gap), top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 48, fontWeight: 900, background: bg, color: ell ? C.muted : dead ? C.muted : '#fff', border: ell ? `4px solid ${C.line}` : hot ? `7px solid ${AMB}` : 'none',
            boxShadow: hot ? `0 0 26px ${AMB}` : '0 3px 10px rgba(30,40,80,0.14)', transform: `scale(${Math.min(1.12, pop(f, it.at)) * hs})`, opacity: ease(f, it.at, 6) }}>
            {it.t}
            {dead && <div style={{ position: 'absolute', left: 6, right: 6, top: CH / 2 - 4, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-8deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const A_TERMS = ['5', '11', '17', '…', '599'];
const B_TERMS = ['3', '11', '19', '…', '603'];

// ---------- Venn ----------
const Venn: React.FC<{ id: string; ca: number; cb: number; cy: number; r: number; start: number; end?: number; fill?: (f: number) => [number, number, number] }> = ({
  id, ca, cb, cy, r, start, end = INF, fill = () => [0.12, 0.12, 0.3],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const circ = 2 * Math.PI * r;
  const pa = ease(f, start, 22);
  const pb = ease(f, start + 10, 22);
  const [oa, ob, ol] = fill(f);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <defs>
        <clipPath id={id}><circle cx={ca} cy={cy} r={r} /></clipPath>
      </defs>
      <circle cx={ca} cy={cy} r={r} fill={TEAL} opacity={oa * pa} />
      <circle cx={cb} cy={cy} r={r} fill={PUR} opacity={ob * pb} />
      <circle cx={cb} cy={cy} r={r} fill={AMB} opacity={ol * Math.min(pa, pb)} clipPath={`url(#${id})`} />
      <circle cx={ca} cy={cy} r={r} fill="none" stroke={TEAL} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - pa)} transform={`rotate(-90 ${ca} ${cy})`} />
      <circle cx={cb} cy={cy} r={r} fill="none" stroke={PUR} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - pb)} transform={`rotate(-90 ${cb} ${cy})`} />
    </svg>
  );
};

// ---------- question card and the five value chips (no letters: A and B are the lists) ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>List A is 2, 7, 12, …, 297, going up by 5. List B is 3, 7, 11, …, 199, going up by 4. How many numbers are on exactly one list?</>
      ) : (
        <>
          {mk(m1, 'List A is 5, 11, 17, …, 599, going up by 6.')} {mk(m2, 'List B is 3, 11, 19, …, 603, going up by 8.')} How many numbers are on {mk(m3, 'exactly one')} of the two lists?
        </>
      )}
    </div>
  );
};
const CHOICES = ['100', '126', '150', '151', '176'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={170} center soft color={PUR} size={60} start={wd(scene, 0, 'ines')}>Ines's lists</Chip>
    <Track x={330} y={340} gap={36} color={TEAL} items={terms(A_TERMS, -30)} />
    <Track x={330} y={480} gap={36} color={PUR} items={terms(B_TERMS, -30)} />
    <Chip x={960} y={640} center color={PUR} size={72} start={wd(scene, 0, 'exactly')}>Exactly one?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (i: number) => at(scene, i);
  const opA = 1 - 0.6 * (ease(f, L(2), 8) - ease(f, L(3), 8));
  const opB = 1 - 0.6 * (ease(f, L(1), 8) - ease(f, L(2), 8));
  const pulses = [0, 1, 2, 3, 4].map((n) => wd(scene, 3, 'hundred', n));
  const gap = 36 - 26 * k;
  const x = 330 - 80 * k;
  return (
    <>
      <Track x={x} y={340 - 190 * k} gap={gap} color={TEAL} items={terms(A_TERMS, -30)} label="List A" labelAt={14} op={opA} />
      <Track x={x} y={480 - 244 * k} gap={gap} color={PUR} items={terms(B_TERMS, -30)} label="List B" labelAt={14} op={opB} />
      <QCard y={330} w={1800} sz={50} m1={L(1) + 6} m2={L(2) + 6} m3={wd(scene, 3, 'exactly')} />
      <ChoiceRow x={120} y={560} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const hot = wd(scene, 1, 'sits');
  return (
    <>
      <Track x={250} y={160} gap={10} color={TEAL} items={terms(A_TERMS, -30).map((it, i) => (i === 1 ? { ...it, hot } : it))} label="List A" />
      <Track x={250} y={290} gap={10} color={PUR} items={terms(B_TERMS, -30).map((it, i) => (i === 1 ? { ...it, hot } : it))} label="List B" />
      <Conn x={250 + 122 + CW / 2} y1={160 + CH} y2={290} start={hot + 6} />
      <Label x={1000} y={140} center={false} size={60} color={PUR} start={wd(scene, 0, 'exactly')}>What counts?</Label>
      <Label x={1000} y={240} center={false} size={56} color={TEAL} start={wd(scene, 0, 'a', 0)}>● only A ✓</Label>
      <Label x={1000} y={320} center={false} size={56} color={PUR} start={wd(scene, 0, 'b', 0)}>● only B ✓</Label>
      <Label x={1000} y={400} center={false} size={56} color={RED} start={wd(scene, 0, 'both', 0)}>● on both ✗</Label>
      <Label x={960} y={520} size={60} color={RED} start={wd(scene, 1, 'eleven')}>11: on both, doesn't count ✗</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sizes ----------
const Sizes: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const steps = [0, 1, 2].map((k) => w(2, 'steps') + k * 6);
  const nums = [0, 1, 2, 3].map((k) => w(2, 'numbers') - 14 + k * 6);
  return (
    <>
      <Label x={960} y={125} size={64} start={w(0, 'how')} end={at(scene, 1)}>How long is each list?</Label>
      <Track x={250} y={230} color={TEAL} label="List A" items={terms(A_TERMS, -30).map((it, i) => (i === 0 ? { ...it, hot: w(2, 'starting'), hotEnd: w(2, 'too') + 24 } : it))} />
      <Track x={250} y={330} color={PUR} label="List B" items={terms(B_TERMS, -30)} />
      <Chip x={890} y={226} start={w(2, 'hundred')} color={TEAL} soft size={48}>100</Chip>
      <Chip x={890} y={326} start={w(3, 'seventy-six')} color={PUR} soft size={48}>76</Chip>
      {/* A rows */}
      <EqSplit x={100} y={450} color={TEAL} parts={[[T`599 - 5 =`, w(1, 'ninety-nine')], [T`594`, w(1, 'ninety-four')]]} />
      <EqSplit x={100} y={540} color={TEAL} parts={[[T`594 = 99`, w(1, 'ninety-nine', 1)], [T`{}\mathbin{\times} 6`, w(1, 'of')]]} />
      <EqSplit x={100} y={630} color={TEAL} parts={[[T`99 + 1 =`, w(2, 'steps')], [T`100`, w(2, 'hundred')], [Tx('numbers'), w(2, 'numbers')]]} />
      {/* fence */}
      <Win from={w(2, 'steps') - 4} to={L3}>
        <div style={{ position: 'absolute', left: 1000, top: 479, width: 780, height: 8, borderRadius: 4, background: C.muted }} />
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1000 + k * 260 - 14, top: 440, width: 28, height: 90, borderRadius: 8, background: TEAL }} />
        ))}
      </Win>
      {steps.map((s, k) => (
        <Label key={k} x={1130 + k * 260} y={385} start={s} end={L3} size={48} color={C.muted}>steps</Label>
      ))}
      {nums.map((s, k) => (
        <Label key={k} x={1000 + k * 260} y={545} start={s} end={L3} size={48} color={TEAL}>numbers</Label>
      ))}
      {/* B rows */}
      <EqSplit x={1000} y={450} color={PUR} parts={[[T`603 - 3 =`, w(3, 'to')], [T`600`, w(3, 'six', 1)]]} />
      <EqSplit x={1000} y={540} color={PUR} parts={[[T`600 = 75`, w(3, 'seventy-five')], [T`{}\mathbin{\times} 8`, w(3, 'of')]]} />
      <EqSplit x={1000} y={630} color={PUR} parts={[[T`75 + 1 =`, w(3, 'so')], [T`76`, w(3, 'seventy-six')], [Tx('numbers'), w(3, 'numbers')]]} />
    </>
  );
};

// ---------- solution 1: shared numbers ----------
const VX = (v: number) => 260 + (v - 3) * 34 - CW / 2; // value-aligned left edge
const VC = (v: number) => 260 + (v - 3) * 34; // centre
const Shared: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L3 = at(scene, 3);
  const L2 = at(scene, 2);
  const h11 = w(0, 'eleven');
  const a = [w(1, 'seventeen'), w(1, 'twenty-three'), w(1, 'twenty-nine'), w(1, 'thirty-five')];
  const b = [w(1, 'nineteen'), w(1, 'twenty-seven'), w(1, 'thirty-five', 1)];
  const h35 = w(2, 'thirty-five');
  const itemsA: TI[] = [
    { t: '5', at: -30, x: VX(5) }, { t: '11', at: -30, x: VX(11), hot: h11 },
    { t: '17', at: a[0], x: VX(17) }, { t: '23', at: a[1], x: VX(23) }, { t: '29', at: a[2], x: VX(29) }, { t: '35', at: a[3], x: VX(35), hot: h35 },
    { t: '…', at: -30, x: 1500 }, { t: '599', at: -30, x: 1650 },
  ];
  const itemsB: TI[] = [
    { t: '3', at: -30, x: VX(3) }, { t: '11', at: -30, x: VX(11), hot: h11 },
    { t: '19', at: b[0], x: VX(19) }, { t: '27', at: b[1], x: VX(27) }, { t: '35', at: b[2], x: VX(35), hot: h35 },
    { t: '…', at: -30, x: 1500 }, { t: '603', at: -30, x: 1650 },
  ];
  const sh = w(3, 'shared');
  const shared: TI[] = [
    { t: '11', at: sh, x: 250, gold: true }, { t: '35', at: sh + 4, x: 372, gold: true },
    { t: '…', at: w(3, 'last'), x: 494 }, { t: '587', at: w(3, 'eighty-seven'), x: 616, gold: true },
    { t: '611', at: w(3, 'six', 0), x: 738, dead: w(3, 'too') },
  ];
  const y1 = 180;
  const y2 = 300;
  return (
    <>
      <Track x={0} y={y1} color={TEAL} items={itemsA} label="List A" labelAt={-30} lx={190} />
      <Track x={260} y={y2} color={PUR} items={itemsB} label="List B" labelAt={-30} lx={190} />
      <Conn x={VC(11)} y1={y1 + CH} y2={y2} start={h11 + 6} />
      <Conn x={VC(35)} y1={y1 + CH} y2={y2} start={h35 + 4} />
      <Chip x={960} y={400} center soft color={AMB} size={56} start={w(0, 'which')} end={L2}>Next shared?</Chip>
      {/* bracket 11 .. 35 */}
      <Win from={w(2, 'twenty-four')} to={L3}>
        <div style={{ position: 'absolute', left: VC(11), top: 392, width: VC(35) - VC(11), height: 8, borderRadius: 4, background: AMB }} />
        <div style={{ position: 'absolute', left: VC(11) - 4, top: 372, width: 8, height: 28, background: AMB }} />
        <div style={{ position: 'absolute', left: VC(35) - 4, top: 372, width: 8, height: 28, background: AMB }} />
      </Win>
      <Eq x={VC(23)} y={414} center start={w(2, 'twenty-four')} end={L3} tex={T`35 - 11 = 24`} />
      <EqSplit x={960} y={520} center end={L3} parts={[[T`24 =`, w(2, 'twenty-four', 1)], [Tx('smallest multiple of both'), w(2, 'smallest')], [T`6`, w(2, 'six')], [Tx('and'), w(2, 'and', 1)], [T`8`, w(2, 'eight')]]} />
      {/* shared track */}
      <Track x={250} y={470} color={AMB} items={shared} label="Shared" labelAt={sh} />
      <Chip x={265} y={376} start={w(3, 'twenty-four')} color={AMB} size={48}>+24</Chip>
      <Label x={868} y={476} center={false} size={48} color={RED} start={w(3, 'too')}>too big</Label>
      <EqSplit x={100} y={580} parts={[[T`587 - 11 =`, w(4, 'eighty-seven')], [T`576`, w(4, 'seventy-six')]]} />
      <EqSplit x={100} y={660} parts={[[T`576 = 24`, w(4, 'twenty-four')], [T`{}\mathbin{\times} 24`, w(4, 'twenty-four', 1)]]} />
      <EqSplit x={100} y={740} parts={[[T`24 + 1 =`, w(4, 'twenty-five') - 6], [T`25`, w(4, 'twenty-five')], [Tx('shared numbers'), w(4, 'shared')]]} lastColor={AMB} />
    </>
  );
};

// ---------- solution 1: Venn ----------
const CA = 700;
const CB = 1040;
const CY = 450;
const VennScene: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const fill = (f: number): [number, number, number] => {
    const pulse = 0.5 + 0.5 * Math.sin((f - L3) / 5);
    if (f >= L4) return [0.4, 0.4, 0.1];
    if (f >= L3) return [0.14 + 0.26 * pulse, 0.14 + 0.26 * pulse, 0.12];
    return [0.12, 0.12, 0.3];
  };
  return (
    <>
      <Venn id="v1" ca={CA} cb={CB} cy={CY} r={230} start={w(0, 'draw')} fill={fill} />
      <Label x={600} y={160} start={w(0, 'circles')} size={52} color={TEAL}>List A</Label>
      <Label x={1140} y={160} start={w(0, 'circles') + 6} size={52} color={PUR}>List B</Label>
      <Chip x={700} y={158} start={w(1, 'hundred')} color={TEAL} soft size={48}>100</Chip>
      <Chip x={1230} y={158} start={w(2, 'seventy-six')} color={PUR} soft size={48}>76</Chip>
      <Label x={870} y={CY - 45} size={72} weight={900} color={AMB} start={w(0, 'twenty-five')} end={INF} bg>25</Label>
      <Label x={640} y={CY - 45} size={72} weight={900} color={TEAL} start={w(1, 'seventy-five')}>75</Label>
      <Label x={1100} y={CY - 45} size={72} weight={900} color={PUR} start={w(2, 'fifty-one')}>51</Label>
      <EqSplit x={1360} y={290} parts={[[T`100`, w(1, 'hundred', 1)], [T`{}\mathbin{-} 25 =`, w(1, 'minus')], [T`75`, w(1, 'seventy-five')]]} size={56} lastColor={TEAL} />
      <EqSplit x={1360} y={390} parts={[[T`76`, w(2, 'seventy-six', 1)], [T`{}\mathbin{-} 25 =`, w(2, 'minus')], [T`51`, w(2, 'fifty-one')]]} size={56} lastColor={PUR} />
      <EqSplit x={1360} y={510} parts={[[T`75 \mathbin{+}{}`, w(3, 'seventy-five')], [T`51 =`, w(3, 'fifty-one')], [<Swap key="s" to={L4} a="?" b="126" size={72} />, w(3, 'exactly')]]} size={64} />
      <ChoiceRow x={560} y={725} size={48} greenAt={L4} />
      <Confetti x={1620} y={560} start={L4} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L4 = at(scene, 4);
  const t1 = w(1, 'once');
  const t2 = w(1, 'once', 1);
  const v1 = w(2, 'take');
  const v2 = w(2, 'twice');
  const CX1 = 1330;
  const CX2 = 1570;
  const CYY = 420;
  const tick = (cy: number, s: number, e: number) => (
    <Win from={s} to={e}>
      <div style={{ position: 'absolute', left: 1450 - 17, top: cy - 17, width: 34, height: 34, borderRadius: '50%', background: AMB, boxShadow: '0 0 12px rgba(245,159,10,0.6)' }} />
    </Win>
  );
  return (
    <>
      <EqSplit x={100} y={250} parts={[[T`100 \mathbin{+}{}`, w(0, 'one')], [T`76 =`, w(0, 'seventy-six')], [T`176`, w(0, 'one', 1)]]} />
      <Venn id="v2" ca={CX1} cb={CX2} cy={CYY} r={160} start={at(scene, 1)} end={L4} fill={() => [0.14, 0.14, 0.3]} />
      <Label x={1250} y={180} start={at(scene, 1) + 20} end={L4} size={48} color={TEAL}>List A</Label>
      <Label x={1650} y={180} start={at(scene, 1) + 20} end={L4} size={48} color={PUR}>List B</Label>
      {tick(405, t1, v1)}
      {tick(465, t2, v2)}
      <Label x={1450} y={190} start={w(1, 'twice')} end={v2} size={64} weight={900} color={AMB}>×2</Label>
      <Label x={1330} y={600} start={t1} end={v1} size={48} color={TEAL}>in A</Label>
      <Label x={1570} y={600} start={t2} end={v2} size={48} color={PUR}>in B</Label>
      <EqSplit x={100} y={360} parts={[[T`25 \mathbin{\times}{}`, w(2, 'twenty-five')], [T`2 =`, w(2, 'two')], [T`50`, w(2, 'fifty')]]} />
      <EqSplit x={100} y={470} parts={[[T`176 \mathbin{-}{}`, w(3, 'one')], [T`50 =`, w(3, 'fifty')], [T`126`, w(3, 'twenty-six')]]} lastColor={OK} />
      <Chip x={960} y={600} center color={PUR} size={52} start={w(4, 'when')}>When to use it</Chip>
      <Label x={960} y={690} size={56} color={C.ink} start={w(4, 'when', 1)}>You know both list sizes and the overlap</Label>
    </>
  );
};

// ---------- traps ----------
const TRAPS = ['176', '151', '150', '100'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const starts = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 7)];
  const active = f >= starts[3] ? 3 : f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
  const bounds = [at(scene, 2), at(scene, 4), at(scene, 7)];
  const fillV = (): [number, number, number] => [0.4, 0.4, 0.55];
  const fillA = (): [number, number, number] => [0.55, 0, 0];
  const s7 = w(6, 'step');
  return (
    <>
      {TRAPS.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 120 + i * 250, top: 130, opacity: f < starts[i] ? 0 : (i === active ? 1 : 0.4) * ease(f, starts[i], 8), background: i === active ? RED : '#fff', color: i === active ? '#fff' : RED, border: `5px solid ${RED}`, borderRadius: 999, padding: '2px 32px', fontSize: 54, fontWeight: 900 }}>{t}</div>
      ))}
      <div style={{ position: 'absolute', left: 100, top: 230, width: 1720, height: 610, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <Venn id="v3" ca={1380} cb={1560} cy={560} r={150} start={w(3, 'that') + starts[1] - starts[1]} end={bounds[1]} fill={fillV} />
      <Venn id="v4" ca={420} cb={620} cy={560} r={150} start={bounds[2]} fill={fillA} />
      {/* 176 */}
      <Win to={bounds[0]}>
        <EqSplit x={160} y={290} size={64} parts={[[T`100 + 76 =`, w(0, 'adding')], [T`176`, w(0, 'adding') + 10]]} />
        <Chip x={160} y={470} start={w(1, 'eleven')} color={AMB} size={56}>11</Chip>
        <Label x={330} y={470} center={false} size={56} color={C.ink} start={w(1, 'twice')}>counted 2 times</Label>
        <Label x={330} y={570} center={false} size={56} color={RED} start={w(1, 'shouldn\'t')}>should be 0 times</Label>
      </Win>
      {/* 151 */}
      <Win from={bounds[0]} to={bounds[1]}>
        <EqSplit x={160} y={290} size={64} parts={[[T`176 \mathbin{-}{}`, w(2, 'one', 1)], [T`25 =`, w(2, 'twenty-five')], [T`151`, w(2, 'twenty-five') + 4]]} />
        <Label x={160} y={400} center={false} size={56} color={C.ink} start={w(2, 'shared')}>shared numbers taken away only once</Label>
        <Label x={1470} y={350} size={52} color={C.ink} start={w(3, 'at')}>at least one list</Label>
        <Label x={1470} y={535} size={64} weight={900} color={C.ink} start={w(3, 'eleven')}>11</Label>
        <Label x={1470} y={725} size={52} color={RED} start={w(3, 'both')}>✗ on both</Label>
      </Win>
      {/* 150 */}
      <Win from={bounds[1]} to={bounds[2]}>
        <Label x={160} y={265} center={false} size={52} color={AMB} start={w(4, 'shared')}>the shared step?</Label>
        <EqSplit x={160} y={335} size={64} parts={[[T`6 \mathbin{\times}{}`, w(4, 'six')], [T`8 =`, w(4, 'eight')], [T`48`, w(4, 'forty-eight')]]} />
        <EqSplit x={160} y={440} size={60} parts={[[T`13`, w(5, 'thirteen')], [Tx('shared numbers'), w(5, 'shared')]]} />
        <Chip x={720} y={444} start={w(5, 'shared')} color={RED} soft size={48}>trap</Chip>
        <EqSplit x={160} y={540} size={60} parts={[[T`2 \mathbin{\times}{}`, w(5, 'twice')], [T`13 =`, w(5, 'thirteen', 1)], [T`26`, w(5, 'twenty-six')]]} />
        <EqSplit x={160} y={640} size={60} parts={[[T`176 - 26 =`, w(5, 'and')], [T`150`, w(5, 'fifty')]]} />
        {/* track 11, 35, spot */}
        <Chip x={960} y={470} start={w(6, 'skips')} color={AMB} size={48}>11</Chip>
        <Chip x={1180} y={470} start={w(6, 'thirty-five')} color={OK} size={48}>35</Chip>
        <div style={{ position: 'absolute', left: 1400, top: 470, width: CW, height: CH, borderRadius: 18, border: `5px dashed ${RED}`, boxSizing: 'border-box', opacity: ease(f, w(6, 'skips') + 20, 10) }} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 1016 466 Q 1236 290 1456 466" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - ease(f, w(6, 'skips'), 26))} />
        </svg>
        <Label x={1236} y={290} size={56} color={RED} weight={900} start={w(6, 'skips') + 10}>+48</Label>
        <Label x={1236} y={555} size={48} color={OK} start={w(6, 'on')}>on both!</Label>
        <Label x={1100} y={660} center={false} size={56} color={C.ink} start={w(6, 'step')}>step 24, not 48</Label>
        <Strike x={160} y={578} w={340} start={s7} />
        <Strike x={160} y={678} w={460} start={s7 + 6} />
        <Chip x={650} y={565} start={s7} color={RED} soft size={48}>wrong count</Chip>
      </Win>
      {/* 100 */}
      <Win from={bounds[2]}>
        <Label x={350} y={535} size={64} weight={900} color={TEAL} start={w(7, 'hundred')}>100</Label>
        <Label x={960} y={300} center={false} size={52} color={PUR} start={w(7, 'list', 1)}>List B</Label>
        <Label x={960} y={650} center={false} size={52} color={C.ink} start={w(7, 'count')}>only on B, counts too</Label>
      </Win>
      <Win from={w(7, 'list', 1)}>
        <Track x={960} y={450} color={PUR} items={terms(B_TERMS.slice(0, 4), w(7, 'list', 1)).map((it, i) => (i === 0 ? { ...it, hot: w(7, 'three') } : it))} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const aT = ['2', '7', '12', '…', '297'];
  const bT = ['3', '7', '11', '…', '199'];
  return (
    <>
      <Track x={330} y={300} gap={36} color={TEAL} label="List A" labelAt={w(0, 'list')} items={terms(aT, [w(0, 'two'), w(0, 'seven'), w(0, 'twelve'), w(0, 'so'), w(0, 'two', 1)])} />
      <Track x={330} y={440} gap={36} color={PUR} label="List B" labelAt={w(1, 'list')} items={terms(bT, [w(1, 'three'), w(1, 'seven'), w(1, 'eleven'), w(1, 'so'), w(1, 'one')])} />
      <Chip x={1140} y={296} start={w(0, 'five')} color={TEAL} soft size={52}>up by 5</Chip>
      <Chip x={1140} y={436} start={w(1, 'four')} color={PUR} soft size={52}>up by 4</Chip>
      <Chip x={960} y={640} center color={PUR} size={72} start={w(2, 'exactly')}>Exactly one list?</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L2 = at(scene, 2);
  const L4 = at(scene, 4);
  const h7 = w(2, 'seven');
  const aT = ['2', '7', '12', '…', '297'];
  const bT = ['3', '7', '11', '…', '199'];
  const shared: TI[] = [
    { t: '7', at: w(3, 'seven'), x: 250, gold: true }, { t: '27', at: w(3, 'twenty-seven'), x: 372, gold: true },
    { t: '…', at: w(3, 'so'), x: 494 }, { t: '187', at: w(3, 'eighty-seven'), x: 616, gold: true },
  ];
  return (
    <>
      <Track x={250} y={150} color={TEAL} label="List A" items={terms(aT, -30).map((it, i) => (i === 1 ? { ...it, hot: h7 } : it))} />
      <Track x={250} y={260} color={PUR} label="List B" items={terms(bT, -30).map((it, i) => (i === 1 ? { ...it, hot: h7 } : it))} />
      <Conn x={250 + 122 + CW / 2} y1={150 + CH} y2={260} start={h7 + 6} />
      <Chip x={890} y={146} start={w(0, 'sixty')} color={TEAL} soft size={48}>60</Chip>
      <Chip x={890} y={256} start={w(1, 'fifty')} color={PUR} soft size={48}>50</Chip>
      {/* A rows (L1) */}
      <EqSplit x={100} y={380} color={TEAL} end={L2} parts={[[T`297 - 2 =`, w(0, 'two', 1)], [T`295`, w(0, 'two', 2)]]} />
      <EqSplit x={100} y={470} color={TEAL} end={L2} parts={[[T`295 = 59`, w(0, 'fifty-nine')], [T`{}\mathbin{\times} 5`, w(0, 'five')]]} />
      <EqSplit x={100} y={560} color={TEAL} end={L2} parts={[[T`60`, w(0, 'sixty')], [Tx('numbers'), w(0, 'numbers')]]} />
      {/* B rows (L2) */}
      <EqSplit x={1000} y={380} color={PUR} end={L2} parts={[[T`199 - 3 =`, w(1, 'one', 0)], [T`196`, w(1, 'one', 1)]]} />
      <EqSplit x={1000} y={470} color={PUR} end={L2} parts={[[T`196 = 49`, w(1, 'forty-nine')], [T`{}\mathbin{\times} 4`, w(1, 'four')]]} />
      <EqSplit x={1000} y={560} color={PUR} end={L2} parts={[[T`50`, w(1, 'fifty')], [Tx('numbers'), w(1, 'numbers')]]} />
      {/* L3 */}
      <EqSplit x={960} y={360} center end={at(scene, 3)} parts={[[T`20 =`, w(2, 'twenty')], [Tx('smallest multiple of both'), w(2, 'smallest')], [T`5`, w(2, 'five')], [Tx('and'), w(2, 'and', 1)], [T`4`, w(2, 'four')]]} />
      {/* L4 */}
      <Track x={250} y={520} color={AMB} items={shared} label="Shared" labelAt={w(3, 'seven')} end={at(scene, 5)} />
      <Chip x={265} y={426} start={w(2, 'twenty', 1)} end={at(scene, 5)} color={AMB} size={48}>+20</Chip>
      <EqSplit x={100} y={630} end={L4} parts={[[T`9`, w(3, 'nine')], [Tx('steps'), w(3, 'steps')]]} />
      <EqSplit x={100} y={720} end={L4} parts={[[T`10`, w(3, 'ten')], [Tx('shared numbers'), w(3, 'shared')]]} lastColor={AMB} />
      {/* L5 / L6 */}
      <EqSplit x={960} y={600} center size={72} end={INF} parts={[[T`60 \mathbin{+}{}`, w(4, 'sixty')], [T`50`, w(4, 'fifty')], [T`{}\mathbin{-} 2 \times 10 =`, w(4, 'minus')], [<Swap key="s" to={at(scene, 5)} a="?" b="90" size={72} />, w(4, "that's")]]} />
      <Chip x={960} y={730} center color={OK} size={72} start={at(scene, 5)}>90 numbers</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const VennIcon: React.FC = () => (
  <svg width={150} height={90} style={{ flexShrink: 0 }}>
    <circle cx={50} cy={45} r={38} fill={TEAL} opacity={0.35} stroke={TEAL} strokeWidth={5} />
    <circle cx={100} cy={45} r={38} fill={PUR} opacity={0.35} stroke={PUR} strokeWidth={5} />
  </svg>
);
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = wd(scene, 0, 'the');
  const s2 = wd(scene, 1, 'to');
  const card = (y: number, s: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 800, lineHeight: 1.3, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, s, 12) }}>
      {children}
    </div>
  );
  return (
    <>
      {card(190, s1, <><VennIcon /><span>Exactly one list: add both sizes, take the shared numbers away <span style={{ color: RED }}>TWICE</span>.</span></>)}
      {card(480, s2, <span>Shared numbers: spot one, then step by the smallest multiple of both steps.</span>)}
      <SignOff start={at(scene, 2, 0.1)} text="Skip count two ways tonight. See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sizes': Sizes,
  'sol1-shared': Shared,
  'sol1-venn': VennScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two tracks, the 11s joined, a "?" on a later column. No answer, no choices.
export const Thumb: React.FC = () => {
  const row = (ts: string[], color: string, y: number) =>
    ts.map((t, i) => (
      <div key={`${y}${i}`} style={{ position: 'absolute', left: 20 + i * 124, top: y, width: 114, height: 100, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, background: t === '…' ? '#fff' : color, color: t === '…' ? C.muted : '#fff', border: t === '…' ? `5px solid ${C.line}` : 'none', boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>{t}</div>
    ));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Shared or', <span key="u" style={{ color: RED }}>Solo?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 520 }}>
        {row(['5', '11', '17', '23', '…'], TEAL, 70)}
        {row(['3', '11', '19', '27', '…'], PUR, 350)}
        <div style={{ position: 'absolute', left: 20 + 124 - 8 + 57 - 5, top: 170, width: 16, height: 180, borderRadius: 8, background: AMB }} />
        <div style={{ position: 'absolute', left: 20 + 4 * 124 + 57 - 8, top: 170, width: 16, height: 180, borderRadius: 8, background: AMB, opacity: 0.5 }} />
        <div style={{ position: 'absolute', left: 20 + 4 * 124 + 57 - 60, top: 205, width: 120, height: 110, borderRadius: 55, background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
