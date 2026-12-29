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

export const SLUG = '2026-12-24-ninths-digits-added-up';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = '#f5a524';
const GOLD_SOFT = 'rgba(245, 165, 36, 0.30)';
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of one word in line i (words.json); throws when it is not there. */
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
/** n frames spread evenly from a to b. */
const lin = (a: number, b: number, n: number) => (i: number) => Math.round(a + ((b - a) * i) / Math.max(1, n - 1));

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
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

/** Bracket under a block (width w) with an optional label. */
const Brk: React.FC<{ x: number; y: number; w: number; start: number; label?: string; color?: string }> = ({ x, y, w, start, label, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <>
      <svg width={w} height={24} style={{ position: 'absolute', left: x, top: y, opacity: p, overflow: 'visible' }}>
        <path d={`M2 2 V18 H${w - 2} V2`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      {label && <div style={{ position: 'absolute', left: x, top: y + 28, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: p }}>{label}</div>}
    </>
  );
};

// ---------- the digit grid ----------
const GX = 420, CW = 90, CH = 84;
const R1 = '111111111111', R2 = '010101010101', R3 = '001001001001', TOT = '122213122213';
const ROWC = [GRN, VIO, ORG];
type GC = { t: string; at: number; ring?: number; dash?: boolean };
const gc = (s: string, t: (i: number) => number): GC[] => s.split('').map((c, i) => ({ t: c, at: t(i) }));
const Cells: React.FC<{ y: number; items: GC[]; color: string; x0?: number; cw?: number; ch?: number; size?: number }> = ({ y, items, color, x0 = GX, cw = CW, ch = CH, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.at) return null;
        const p = ease(f, it.at, 8);
        const ring = it.ring !== undefined && f >= it.ring;
        const rp = ring && it.ring !== undefined ? 1 + 0.12 * Math.sin(Math.PI * ease(f, it.ring, 14)) : 1;
        const nz = it.t !== '0' && it.t !== '';
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * cw, top: y, width: cw, height: ch, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: p,
            color: it.dash ? MET : it.t === '?' ? VIO : nz ? color : '#b4bacb',
            background: ring ? GOLD_SOFT : it.dash ? '#fff' : nz ? NEU : '#f6f7fa',
            border: `${ring ? 6 : 3}px ${it.dash ? 'dashed' : 'solid'} ${ring ? ORG : it.dash ? '#b9bfd0' : '#cfd4e2'}`,
            borderRadius: 14, transform: `scale(${(0.85 + 0.15 * p) * rp})`, zIndex: ring ? 2 : 1 }}>
            {it.t}
          </div>
        );
      })}
    </>
  );
};
/** Row label "1/9 = 0." left of the grid. */
const RowLab: React.FC<{ y: number; tex: string; start: number; size?: number; ch?: number }> = ({ y, tex, start, size = 56, ch = CH }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y + ch / 2 - size * 0.65, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};
const FR = [T`1/9 = 0.`, T`1/99 = 0.`, T`1/999 = 0.`];
/** Thick line after box 6. */
const Mid: React.FC<{ y: number; h: number; start: number }> = ({ y, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: GX + 6 * CW - 4, top: y, width: 8, height: h, borderRadius: 4, background: MET, opacity: ease(f, start, 10), zIndex: 3 }} />;
};
const Dots: React.FC<{ y: number; start: number; x?: number }> = ({ y, start, x = GX + 12 * CW + 14 }) => (
  <Label x={x} y={y} start={start} center={false} size={60} color={MET} weight={900}>…</Label>
);

