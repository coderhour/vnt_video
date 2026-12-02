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

export const SLUG = '2026-12-01-seventh-plus-thirteenth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GOLD = '#f5a623';
const GOLD_SOFT = 'rgba(245, 166, 35, 0.28)';
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.14)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of one word in line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word.toLowerCase()) {
      if (seen++ === nth) return s.lines[i].from + t;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** n frames spread evenly from a to b (a spoken run of digits). */
const lin = (a: number, b: number, n: number) => (i: number) => Math.round(a + ((b - a) * i) / Math.max(1, n - 1));

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
void vc;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; op?: number }> = ({ x, y, w, h, start, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * op }} />;
};

const Mag: React.FC<{ x: number; y: number; s?: number; start: number }> = ({ x, y, s = 1, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <svg width={150 * s} height={150 * s} viewBox="0 0 150 150" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, overflow: 'visible' }}>
      <circle cx={60} cy={60} r={44} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={12} />
      <line x1={92} y1={92} x2={136} y2={136} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};

// ---------- digit tiles ----------
const TS = 72, G = 6;
const BW = 6 * TS + 5 * G; // one 6-digit block
const BP = BW + 34; // block pitch
type TI = { t: string; at: number; ring?: number; red?: number; dash?: boolean };
const D = (s: string, t: (i: number) => number, ringIdx: number[] = [], ringAt: (i: number) => number = () => INF): TI[] =>
  s.split('').map((c, i) => ({ t: c, at: t(i), ring: ringIdx.includes(i) ? ringAt(i) : undefined }));

const TileRow: React.FC<{ x: number; y: number; items: TI[]; op?: number }> = ({ x, y, items, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.at) return null;
        const p = ease(f, it.at, 8);
        const ring = it.ring !== undefined && f >= it.ring;
        const red = it.red !== undefined && f >= it.red;
        const rp = ring && it.ring !== undefined ? pop(f, it.ring) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (TS + G), top: y, width: TS, height: TS, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: C.ink, opacity: p * op,
            transform: `scale(${(0.85 + 0.15 * p) * (ring ? Math.min(1.12, rp) : 1)})`,
            background: ring ? GOLD_SOFT : red ? 'rgba(239,67,67,0.14)' : it.dash ? '#fff' : NEU,
            border: `${ring || red ? 6 : 4}px ${it.dash ? 'dashed' : 'solid'} ${ring ? GOLD : red ? RED : it.dash ? '#b9bfd0' : '#cfd4e2'}`,
            boxShadow: ring ? '0 0 16px rgba(245,166,35,0.65)' : 'none' }}>
            {it.t}
          </div>
        );
      })}
    </>
  );
};