// ---------- the question card ----------
const FRQ = T`\dfrac{1}{9} + \dfrac{1}{99} + \dfrac{1}{999}`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px 46px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      What is the sum of the {mk(m2, <>first <Tex tex="12" size={sz} /> digits after the decimal point</>)} in
      <div style={{ marginTop: 22, whiteSpace: 'nowrap' }}>{mk(m1, <Tex tex={FRQ} size={sz} />)}?</div>
    </div>
  );
};
const CHOICES = ['12', '18', '22', '24', '36'];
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const end = wd(scene, 0, 'end');
  return (
    <>
      {[0, 1, 2].map((r) => (
        <div key={r}>
          <RowLab y={230 + r * 150} tex={FR[r]} start={r * 6} size={50} />
          <Cells y={230 + r * 150} color={ROWC[r]} items={Array.from({ length: 14 }, (_, i) => ({ t: '?', at: lin(10 + r * 4, end + 6, 14)(i) }))} />
          <Dots y={230 + r * 150 - 2} start={end + 6} x={GX + 14 * CW + 14} />
        </div>
      ))}
      <Label x={960} y={720} start={wd(scene, 0, 'add')} size={64} weight={900} color={VIO}>Add up their digits?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['twelve', 'eighteen', 'twenty-two', 'twenty-four', 'thirty-six'].map((w) => wd(scene, 3, w));
  const cardAt = [wd(scene, 1, 'nine'), wd(scene, 1, 'ninety-nine'), wd(scene, 1, 'hundred')];
  return (
    <>
      <QCard y={140} w={1800} sz={54} m1={wd(scene, 1, 'add')} m2={wd(scene, 2, 'first')} />
      <ChoiceRow x={60} y={465} size={54} pulses={pulses} />
      {[0, 1, 2].map((k) => (
        <Win key={k} from={cardAt[k]}>
          <div style={{ position: 'absolute', left: 330 + k * 460, top: 620, width: 360, height: 210, boxSizing: 'border-box', background: '#fff', border: `6px solid ${ROWC[k]}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={[T`\dfrac{1}{9}`, T`\dfrac{1}{99}`, T`\dfrac{1}{999}`][k]} size={64} />
          </div>
          {k > 0 && <div style={{ position: 'absolute', left: 330 + k * 460 - 100, top: 657, width: 100, textAlign: 'center', fontSize: 100, fontWeight: 900, color: MET }}>+</div>}
        </Win>
      ))}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tAt = wd(scene, 0, 'total');
  const dAt = wd(scene, 0, 'decimal');
  const fAt = wd(scene, 1, 'first');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={422} size={48} />
      <Label x={60} y={550} center={false} start={wd(scene, 0, 'first')} size={56} color={GRN}>Job 1: add the fractions</Label>
      <Label x={800} y={550} center={false} start={wd(scene, 1, 'then')} size={56} color={VIO}>Job 2: add the first 12 digits</Label>
      <Label x={60} y={645 + 10} center={false} start={tAt} size={56}>total = 0.</Label>
      <Cells y={645} color={C.ink} items={Array.from({ length: 12 }, (_, i) => ({ t: '', at: lin(tAt + 6, dAt, 12)(i), dash: true }))} />
      <Brk x={GX} y={737} w={12 * CW} start={fAt} color={VIO} label="first 12 digits" />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={620} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: find the block ----------
const RT = [260, 380, 500];
const Decimals: SceneComponent = ({ scene }) => {
  const at1 = [
    lin(wd(scene, 1, 'so') + 10, wd(scene, 1, 'forever') - 4, 12),
    (i: number) => (i < 6 ? wd(scene, 3, i % 2 ? 'one' : 'zero', i >> 1) : lin(wd(scene, 3, 'forever') + 4, wd(scene, 3, 'second'), 6)(i - 6)),
    lin(wd(scene, 4, 'three') + 6, wd(scene, 4, 'third'), 12),
  ];
  const rows = [R1, R2, R3];
  return (
    <>
      <EqSplit x={60} y={125} parts={[[T`10 \div 9 =`, wd(scene, 0, 'ten')], [T`1`, wd(scene, 0, 'one', 1)], [T`\text{r } 1`, wd(scene, 0, 'remainder')]]} />
      <EqSplit x={590} y={125} parts={[[T`100 \div 99 =`, wd(scene, 2, 'hundred')], [T`1`, wd(scene, 2, 'one', 2)], [T`\text{r } 1`, wd(scene, 2, 'remainder')]]} />
      <EqSplit x={1200} y={125} parts={[[T`1000 \div 999 =`, wd(scene, 4, 'works')], [T`1`, wd(scene, 4, 'same')], [T`\text{r } 1`, wd(scene, 4, 'way') + 6]]} />
      <Label x={60} y={680} center={false} start={wd(scene, 2, 'two')} size={52} color={VIO}>2 zeros in 100: 2 places at a time</Label>
      <Label x={60} y={755} center={false} start={wd(scene, 4, 'three')} size={52} color={ORG}>3 zeros in 1000: 3 places at a time</Label>
      {rows.map((s, r) => (
        <div key={r}>
          <RowLab y={RT[r]} tex={FR[r]} start={[wd(scene, 0, 'one'), wd(scene, 2, 'one'), wd(scene, 4, 'one')][r]} />
          <Cells y={RT[r]} color={ROWC[r]} items={gc(s, at1[r])} />
        </div>
      ))}
      <Dots y={RT[0] + 6} start={wd(scene, 1, 'forever')} />
      <Dots y={RT[1] + 6} start={wd(scene, 3, 'forever') + 10} />
      <Dots y={RT[2] + 6} start={wd(scene, 4, 'third')} />
    </>
  );
};

// ---------- solution 1: add ----------
const AT = [190, 310, 430]; // rows
const TY = 590; // total row
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const six = wd(scene, 0, 'six', 1);
  const band = lin(wd(scene, 1, 'add'), wd(scene, 1, 'column') + 6, 6);
  const tot = [wd(scene, 2, 'one'), wd(scene, 2, 'two', 0), wd(scene, 2, 'two', 1), wd(scene, 2, 'two', 2), wd(scene, 2, 'one', 1), wd(scene, 2, 'three')];
  const rep = lin(wd(scene, 3, 'six-digit'), wd(scene, 3, 'repeating'), 6);
  const glow = (r: number, s: number) => {
    const o = ease(f, s, 8) * (1 - ease(f, s + 40, 10));
    return <div key={r} style={{ position: 'absolute', left: GX - 8, top: AT[r] - 8, width: 12 * CW + 16, height: CH + 16, boxSizing: 'border-box', border: `6px solid ${ROWC[r]}`, borderRadius: 18, opacity: o }} />;
  };
  return (
    <>
      {[R1, R2, R3].map((s, r) => (
        <div key={r}>
          <RowLab y={AT[r]} tex={FR[r]} start={0} />
          <Cells y={AT[r]} color={ROWC[r]} items={gc(s, () => 0)} />
        </div>
      ))}
      {glow(1, wd(scene, 0, 'two'))}
      {glow(2, wd(scene, 0, 'three'))}
      {f >= six && (
        <>
          <div style={{ position: 'absolute', left: GX - 10, top: AT[0] - 14, width: 6 * CW + 20, height: TY + CH - AT[0] + 28, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 22, opacity: ease(f, six, 10), zIndex: 4 }} />
          <Label x={GX + 3 * CW} y={104} start={six} size={52} color={VIO}>6 places</Label>
        </>
      )}
      {[0, 1, 2, 3, 4, 5].map((c) => (
        <div key={c} style={{ position: 'absolute', left: GX + c * CW, top: AT[0] - 6, width: CW, height: TY + CH - AT[0] + 12, background: GOLD_SOFT, borderRadius: 12, zIndex: 3, opacity: ease(f, band(c), 6) * (1 - ease(f, band(c) + 26, 8)) }} />
      ))}
      <RowLab y={TY} tex={T`\text{sum} = 0.`} start={wd(scene, 1, 'add')} />
      <div style={{ position: 'absolute', left: 60, top: TY - 22, width: 12 * CW + GX - 60, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, wd(scene, 1, 'add'), 10) }} />
      <Cells y={TY} color={C.ink} items={gc(TOT, (i) => (i < 6 ? tot[i] : rep(i - 6)))} />
      <Chip x={60} y={715} start={wd(scene, 2, 'no')} end={L3} color={VIO} soft size={48}>no column reaches 10: no carry</Chip>
      <Label x={GX + 6 * CW} y={715} start={wd(scene, 3, 'repeating')} size={52} color={VIO}>the same block, again and again</Label>
      <Dots y={TY + 6} start={wd(scene, 3, 'forever')} />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 2);
  const ans = wd(scene, 2, 'twenty-two');
  const one = [wd(scene, 0, 'one', 1), wd(scene, 0, 'two', 0), wd(scene, 0, 'two', 1), wd(scene, 0, 'two', 2), wd(scene, 0, 'one', 2), wd(scene, 0, 'three')];
  return (
    <>
      <RowLab y={170} tex={T`\text{sum} = 0.`} start={0} />
      <Cells y={170} color={C.ink} items={gc(TOT, () => 0)} />
      <Mid y={166} h={92} start={0} />
      <Brk x={GX + 4} y={266} w={6 * CW - 8} start={wd(scene, 0, 'block')} color={VIO} />
      <Label x={GX + 3 * CW} y={298} start={wd(scene, 0, 'eleven')} size={56} color={VIO} weight={900}>11</Label>
      <Brk x={GX + 6 * CW + 4} y={266} w={6 * CW - 8} start={wd(scene, 1, 'two')} color={VIO} />
      <Label x={GX + 9 * CW} y={298} start={wd(scene, 1, 'eleven')} size={56} color={VIO} weight={900}>11</Label>
      <EqSplit x={420} y={380} size={72} parts={[[T`1`, one[0]], [T`+\: 2`, one[1]], [T`+\: 2`, one[2]], [T`+\: 2`, one[3]], [T`+\: 1`, one[4]], [T`+\: 3`, one[5]], [T`= 11`, wd(scene, 0, 'eleven')]]} />
      <EqSplit x={420} y={500} size={80} parts={[[T`2 \times 11 =`, wd(scene, 1, 'two', 1)]]} />
      {f >= wd(scene, 1, 'two', 1) && (
        <div style={{ position: 'absolute', left: 830, top: 500, width: 170, height: 100, boxSizing: 'border-box', borderRadius: 20, border: f >= ans ? `5px solid ${OK}` : `5px dashed ${MET}`, background: f >= ans ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${f >= ans ? Math.min(1.12, pop(f, ans)) : 1})`, opacity: ease(f, wd(scene, 1, 'two', 1), 8) }}>
          {f >= ans ? '22' : ''}
        </div>
      )}
      {f >= at(scene, 2) && <ChoiceRow x={60} y={690} size={48} start={at(scene, 2)} greenAt={wd(scene, 2, 'choice')} />}
      <Confetti x={915} y={550} start={end} seed={22} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L1}</div>
    </>
  );
};

// ---------- solution 2 ----------
const ST = [150, 255, 360];
const STT = 505;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L5 = at(scene, 5), L6 = at(scene, 6);
  const ringAt = (line: number, idx: number[], row: number) => {
    const t = lin(wd(scene, line, 'one', 1) + 4, wd(scene, line, row === 0 ? 'twelve' : row === 1 ? 'six' : 'four') - 4, idx.length);
    return Object.fromEntries(idx.map((k, j) => [k, t(j)])) as Record<number, number>;
  };
  const rg = [ringAt(2, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 0), ringAt(3, [1, 3, 5, 7, 9, 11], 1), ringAt(4, [2, 5, 8, 11], 2)];
  const col = wd(scene, 0, 'number');
  const items = (s: string, r: number): GC[] => s.split('').map((c, i) => ({ t: c, at: 0, ring: rg[r][i] }));
  return (
    <>
      {[R1, R2, R3].map((s, r) => (
        <div key={r}>
          <RowLab y={ST[r]} tex={FR[r]} start={0} size={52} />
          <Cells y={ST[r]} color={ROWC[r]} items={items(s, r)} />
        </div>
      ))}
      <RowLab y={STT} tex={T`\text{sum} = 0.`} start={0} size={52} />
      <div style={{ position: 'absolute', left: 60, top: STT - 22, width: 12 * CW + GX - 60, height: 6, borderRadius: 3, background: C.ink }} />
      <Cells y={STT} color={C.ink} items={gc(TOT, () => 0)} />
      {f >= col && f < L1 && (
        <div style={{ position: 'absolute', left: GX + CW - 6, top: ST[0] - 8, width: CW + 12, height: STT + CH - ST[0] + 16, boxSizing: 'border-box', border: `7px solid ${ORG}`, borderRadius: 20, zIndex: 3, opacity: ease(f, col, 8) * (1 - ease(f, L1 - 7, 7)) }} />
      )}
      <Chip x={420} y={625} start={col} end={L1} color={VIO} soft>2 ones in this column: digit 2</Chip>
      <Label x={420} y={625} center={false} start={wd(scene, 1, 'digit')} end={L2} size={56} color={VIO}>digit sum = number of ones</Label>
      <Label x={GX + 12 * CW + 30} y={ST[0] + 8} center={false} start={wd(scene, 2, 'twelve')} size={64} weight={900} color={GRN}>12</Label>
      <Label x={GX + 12 * CW + 30} y={ST[1] + 8} center={false} start={wd(scene, 3, 'six')} size={64} weight={900} color={VIO}>6</Label>
      <Label x={GX + 12 * CW + 30} y={ST[2] + 8} center={false} start={wd(scene, 4, 'four')} size={64} weight={900} color={ORG}>4</Label>
      <EqSplit x={420} y={625} size={72} lastColor={OK} parts={[[T`12`, wd(scene, 5, 'twelve')], [T`+\: 6`, wd(scene, 5, 'six')], [T`+\: 4`, wd(scene, 5, 'four')], [T`= 22`, wd(scene, 5, 'twenty-two')]]} />
      <Chip x={960} y={735} center start={wd(scene, 6, 'sure')} color={VIO} soft>Sure nothing carries? Just count the ones.</Chip>
      <div style={{ display: 'none' }}>{L5 + L6}</div>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const cur = [0, 1, 2, 2, 3].map((v, i) => (f >= L(i) ? v : -1)).reduce((a, b) => Math.max(a, b), -1);
  const op = (c: number) => (c === cur ? 1 : 0.35);
  const CWD = 880, CHT = 340;
  const X = [60, 960], Y = [130, 490];
  const hdr = (x: number, y: number, t: string, s: number) => (
    <div style={{ position: 'absolute', left: x + 30, top: y + 18, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, s, 8) }}>{t}</div>
  );
  const row = (x: number, y: number, s: string, t: (i: number) => number, color: string, dash = false, ringAt: Record<number, number> = {}) => (
    <Cells x0={x} y={y} cw={60} ch={64} size={48} color={color} items={s.split('').map((c, i) => ({ t: c, at: t(i), dash, ring: ringAt[i] }))} />
  );
  return (
    <>
      {/* A */}
      <Card x={X[0]} y={Y[0]} w={CWD} h={CHT} start={L(0)} op={op(0)} />
      <div style={{ opacity: op(0) }}>
        {hdr(X[0], Y[0], 'A · 12', wd(scene, 0, 'twelve'))}
        {row(X[0] + 40, Y[0] + 110, R1, lin(wd(scene, 0, 'ones'), wd(scene, 0, 'nine'), 12), GRN)}
        <Label x={X[0] + 40} y={Y[0] + 205} center={false} start={wd(scene, 0, 'other')} size={48} color={RED}>the other 2 rows add more</Label>
      </div>
      {/* B */}
      <Card x={X[1]} y={Y[0]} w={CWD} h={CHT} start={L(1)} op={op(1)} />
      <div style={{ opacity: op(1) }}>
        {hdr(X[1], Y[0], 'B · 18', L(1))}
        <EqSplit x={X[1] + 40} y={Y[0] + 100} size={64} parts={[[T`18 =`, wd(scene, 1, 'eighteen')], [T`12`, wd(scene, 1, 'twelve')], [T`+\: 6`, wd(scene, 1, 'six')]]} />
        <Label x={X[1] + 40} y={Y[0] + 205} center={false} start={wd(scene, 1, 'leaves')} size={48} color={RED}>1/999 is left out</Label>
      </div>
      {/* D */}
      <Card x={X[0]} y={Y[1]} w={CWD} h={CHT} start={L(2)} op={op(2)} />
      <div style={{ opacity: op(2) }}>
        {hdr(X[0], Y[1], 'D · 24', L(2))}
        <EqSplit x={X[0] + 40} y={Y[1] + 90} size={60} parts={[[T`24 =`, wd(scene, 2, 'twenty-four')], [T`12 + 6`, wd(scene, 2, 'gave')], [T`+\: 6`, wd(scene, 2, 'six')]]} />
        <Label x={X[0] + 40} y={Y[1] + 200} center={false} start={wd(scene, 2, 'six')} size={48} color={RED}>1/999 gets 6 ones?</Label>
        <Strike x={X[0] + 36} y={Y[1] + 226} w={470} start={wd(scene, 3, 'but')} />
        <Chip x={X[0] + 560} y={Y[1] + 190} start={wd(scene, 3, 'four')} color={OK} size={48}>only 4 fit</Chip>
      </div>
      {/* E */}
      <Card x={X[1]} y={Y[1]} w={CWD} h={CHT} start={L(4)} op={op(3)} />
      <div style={{ opacity: op(3) }}>
        {hdr(X[1], Y[1], 'E · 36', L(4))}
        <Win from={wd(scene, 4, 'three')} to={wd(scene, 4, 'only')}>
          {row(X[1] + 40, Y[1] + 100, '333333333333', lin(wd(scene, 4, 'three'), wd(scene, 4, 'ones'), 12), MET, true)}
          <Label x={X[1] + 40} y={Y[1] + 195} center={false} start={wd(scene, 4, 'three')} size={48} color={RED}>3 ones in every column?</Label>
        </Win>
        <Win from={wd(scene, 4, 'only')}>
          {row(X[1] + 40, Y[1] + 100, TOT, () => wd(scene, 4, 'only'), C.ink, false, { 5: wd(scene, 4, 'six'), 11: wd(scene, 4, 'twelve') })}
          <Label x={X[1] + 40} y={Y[1] + 195} center={false} start={wd(scene, 4, 'places')} size={48} color={OK}>only places 6 and 12</Label>
        </Win>
      </div>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ w: number; h: number; x: number; y: number; start: number; size: number }> = ({ w, h, x, y, start, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 10) }}>
      <Tex tex={T`\dfrac{1}{9} + \dfrac{1}{99} + \dfrac{1}{9999}`} size={size} />
    </div>
  );
};
const VW = 54, VH = 70, VY = [200, 320, 440];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={wd(scene, 0, 'your')} color={GRN} size={50}>Your turn!</Chip>
    <VarCard x={260} y={250} w={1400} h={260} start={wd(scene, 0, 'one')} size={80} />
    <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 600, opacity: ease(useCurrentFrame(), at(scene, 1), 10) }}>
      <Mark on={wd(scene, 1, 'twenty')}>First <Tex tex="20" size={56} /> digits after the decimal point</Mark>: add them up
    </div>
    <Label x={330} y={680} center={false} start={wd(scene, 1, 'first')} size={56}>0.</Label>
    <Cells y={670} x0={GX} cw={VW} ch={VH} size={48} color={C.ink} items={Array.from({ length: 20 }, (_, i) => ({ t: '', at: lin(wd(scene, 1, 'first'), wd(scene, 1, 'point'), 20)(i), dash: true }))} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VarCard x={60} y={270} w={1300} h={240} start={0} size={74} />
    <div style={{ position: 'absolute', left: 60, top: 570, width: 1180, fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
      First <Tex tex="20" size={52} /> digits after the decimal point: add them up
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const ans = wd(scene, 4, 'thirty-five');
  const V1 = '1'.repeat(20), V2 = '01'.repeat(10), V3 = '0001'.repeat(5);
  const FV = [T`1/9 = 0.`, T`1/99 = 0.`, T`1/9999 = 0.`];
  const t3 = lin(wd(scene, 0, 'fourth'), wd(scene, 0, 'place') + 8, 20);
  const t1 = lin(wd(scene, 1, 'one'), wd(scene, 1, 'twenty', 1), 20);
  const t2 = lin(wd(scene, 2, 'one'), wd(scene, 2, 'ten'), 20);
  const p = wd(scene, 3, 'is');
  return (
    <>
      <RowLab y={VY[0]} tex={FV[0]} start={wd(scene, 1, 'one')} ch={VH} size={50} />
      <Cells y={VY[0]} x0={GX} cw={VW} ch={VH} size={48} color={GRN} items={gc(V1, t1)} />
      <RowLab y={VY[1]} tex={FV[1]} start={wd(scene, 2, 'one')} ch={VH} size={50} />
      <Cells y={VY[1]} x0={GX} cw={VW} ch={VH} size={48} color={VIO} items={gc(V2, t2)} />
      <RowLab y={VY[2]} tex={FV[2]} start={wd(scene, 0, 'new')} ch={VH} size={50} />
      <Cells y={VY[2]} x0={GX} cw={VW} ch={VH} size={48} color={ORG} items={gc(V3, t3)} />
      <Label x={GX + 20 * VW + 30} y={VY[0] + 2} center={false} start={wd(scene, 1, 'twenty', 1)} size={64} weight={900} color={GRN}>20</Label>
      <Label x={GX + 20 * VW + 30} y={VY[1] + 2} center={false} start={wd(scene, 2, 'ten')} size={64} weight={900} color={VIO}>10</Label>
      <Label x={GX + 20 * VW + 30} y={VY[2] + 2} center={false} start={wd(scene, 2, 'five')} size={64} weight={900} color={ORG}>5</Label>
      <Chip x={420} y={610} start={wd(scene, 0, 'no')} end={at(scene, 3)} color={VIO} soft>3 rows: at most 3 ones in a column, no carry</Chip>
      <EqSplit x={420} y={610} size={72} parts={[[T`20`, wd(scene, 3, 'twenty')], [T`+\: 10`, wd(scene, 3, 'ten')], [T`+\: 5`, wd(scene, 3, 'five')], [T`=`, p]]} />
      {f >= p && (
        <div style={{ position: 'absolute', left: 990, top: 605, width: 170, height: 100, boxSizing: 'border-box', borderRadius: 20, border: f >= ans ? `5px solid ${OK}` : `5px dashed ${MET}`, background: f >= ans ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${f >= ans ? Math.min(1.12, pop(f, ans)) : 1})`, opacity: ease(f, p, 8) }}>
          {f >= ans ? '35' : ''}
        </div>
      )}
      <Confetti x={1075} y={655} start={end} seed={35} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const PT = [200, 310, 420], PTT = 540;
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const rowIn = lin(wd(scene, 0, 'line'), wd(scene, 0, 'repeating') + 10, 6);
  const tin = lin(wd(scene, 1, 'add'), wd(scene, 1, 'row') + 10, 6);
  const fr = wd(scene, 0, 'pattern');
  return (
    <>
      <Win to={L2}>
      {[R1, R2, R3].map((s, r) => (
        <div key={r}>
          <RowLab y={PT[r]} tex={FR[r]} start={wd(scene, 0, 'line')} />
          <Cells y={PT[r]} color={ROWC[r]} items={gc(s.slice(0, 6), rowIn)} />
          <Dots y={PT[r] + 6} start={wd(scene, 0, 'repeating') + 10} x={GX + 6 * CW + 14} />
        </div>
      ))}
      {f >= fr && (
        <>
          <div style={{ position: 'absolute', left: GX - 10, top: PT[0] - 14, width: 6 * CW + 20, height: PTT + CH - PT[0] + 28, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 22, opacity: ease(f, fr, 10) }} />
          <Label x={GX + 3 * CW} y={120} start={fr} size={52} color={VIO}>the block starts over</Label>
        </>
      )}
      <div style={{ position: 'absolute', left: GX - 20, top: PTT - 22, width: 6 * CW + 40, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, wd(scene, 1, 'add'), 10) }} />
      <Cells y={PTT} color={C.ink} items={gc(TOT.slice(0, 6), tin)} />
      <Chip x={960} y={700} center start={wd(scene, 1, 'nothing')} end={L2} color={VIO} soft>Nothing carries? Add row by row.</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep counting!" />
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
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three fractions, each with unknown digits. No digits, no total, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Endless', <span key="u" style={{ color: RED }}>Digits</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      {[T`\dfrac{1}{9}`, T`\dfrac{1}{99}`, T`\dfrac{1}{999}`].map((t, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ width: 230, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${ROWC[i]}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={t} size={58} />
          </div>
          <div style={{ fontSize: 66, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>0.???…</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