/** Bracket under a block (width w) with an optional label. */
const Brk: React.FC<{ x: number; y: number; w: number; start: number; label?: string; labelAt?: number; color?: string }> = ({ x, y, w, start, label, labelAt, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <>
      <svg width={w} height={24} style={{ position: 'absolute', left: x, top: y, opacity: p, overflow: 'visible' }}>
        <path d={`M2 2 V18 H${w - 2} V2`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      {label && (
        <div style={{ position: 'absolute', left: x, top: y + 28, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: ease(f, labelAt ?? start, 8) * (labelAt !== undefined && f < labelAt ? 0 : 1) }}>{label}</div>
      )}
    </>
  );
};

/** A plain big digit at a fixed column (column addition). */
const Col: React.FC<{ x: number; y: number; chars: string; starts: number[]; color?: string; size?: number }> = ({ x, y, chars, starts, color = C.ink, size = 76 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {chars.split('').map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 62, top: y, width: 62, textAlign: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1.1, opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 12}px)` }}>{c}</div>
      ))}
    </>
  );
};

// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const FR = T`\dfrac{1}{7} + \dfrac{1}{13}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      How many of the {mk(m2, <>first <Tex tex="100" size={sz} /> digits after the decimal point</>)} in {mk(m1, <Tex tex={FR} size={sz} />)} <span style={{ whiteSpace: 'nowrap' }}>{mk(m3, <>are <Tex tex="9" size={sz} /></>)}?</span>
    </div>
  );
};
const CHOICES = ['1', '16', '17', '18', '33'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'baseline', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro cards (shared by intro and question) ----------
const IntroCards: React.FC<{ k: number; plusAt: number; spAt: number; nineAt: number }> = ({ k, plusAt, spAt, nineAt }) => {
  const f = useCurrentFrame();
  const deco = 1 - Math.min(1, k * 4);
  const pp = ease(f, plusAt, 16);
  const nn = pop(f, nineAt);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 400 + (190 - 400) * k, transform: `translate(-50%, -50%) scale(${1 - 0.58 * k})`, display: 'flex', alignItems: 'center', gap: 40 }}>
        <div style={{ position: 'relative', width: 250, height: 300, background: '#fff', border: `6px solid ${C.line}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\dfrac{1}{7}`} size={150} />
          {deco > 0 && (
            <div style={{ position: 'absolute', left: -64, top: -74, width: 120, height: 120, borderRadius: '50%', background: '#fff', border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: nn * deco, transform: `scale(${nn})` }}>
              9
              <div style={{ position: 'absolute', left: 8, right: 8, top: 52, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-45deg)' }} />
            </div>
          )}
          {deco > 0 && (
            <div style={{ position: 'absolute', left: 0, width: 250, top: 320, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED, opacity: nn * deco }}>no 9s</div>
          )}
        </div>
        <div style={{ position: 'relative', opacity: pp, transform: `translateX(${(1 - pp) * -90}px)`, display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ position: 'relative', fontSize: 130, fontWeight: 900, color: GRN }}>
            +
            {deco > 0 && [-10, 50, 110].map((dx, i) => (
              <div key={i} style={{ position: 'absolute', left: 30 + dx, top: -120 - (i === 1 ? 24 : 0), fontSize: 64, fontWeight: 900, color: AMB, opacity: ease(f, spAt + i * 5, 6) * deco, transform: `scale(${pop(f, spAt + i * 5)}) rotate(${(i - 1) * 14}deg)` }}>9</div>
            ))}
          </div>
          <div style={{ width: 330, height: 300, background: '#fff', border: `6px solid ${C.line}`, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <Tex tex={T`\dfrac{1}{13}`} size={150} />
          </div>
        </div>
      </div>
      {deco > 0 && (
        <div style={{ position: 'absolute', left: 60, top: 140, opacity: ease(f, 0, 10) * deco, background: C.card, border: `4px solid ${C.line}`, borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>✏️ Diego</div>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <IntroCards k={0} plusAt={wd(scene, 0, 'adds')} spAt={wd(scene, 0, 'nines', 1)} nineAt={wd(scene, 0, 'no')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'one'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'seventeen'), wd(scene, 3, 'eighteen'), wd(scene, 3, 'thirty-three')];
  return (
    <>
      <IntroCards k={k} plusAt={0} spAt={0} nineAt={0} />
      <QCard y={300} w={1800} sz={50} m1={wd(scene, 1, 'one')} m2={wd(scene, 2, 'first')} m3={wd(scene, 2, 'nines')} />
      <ChoiceRow x={60} y={600} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const hq = wd(scene, 0, 'one');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={380} size={48} />
      <Label x={60} y={475} center={false} start={wd(scene, 0, 'so')} color={C.muted} size={48}>What we know</Label>
      <Label x={100} y={535} center={false} start={wd(scene, 0, 'decimal')} size={48}>Sum as a decimal → digits 1 to 100</Label>
      <TileRow x={100} y={610} items={[{ t: '0.', at: wd(scene, 0, 'decimal') + 6 }, ...Array.from({ length: 10 }, (_, i) => ({ t: '', at: wd(scene, 0, 'decimal') + 10 + i * 3, dash: true })), { t: '…', at: hq - 4 }, { t: '', at: hq, dash: true }]} />
      <Label x={100 + 12 * (TS + G) + TS / 2} y={690} start={hq} size={48} color={VIO}>100th</Label>
      <Label x={100} y={775} center={false} start={wd(scene, 1, 'count')} size={48}>Count the 9s</Label>
      <Mag x={440} y={745} s={0.7} start={wd(scene, 1, 'count') + 8} />
      {f > L2 && null}
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the blocks ----------
const Decimals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 330;
  const rep = wd(scene, 0, 'repeating');
  const ln = wd(scene, 2, 'line');
  const dx = 120 * (1 - ease(f, ln, 24));
  const d1 = lin(wd(scene, 0, 'point') + 14, wd(scene, 0, 'repeating') - 22, 6);
  const a2 = lin(wd(scene, 1, 'zero') + 10, wd(scene, 1, 'zero') + 55, 2);
  const b2 = lin(wd(scene, 1, 'six'), wd(scene, 1, 'six') + 46, 4);
  const six = wd(scene, 2, 'six');
  const nine2 = b2(1) + 6;
  const row2: TI[] = [
    { t: '0', at: a2(0) }, { t: '7', at: a2(1) },
    { t: '6', at: b2(0) }, { t: '9', at: b2(1), ring: nine2 }, { t: '2', at: b2(2) }, { t: '3', at: b2(3) },
  ];
  const ARC = 'M 0 40 C 60 -20, 400 -20, 460 40';
  return (
    <>
      {/* row 1: 1/7 */}
      <div style={{ position: 'absolute', left: 60, top: 190 }}>
        <Row1 start={wd(scene, 0, 'one')} tex={T`\dfrac{1}{7} =`} />
      </div>
      <TileRow x={x0} y={222} items={[{ t: '0.', at: wd(scene, 0, 'zero') }]} />
      <TileRow x={x0 + 100} y={222} items={D('142857', d1)} />
      <TileRow x={x0 + 100 + BP} y={222} items={D('142857', () => rep)} op={0.55} />
      <TileRow x={x0 + 100 + 2 * BP - 24} y={222} items={[{ t: '…', at: rep }]} />
      <Brk x={x0 + 100} y={304} w={BW} start={rep} label="6 digits" labelAt={six} />
      <svg width={500} height={80} style={{ position: 'absolute', left: x0 + 100 + BW / 2, top: 140, overflow: 'visible' }}>
        <path d={ARC} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray={520} strokeDashoffset={520 * (1 - ease(f, rep, 22))} />
        <polygon points="460,40 436,18 432,48" fill={VIO} opacity={ease(f, rep + 18, 4)} transform="translate(8 -2)" />
      </svg>
      <Label x={x0 + 100 + BW / 2 + 230} y={78} start={rep + 10} color={VIO} size={48}>repeats</Label>
      {/* row 2: 1/13 */}
      <div style={{ position: 'absolute', left: 60, top: 450 }}>
        <Row1 start={wd(scene, 1, 'one')} tex={T`\dfrac{1}{13} =`} />
      </div>
      <TileRow x={x0 + dx} y={482} items={[{ t: '0.', at: wd(scene, 1, 'zero') }]} />
      <TileRow x={x0 + 100 + dx} y={482} items={row2} />
      <TileRow x={x0 + 100 + BP + dx} y={482} items={D('076923', () => wd(scene, 1, 'repeating'))} op={0.55} />
      <TileRow x={x0 + 100 + 2 * BP - 24 + dx} y={482} items={[{ t: '…', at: wd(scene, 1, 'repeating') }]} />
      <Brk x={x0 + 100 + dx} y={564} w={BW} start={six} label="6 digits" labelAt={six + 6} />
    </>
  );
};
const Row1: React.FC<{ start: number; tex: string }> = ({ start, tex }) => {
  const f = useCurrentFrame();
  return <div style={{ whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}><Tex tex={tex} size={64} /></div>;
};

const Add: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const cx = 200;
  const a = lin(wd(scene, 0, 'one'), wd(scene, 0, 'one') + 33, 6);
  const b = lin(wd(scene, 0, 'zero'), wd(scene, 0, 'three') + 10, 6);
  const t0 = L1 + 6;
  const wr = [t0 + 65, t0 + 52, t0 + 39, t0 + 26, t0 + 13, t0]; // result digit written right to left: index 0..5
  const sum = lin(wd(scene, 3, 'two'), wd(scene, 3, 'two') + 58, 6);
  const blk = (k: number) => 160 + k * BP;
  const ringAt = [wd(scene, 4, 'one') - 6, wd(scene, 4, 'one') + 4, wd(scene, 4, 'one') + 14];
  return (
    <>
      <Col x={cx} y={190} chars="142857" starts={Array.from({ length: 6 }, (_, i) => a(i))} />
      <Col x={cx} y={285} chars="076923" starts={Array.from({ length: 6 }, (_, i) => b(i))} />
      <Label x={110} y={285} start={wd(scene, 0, 'plus')} size={76} color={GRN}>+</Label>
      <div style={{ position: 'absolute', left: 120, top: 382, width: 470, height: 6, borderRadius: 3, background: C.ink, opacity: ease(useCurrentFrame(), wd(scene, 0, 'plus'), 10) }} />
      {/* carries (small 1s) */}
      {[[4, t0], [2, t0 + 26], [0, t0 + 52]].map(([i, s]) => (
        <Col key={i} x={cx + (i as number) * 62} y={132} chars="1" starts={[s as number]} color={AMB} size={48} />
      ))}
      <Col x={cx} y={395} chars="219780" starts={wr} color={C.ink} />
      <EqSplit x={720} y={400} parts={[[T`219780 \;<`, wd(scene, 2, 'less')], [T`1{,}000{,}000`, wd(scene, 2, 'million') - 4]]} size={64} />
      <Chip x={60} y={500} start={wd(scene, 2, 'no')} color={RED} soft size={48}>no carry out</Chip>
      <NoCarry start={wd(scene, 2, 'carry')} />
      {/* the sum strip */}
      <TileRow x={60} y={600} items={[{ t: '0.', at: wd(scene, 3, 'zero') + 6 }]} />
      <TileRow x={blk(0)} y={600} items={D('219780', sum, [2], () => ringAt[0]).map((t) => ({ ...t, ring: t.ring }))} />
      <TileRow x={blk(1)} y={600} items={D('219780', () => wd(scene, 3, 'repeating'), [2], () => ringAt[1])} />
      <TileRow x={blk(2)} y={600} items={D('219780', () => wd(scene, 3, 'repeating') + 4, [2], () => ringAt[2])} />
      <TileRow x={blk(3) - 22} y={600} items={[{ t: '…', at: wd(scene, 3, 'repeating') + 6 }]} />
      {[0, 1, 2].map((k) => (
        <Brk key={k} x={blk(k)} y={684} w={BW} start={L3 + wd(scene, 3, 'repeating') - L3 + k * 4} />
      ))}
      <Chip x={160} y={745} start={wd(scene, 4, 'one')} color={GOLD} soft size={48}>1 nine per block</Chip>
      <div style={{ display: 'none' }}>{L2 + L4}</div>
    </>
  );
};
const NoCarry: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <svg width={160} height={90} style={{ position: 'absolute', left: 30, top: 395, overflow: 'visible', opacity: p }}>
      <path d="M150 45 H20" stroke={MET} strokeWidth={8} strokeLinecap="round" />
      <path d="M44 20 L18 45 L44 70" stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 14 L108 76 M108 14 L62 76" stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

// ---------- solution 1: count ----------
const pillPos = (k: number) => ({ x: 100 + (k % 8) * 216, y: 150 + Math.floor(k / 8) * 85 });
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const pAt = (k: number) => (k < 3 ? wd(scene, 0, 'full') + k * 8 : L1 + 40 + (k - 3) * 7);
  const placed = Array.from({ length: 16 }, (_, k) => k).filter((k) => f >= pAt(k));
  const n = placed.length;
  const newest = f >= L2 ? -1 : n - 1;
  const rx = (v: number) => 100 + 1720 * (v / 100);
  const fill96 = n >= 16 ? 96 : n * 6;
  const stubAt = wd(scene, 1, 'four');
  const d = lin(wd(scene, 2, 'two') + 2, wd(scene, 2, 'seven') + 2, 4);
  const nineRing = wd(scene, 2, 'one', 1) + 4;
  const stub: TI[] = [
    { t: '2', at: Math.max(stubAt, d(0)) }, { t: '1', at: Math.max(stubAt, d(1)) },
    { t: '9', at: Math.max(stubAt, d(2)), ring: nineRing }, { t: '7', at: Math.max(stubAt, d(3)) },
  ].map((t, i) => (f < L2 ? { ...t, t: '', dash: true, ring: undefined, at: stubAt + i * 3 } : t));
  const eqEnd = L3;
  const ans = wd(scene, 4, 'seventeen');
  return (
    <>
      {placed.map((k) => {
        const { x, y } = pillPos(k);
        const sl = 1 - ease(f, pAt(k), 8);
        const hot = k === newest;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 200, height: 64, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, background: hot ? '#fff' : NEU, border: `4px solid ${hot ? GRN : '#cfd4e2'}`, opacity: (1 - sl) * (hot || f >= L2 ? 1 : 0.6), transform: `translateX(${-130 * sl}px)` }}>
            219780
          </div>
        );
      })}
      {f >= wd(scene, 0, 'full') + 24 && n < 16 && (
        <div style={{ position: 'absolute', left: pillPos(n).x + 40, top: pillPos(n).y - 4, fontSize: 56, fontWeight: 900, color: MET }}>…</div>
      )}
      <TileRow x={100} y={320} items={stub} />
      <Chip x={440} y={322} start={stubAt} color={AMB} soft size={48} end={L3}>4 left</Chip>
      <Chip x={700} y={322} start={nineRing} color={OK} size={56}>+1</Chip>
      {/* ruler */}
      <div style={{ position: 'absolute', left: 100, top: 440, width: 1720, height: 24, borderRadius: 12, background: NEU, opacity: ease(f, wd(scene, 0, 'one'), 10) }} />
      <div style={{ position: 'absolute', left: 100, top: 440, width: rx(fill96) - 100, height: 24, borderRadius: 12, background: GRN, opacity: ease(f, L1 + 40, 6) }} />
      <div style={{ position: 'absolute', left: rx(96), top: 440, width: rx(100) - rx(96), height: 24, borderRadius: 12, background: AMB, opacity: ease(f, stubAt, 8) }} />
      <Label x={rx(100) - 20} y={476} start={wd(scene, 0, 'hundred')} size={48} color={C.ink}>100</Label>
      <Label x={rx(96) - 30} y={380} start={wd(scene, 1, 'ninety-six')} size={48} color={GRN}>96</Label>
      <Label x={100} y={476} center={false} start={wd(scene, 0, 'one')} size={48} color={MET}>0</Label>
      {/* row 6 x 16 = 96 */}
      <EqSplit x={100} y={545} end={eqEnd} parts={[[T`6 \times`, L1 + 2], [T`16`, wd(scene, 1, 'sixteen')], [T`= 96`, wd(scene, 1, 'ninety-six')]]} />
      <Chip x={720} y={552} start={wd(scene, 1, 'nines')} end={eqEnd} color={GRN} soft size={48}>16 nines</Chip>
      {f >= L1 + 40 && f < eqEnd && (
        <div style={{ position: 'absolute', left: 1450, top: 540, fontSize: 80, fontWeight: 900, color: GRN, opacity: 1 - ease(f, eqEnd - 7, 7) }}>×{n}</div>
      )}
      {/* row 16 + 1 = [ ] */}
      <EqSplit x={100} y={545} parts={[[T`16`, wd(scene, 3, 'sixteen')], [T`{} + 1`, wd(scene, 3, 'plus')], [T`=`, wd(scene, 3, 'number')]]} size={80} />
      {f >= wd(scene, 3, 'number') && (
        <div style={{ position: 'absolute', left: 462, top: 545, width: 170, height: 100, boxSizing: 'border-box', borderRadius: 20, border: f >= ans ? `5px solid ${OK}` : `5px dashed ${MET}`, background: f >= ans ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${f >= ans ? Math.min(1.12, pop(f, ans)) : 1})`, opacity: ease(f, wd(scene, 3, 'number'), 8) }}>
          {f >= ans ? '17' : ''}
        </div>
      )}
      {f >= L3 && <ChoiceRow x={60} y={745} size={48} start={L3} greenAt={ans} />}
      <Confetti x={515} y={595} start={end} seed={17} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7);
  const rn = (n: number) => 100 + (n - 0.5) * 17.2;
  const qd = ['two', 'one', 'nine', 'seven', 'eight', 'zero'].map((w) => wd(scene, 2, w));
  const rem = ['18', '89', '71', '73', '2', '20'];
  const lx = 1190;
  const loop = ease(f, wd(scene, 3, 'again') + 4, 26);
  const pins: [number, number][] = [[3, wd(scene, 4, 'three')], [9, wd(scene, 4, 'nine')], [15, wd(scene, 4, 'fifteen')]];
  const dots = Array.from({ length: 13 }, (_, i) => 21 + i * 6).filter((v) => v <= 93);
  const dotAt = (i: number) => wd(scene, 4, 'every') + 4 + i * 3;
  const hop = (a: number, b: number, s: number) => {
    const p = ease(f, s, 14);
    const x1 = rn(a), x2 = rn(b);
    return (
      <svg key={a} width={1920} height={120} style={{ position: 'absolute', left: 0, top: 255, overflow: 'visible', opacity: p }}>
        <path d={`M ${x1} 80 Q ${(x1 + x2) / 2} 10 ${x2} 80`} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="10 8" />
      </svg>
    );
  };
  return (
    <>
      <Win to={L4}>
        <EqSplit x={100} y={150} parts={[[T`7 \times 13 =`, wd(scene, 0, 'seven')], [T`91`, wd(scene, 0, 'ninety-one')]]} />
        <EqSplit x={100} y={260} parts={[[T`\dfrac{13}{91}`, wd(scene, 1, 'thirteen')], [T`+ \dfrac{7}{91}`, wd(scene, 1, 'seven')], [T`= \dfrac{20}{91}`, wd(scene, 1, 'twenty')]]} />
        {/* long division ladder */}
        <EqSplit x={880} y={238} parts={[[T`20 \div 91 =`, wd(scene, 2, 'twenty')]]} size={56} />
        {qd.map((t, i) => (
          <div key={i}>
            <TileRow x={lx + i * (TS + G)} y={232} items={[{ t: ['2', '1', '9', '7', '8', '0'][i], at: t }]} />
            {(i < 5 || f >= wd(scene, 3, 'twenty')) && (
              <div style={{ position: 'absolute', left: lx + i * (TS + G) - 6, top: 312, width: TS + 12, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, i < 5 ? t + 8 : wd(scene, 3, 'twenty'), 8) }}>{rem[i]}</div>
            )}
          </div>
        ))}
        <svg width={1920} height={520} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d="M 1618 385 C 1618 480, 1010 480, 1010 312" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - loop)} />
          <polygon points="1010,300 992,326 1028,326" fill={VIO} opacity={loop > 0.95 ? 1 : 0} />
        </svg>
        <Chip x={1190} y={130} start={wd(scene, 3, 'block')} color={VIO} size={48}>Same 6 digits: same block!</Chip>
      </Win>
      {/* position ruler */}
      <Win from={L4} to={L6}>
        <div style={{ position: 'absolute', left: 100, top: 346, width: 1720, height: 28, background: NEU, borderRadius: 14 }} />
        {Array.from({ length: 17 }, (_, b) => (
          <div key={b} style={{ position: 'absolute', left: 100 + b * 103.2 + 2, top: 346, width: Math.min(100, 1720 - b * 103.2) - 4, height: 28, borderRadius: 8, background: b % 2 ? VT : 'rgba(12,194,129,0.14)', opacity: ease(f, L4 + 4 + b, 8) }} />
        ))}
        <Label x={100} y={384} center={false} start={L4} size={48} color={MET}>1</Label>
        <Label x={1800} y={384} start={L4} size={48} color={MET}>100</Label>
        {dots.map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: rn(v) - 11, top: 349, width: 22, height: 22, borderRadius: '50%', background: GOLD, opacity: ease(f, dotAt(i), 6) }} />
        ))}
        {pins.map(([v, s]) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: rn(v) - 19, top: 341, width: 38, height: 38, borderRadius: '50%', background: GOLD, boxShadow: '0 4px 12px rgba(245,166,35,0.5)', transform: `scale(${pop(f, s)})` }} />
            <div style={{ position: 'absolute', left: rn(v) - 60, top: 270 - 40, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GOLD, opacity: ease(f, s, 8) }}>{v}</div>
          </div>
        ))}
        {hop(9, 15, wd(scene, 4, 'every'))}
        {hop(3, 9, wd(scene, 4, 'every') - 6)}
        <Label x={(rn(9) + rn(15)) / 2 + 30} y={170} start={wd(scene, 4, 'every')} size={48} color={GOLD}>every 6</Label>
        <div style={{ position: 'absolute', left: rn(99) - 19, top: 341, width: 38, height: 38, borderRadius: '50%', background: GOLD, transform: `scale(${pop(f, wd(scene, 4, 'ninety-nine'))})` }} />
        <Label x={rn(99) - 40} y={228} start={wd(scene, 4, 'ninety-nine')} size={52} color={GOLD}>99</Label>
      </Win>
      <Win from={wd(scene, 5, 'ninety-nine') - 4} to={L6 + 24}>
        <EqSplit x={100} y={470} parts={[[T`99 - 3 =`, wd(scene, 5, 'ninety-nine')], [T`96`, wd(scene, 5, 'ninety-six')]]} />
        <EqSplit x={100} y={565} parts={[[T`96 \div 6 =`, wd(scene, 5, 'sixteen')], [T`16`, wd(scene, 5, 'sixteen') + 14]]} />
        <EqSplit x={100} y={660} parts={[[T`16 + 1 =`, wd(scene, 5, 'count')], [T`17`, wd(scene, 5, 'seventeen')]]} lastColor={OK} />
        <Chip x={640} y={668} start={wd(scene, 5, 'first')} color={GOLD} soft size={48}>count the first spot</Chip>
      </Win>
      <Label x={960} y={300} start={Math.max(wd(scene, 6, 'when'), L6 + 24)} size={84} weight={900} color={GRN}>When to use it</Label>
      <Chip x={960} y={470} center start={wd(scene, 7, 'when')} color={VIO} soft size={48}>Don&apos;t know the decimals? Make one fraction, then long divide.</Chip>
      <Chip x={960} y={560} center start={wd(scene, 7, 'check')} color={VIO} soft size={48}>Or to check your answer</Chip>
      <div style={{ display: 'none' }}>{L7}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const cur = [0, 1, 2, 2, 2, 3, 3, 4].map((v, i) => (f >= L(i) ? v : -1)).reduce((a, b) => Math.max(a, b), -1);
  const op = (c: number) => (c === cur ? 1 : 0.35);
  const L6 = L(7);
  const hide = (v: number) => (1 - ease(f, L6 - 4, 8)) * v;
  const CW = 900, CH = 340;
  const X = [60, 960], Y = [130, 475];
  const hdr = (x: number, y: number, t: string, s: number) => (
    <div style={{ position: 'absolute', left: x + 30, top: y + 18, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, s, 8) }}>{t}</div>
  );
  return (
    <>
      <div style={{ opacity: hide(1) }}>
        {/* A */}
        <Card x={X[0]} y={Y[0]} w={CW} h={CH} start={L(0)} op={op(0)} />
        <div style={{ opacity: op(0) }}>
          {hdr(X[0], Y[0], 'A · 1', L(0))}
          <TileRow x={X[0] + 40} y={Y[0] + 110} items={D('219780', lin(L(0) + 24, L(0) + 44, 6), [2], () => L(0) + 52)} />
          <Chip x={X[0] + 40 + BW + 24} y={Y[0] + 108} start={wd(scene, 0, 'one', 1)} color={RED} soft size={48}>×1</Chip>
          <Label x={X[0] + 40} y={Y[0] + 215} center={false} start={wd(scene, 0, 'need') + 4} size={48} color={RED}>need 100, not 6</Label>
        </div>
        {/* B */}
        <Card x={X[1]} y={Y[0]} w={CW} h={CH} start={L(1)} op={op(1)} />
        <div style={{ opacity: op(1) }}>
          {hdr(X[1], Y[0], 'B · 16', L(1))}
          <Label x={X[1] + 30} y={Y[0] + 90} center={false} start={wd(scene, 1, 'sixteen')} size={48}>16 blocks → 16 nines</Label>
          <TileRow x={X[1] + 40} y={Y[0] + 190} items={D('2197', (i) => wd(scene, 1, ['two', 'one', 'nine', 'seven'][i]) + 2, [], undefined).map((t, i) => (i === 2 ? { ...t, red: wd(scene, 1, 'nine') + 8 } : t))} />
          <Label x={X[1] + 40 + 4 * (TS + G) + 16} y={Y[0] + 196} center={false} start={wd(scene, 1, 'nine') + 10} size={48} color={RED}>9 not counted</Label>
        </div>
        {/* D */}
        <Card x={X[0]} y={Y[1]} w={CW} h={CH} start={L(2)} op={op(2)} />
        <div style={{ opacity: op(2) }}>
          {hdr(X[0], Y[1], 'D · 18', L(2))}
          <EqSplit x={X[0] + 30} y={Y[1] + 94} parts={[[T`100 \div 6 \approx 16.7`, wd(scene, 2, 'hundred')], [T`\to 17`, wd(scene, 3, 'seventeen')]]} size={56} />
          <EqSplit x={X[0] + 30} y={Y[1] + 172} parts={[[T`17 + 1 =`, wd(scene, 3, 'add')], [T`18`, wd(scene, 3, 'eighteen') + 4]]} size={56} />
          <Strike x={X[0] + 30} y={Y[1] + 212} w={310} start={wd(scene, 4, 'only')} />
          <EqSplit x={X[0] + 30} y={Y[1] + 255} parts={[[T`17 \times 6 = 102`, wd(scene, 4, 'hundred')]]} size={56} />
          <Label x={X[0] + 470} y={Y[1] + 260} center={false} start={wd(scene, 4, 'hundred') + 14} size={48} color={RED}>102 &gt; 100</Label>
          <Chip x={X[0] + 540} y={Y[1] + 18} start={wd(scene, 4, 'sixteen')} color={OK} size={48}>only 16 fit</Chip>
        </div>
        {/* E */}
        <Card x={X[1]} y={Y[1]} w={CW} h={CH} start={L(5)} op={op(3)} />
        <div style={{ opacity: op(3) }}>
          {hdr(X[1], Y[1], 'E · 33', L(5))}
          {f < wd(scene, 6, 'but') + 2 ? (
            <TileRow x={X[1] + 30} y={Y[1] + 100} items={Array.from({ length: 10 }, (_, i) => ({ t: i % 3 === 2 ? '9' : '', at: wd(scene, 5, 'every') + i * 2, dash: true }))} op={0.7} />
          ) : (
            <TileRow x={X[1] + 30} y={Y[1] + 100} items={'2197802197'.split('').map((c, i) => ({ t: c, at: wd(scene, 6, 'but') + 2, ring: c === '9' ? wd(scene, 6, 'but') + 6 : undefined }))} />
          )}
          <Label x={X[1] + 30} y={Y[1] + 185} center={false} start={wd(scene, 5, 'every')} size={48} color={MET} end={wd(scene, 6, 'but')}>imagined</Label>
          <EqSplit x={X[1] + 30} y={Y[1] + 240} parts={[[T`100 \div 3 = 33 \text{ R } 1`, wd(scene, 6, 'hundred')]]} size={56} />
        </div>
      </div>
      {/* L7: warning */}
      <Card x={310} y={170} w={1300} h={520} start={L6} color={AMB} />
      <EqSplit x={360} y={200} parts={[[T`\dfrac{1}{13} =`, wd(scene, 7, 'one', 1)]]} size={72} />
      <TileRow x={360} y={410} items={[{ t: '0.', at: wd(scene, 7, 'thirteen') }]} />
      <TileRow x={460} y={410} items={D('076923', () => wd(scene, 7, 'thirteen') + 6, [3], () => wd(scene, 7, 'seventeen') - 12)} />
      <TileRow x={460 + BP} y={410} items={D('076923', () => wd(scene, 7, 'thirteen') + 10, [3], () => wd(scene, 7, 'seventeen') - 6)} op={0.8} />
      <TileRow x={460 + 2 * BP - 24} y={410} items={[{ t: '…', at: wd(scene, 7, 'thirteen') + 12 }]} />
      <Chip x={960} y={555} center start={wd(scene, 7, 'seventeen')} color={AMB} size={48}>17 nines in 100 digits too: luck!</Chip>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ w: number; h: number; x: number; y: number; start: number; size: number }> = ({ w, h, x, y, start, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 10) }}>
      <Tex tex={T`\dfrac{1}{7} + \dfrac{1}{11}`} size={size} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={wd(scene, 0, 'your')} color={GRN} size={50}>Your turn!</Chip>
    <VarCard x={360} y={250} w={1200} h={290} start={wd(scene, 0, 'one')} size={120} />
    <div style={{ position: 'absolute', left: 960, top: 600, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, opacity: ease(useCurrentFrame(), at(scene, 1), 10) }}>
      <Mark on={wd(scene, 1, 'forty')}>First <Tex tex="40" size={56} /> digits after the decimal point</Mark>: how many <Mark on={wd(scene, 1, 'threes')}><Tex tex="3" size={56} />s</Mark>?
    </div>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VarCard x={60} y={270} w={1180} h={260} start={0} size={100} />
    <div style={{ position: 'absolute', left: 60, top: 570, width: 1180, fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
      First <Tex tex="40" size={52} /> digits after the decimal point: how many <Tex tex="3" size={52} />s?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ans = wd(scene, 4, 'fourteen');
  const sm = lin(wd(scene, 0, 'zero', 1) + 2, wd(scene, 0, 'zero', 1) + 80, 6);
  const A = lin(wd(scene, 1, 'one') + 2, wd(scene, 1, 'one') + 50, 6);
  const B = lin(wd(scene, 1, 'zero', 1) + 2, wd(scene, 1, 'zero', 1) + 74, 6);
  const R = lin(wd(scene, 1, 'two') + 2, wd(scene, 1, 'two') + 80, 6);
  const blkAt = wd(scene, 0, 'six-digit');
  const ring3 = [wd(scene, 2, 'two') + 4, wd(scene, 2, 'threes') - 6];
  const cx = 160;
  const d = (i: number) => wd(scene, 3, ['two', 'three', 'three', 'seven'][i]);
  const plus2 = wd(scene, 3, 'two', 1);
  void L1; void L2;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 190 }}><Row1 start={wd(scene, 0, 'one')} tex={T`\dfrac{1}{11} =`} /></div>
      <TileRow x={360} y={222} items={[{ t: '0.', at: wd(scene, 0, 'zero') }]} />
      <TileRow x={460} y={222} items={[{ t: '0', at: wd(scene, 0, 'zero') + 2 }, { t: '9', at: wd(scene, 0, 'nine') + 2 }, ...['0', '9', '0', '9'].map((t, i) => ({ t, at: wd(scene, 0, 'repeating') + i * 4 }))]} />
      <TileRow x={460 + BP - 24} y={222} items={[{ t: '…', at: wd(scene, 0, 'repeating') + 8 }]} />
      <Brk x={460} y={304} w={BW} start={blkAt} label="6 digits" labelAt={blkAt + 4} />
      <div style={{ display: 'none' }}>{sm(0)}</div>
      {/* column addition */}
      <Col x={cx} y={400} chars="142857" starts={Array.from({ length: 6 }, (_, i) => A(i))} size={72} />
      <Col x={cx} y={480} chars="090909" starts={Array.from({ length: 6 }, (_, i) => B(i))} size={72} />
      <Label x={90} y={480} start={wd(scene, 1, 'plus')} size={72} color={GRN}>+</Label>
      <div style={{ position: 'absolute', left: 110, top: 565, width: 470, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, wd(scene, 1, 'plus'), 10) }} />
      <Col x={cx} y={575} chars="233766" starts={Array.from({ length: 6 }, (_, i) => R(i))} size={72} />
      {[1, 2].map((k, j) => f >= ring3[j] && (
        <div key={k} style={{ position: 'absolute', left: cx + k * 62 + 2, top: 585, width: 58, height: 76, boxSizing: 'border-box', borderRadius: 14, border: `6px solid ${GOLD}`, background: GOLD_SOFT, transform: `scale(${Math.min(1.1, pop(f, ring3[j]))})` }} />
      ))}
      <EqSplit x={720} y={420} parts={[[T`142857`, wd(scene, 1, 'one') + 4], [T`{} + 090909`, wd(scene, 1, 'plus')], [T`= 233766`, wd(scene, 1, 'is')]]} size={60} />
      <EqSplit x={720} y={535} parts={[[T`6 \times 6 =`, wd(scene, 2, 'six')], [T`36`, wd(scene, 2, 'thirty-six')]]} size={60} />
      <EqSplit x={720} y={625} parts={[[T`6 \times 2 =`, wd(scene, 2, 'so')], [T`12`, wd(scene, 2, 'twelve')]]} size={60} />
      {/* leftover stub */}
      <Chip x={160} y={700} start={wd(scene, 3, 'four')} color={AMB} soft size={48} end={INF}>4 left</Chip>
      <TileRow x={420} y={706} items={['2', '3', '3', '7'].map((t, i) => ({ t, at: d(i) + 2, ring: t === '3' ? d(i) + 8 : undefined }))} />
      <Chip x={760} y={708} start={plus2} color={OK} size={56}>+2</Chip>
      <EqSplit x={1000} y={700} parts={[[T`12 + 2 =`, wd(scene, 3, 'so')]]} size={60} end={INF} />
      {f >= wd(scene, 3, 'so') && (
        <div style={{ position: 'absolute', left: 1360, top: 706, width: 150, height: 86, boxSizing: 'border-box', borderRadius: 18, border: f >= ans ? `5px solid ${OK}` : `5px dashed ${MET}`, background: f >= ans ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `scale(${f >= ans ? Math.min(1.12, pop(f, ans)) : 1})` }}>
          {f >= ans ? '14' : ''}
        </div>
      )}
      <Confetti x={1435} y={750} start={end} seed={14} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L3 + L4}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={260} start={wd(scene, 0, 'add')} end={L2} size={76} weight={900}>Add repeating decimals</Label>
      <Label x={960} y={370} start={wd(scene, 0, 'block')} end={L2} size={60} weight={800} color={GRN}>block by block</Label>
      <Chip x={960} y={510} center start={wd(scene, 0, 'then')} end={L2} color={VIO} soft size={56}>full blocks + the leftover digits</Chip>
      <Label x={960} y={250} start={wd(scene, 1, 'always')} end={L3 + 400} size={80} weight={900} color={RED}>Check the leftover!</Label>
      <TileRow x={960 - 156} y={440} items={Array.from({ length: 4 }, (_, i) => ({ t: '', at: wd(scene, 1, 'leftover') + i * 3, dash: true }))} />
      <Mag x={960 + 180} y={400} s={1} start={wd(scene, 1, 'leftover') + 12} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-decimals': Decimals,
  'sol1-add': Add,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the fractions over blank digit tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Hunt Them', <span key="u" style={{ color: RED }}>Down!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ background: '#fff', borderRadius: 32, padding: '30px 44px 22px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`\dfrac{1}{7} + \dfrac{1}{13}`} size={100} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {['0.', '?', '?', '?', '?', '?', '?'].map((t, i) => (
          <div key={i} style={{ width: 84, height: 100, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: i === 0 ? NEU : VT, color: i === 0 ? C.ink : VIO, border: `5px solid ${i === 0 ? '#cfd4e2' : VIO}` }}>{t}</div>
        ))}
      </div>
      <svg width={170} height={170} viewBox="0 0 150 150" style={{ position: 'absolute', right: -10, bottom: 10 }}>
        <circle cx={60} cy={60} r={44} fill="rgba(245,166,35,0.18)" stroke={GOLD} strokeWidth={12} />
        <line x1={92} y1={92} x2={136} y2={136} stroke={GOLD} strokeWidth={16} strokeLinecap="round" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
