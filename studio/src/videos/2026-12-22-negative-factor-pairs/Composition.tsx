import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-negative-factor-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // A = m - n (bigger factor)
const VIO = '#7b61ff'; // B = m - 2n (smaller factor)
const OK = C.green;
const RED = '#ef4343';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cg = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cv = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const cr = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Straight horizontal bracket with a label above it. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 16} L${x1},${y} L${xe},${y} M${xe},${y + 16} L${xe},${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Ov>
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={p}>
        <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
        <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
      </g>
    </Ov>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <Ov>
      <path d={`M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}`} fill="none" stroke={OK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </Ov>
  );
};


// ---------- shared pieces ----------
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = (p) => (
  <Label {...p} />
);

const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }}>{children}</div>;
};

/** Colored soft box with a Tex label. */
const TagBox: React.FC<{ x: number; y: number; tex: string; color: string; start: number; end?: number; size?: number; w?: number; center?: boolean }> = ({ x, y, tex, color, start, end = INF, size = 52, w, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, background: '#fff', border: `6px solid ${color}`, borderRadius: 22, padding: '4px 22px', whiteSpace: 'nowrap', opacity: fade(f, start, end), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Rows: React.FC<{ start?: number }> = ({ start = -99 }) => (
  <>
    <Eq x={1330} y={96} tex={T`n=${cg('A')}-${cv('B')}`} start={start} size={52} />
    <Eq x={1330} y={160} tex={T`m=${cg('A')}+n`} start={start + (start > -50 ? 14 : 0)} size={52} />
  </>
);

const CHOICES = ['7', '14', '15', '28', '30'];
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; litAt?: number; lit?: number; size?: number }> = ({ x, y, starts, litAt = INF, lit = 1, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const on = i === lit && f >= litAt;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.73, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const EQ = T`m^2-3mn+2n^2=2025`;
const QCard: React.FC<{ eq: string; narrow?: boolean; tp: number; te: number; mk?: number }> = ({ eq, narrow = false, tp, te, mk = INF }) => {
  const f = useCurrentFrame();
  const w = narrow ? 1290 : 1720;
  const x = narrow ? 60 : 100;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 120, width: w, height: 400, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, Math.min(tp, te) - 4, 10) }} />
      <div style={{ position: 'absolute', left: x + 50, top: 150, width: w - 100, fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, tp, 10) }}>
        How many ordered pairs (m, n) of positive integers satisfy this equation?
      </div>
      <div style={{ position: 'absolute', left: x, top: 350, width: w, textAlign: 'center', ...fadeUp(f, te, 10) }}>
        <span style={{ fontSize: 80 }}><Mark on={mk}><Tex tex={eq} size={80} /></Mark></span>
      </div>
    </>
  );
};

// ---------- the divisor ladder ----------
const PAIRS: [number, number][] = [[1, 2025], [3, 675], [5, 405], [9, 225], [15, 135], [25, 81], [27, 75]];
const POS: [number, number][] = [[4049, 2024], [1347, 672], [805, 400], [441, 216], [255, 120], [137, 56], [123, 48]];
const NEG: [number, number][] = [[2023, 2024], [669, 672], [395, 400], [207, 216], [105, 120], [31, 56], [21, 48]];
const LX = (i: number) => 120 + 210 * i;
const CW = 196, CY = 315, CH = 190;
const PY = 575, NY = 708, SH = 124;
const rep = (v: number) => [0, 1, 2, 3, 4, 5, 6].map(() => v);
const NEVER = rep(INF);

const Card: React.FC<{ i: number; start: number; a: string; b: string; hl?: string; hlAt?: number; colored?: boolean; gray?: number; strike?: number; o?: number }> = ({ i, start, a, b, hl, hlAt = INF, colored = false, gray = INF, strike = INF, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = f >= gray;
  const h = hl && f >= hlAt;
  return (
    <>
      <div style={{ position: 'absolute', left: LX(i), top: CY, width: CW, height: CH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, background: g ? '#eceef4' : '#fff', border: `${h ? 8 : 5}px ${g ? 'dashed' : 'solid'} ${h ? hl : g ? C.muted : C.ink}`, borderRadius: 24, fontSize: 48, fontWeight: 900, color: g ? C.muted : C.ink, whiteSpace: 'nowrap', opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
        <span style={{ color: colored && h ? VIO : 'inherit' }}>{a}</span><span style={{ margin: '0 2px' }}>×</span><span style={{ color: colored && h ? GRN : 'inherit' }}>{b}</span>
      </div>
      {f >= strike && (
        <Ov>
          <line x1={LX(i) + 14} y1={CY + CH - 14} x2={LX(i) + 14 + (CW - 28) * ease(f, strike, 10)} y2={CY + CH - 14 - (CH - 28) * ease(f, strike, 10)} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </Ov>
      )}
    </>
  );
};

const Slot: React.FC<{ x: number; y: number; m: string; n: string; tM: number; tN: number; tC: number; color: string; show: number; o?: number; w?: number; zero?: number }> = ({ x, y, m, n, tM, tN, tC, color, show, o = 1, w = CW, zero = INF }) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const filled = f >= Math.min(tM, tN);
  const s = filled ? pop(f, Math.min(tM, tN)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: SH, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, s)})`, background: filled ? '#fff' : 'transparent', border: `${filled ? 5 : 4}px ${filled ? 'solid' : 'dashed'} ${filled ? color : C.line}`, borderRadius: 20, opacity: o * ease(f, show, 8), fontSize: 48, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
      {filled && (
        <>
          <div>({f >= tM ? m : '?'},</div>
          <div style={{ color: f >= zero ? RED : C.ink, textDecoration: f >= zero ? 'line-through' : 'none', textDecorationThickness: 6 }}>{f >= tN ? n : '?'}<span style={{ color: C.ink, textDecoration: 'none' }}>)</span></div>
        </>
      )}
      {f >= tC && (
        <svg width={46} height={46} viewBox="0 0 46 46" style={{ position: 'absolute', right: -14, top: -16, transform: `scale(${pop(f, tC)})` }}>
          <circle cx={23} cy={23} r={23} fill={OK} />
          <path d="M12 24 L20 32 L35 15" stroke="#fff" strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const SignDot: React.FC<{ y: number; sign: string; color: string; start: number; o?: number }> = ({ y, sign, color, start, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 30, top: y + SH / 2 - 29, width: 58, height: 58, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, opacity: o * ease(f, start, 8) }}>{sign}</div>
  );
};

type LadderP = {
  card?: number[]; c45?: number; c45Gray?: number; c45Strike?: number; c45Hl?: number;
  slots?: number; plusM?: number[]; plusN?: number[]; plusC?: number[]; minusM?: number[]; minusN?: number[]; minusC?: number[];
  hl?: number; hlColor?: string; hlAt?: number; colored?: boolean; plusO?: number; minusO?: number; cardO?: number;
};
const Ladder: React.FC<LadderP> = ({
  card = rep(-99), c45 = INF, c45Gray = INF, c45Strike = INF, c45Hl,
  slots = INF, plusM = NEVER, plusN = NEVER, plusC = NEVER, minusM = NEVER, minusN = NEVER, minusC = NEVER,
  hl = -1, hlColor = GRN, hlAt = -99, colored = false, plusO = 1, minusO = 1, cardO = 1,
}) => (
  <>
    {PAIRS.map(([a, b], i) => (
      <Card key={i} i={i} start={card[i]} a={String(a)} b={String(b)} hl={i === hl ? hlColor : undefined} hlAt={hlAt} colored={colored} o={cardO} />
    ))}
    <Card i={7} start={c45} a="45" b="45" gray={c45Gray} strike={c45Strike} hl={c45Hl !== undefined ? RED : undefined} hlAt={c45Hl ?? INF} />
    <SignDot y={PY} sign="+" color={GRN} start={slots} o={plusO} />
    <SignDot y={NY} sign="−" color={RED} start={slots} o={minusO} />
    {PAIRS.map((_, i) => (
      <Slot key={`p${i}`} x={LX(i)} y={PY} m={String(POS[i][0])} n={String(POS[i][1])} tM={plusM[i]} tN={plusN[i]} tC={plusC[i]} color={GRN} show={slots} o={plusO} />
    ))}
    {PAIRS.map((_, i) => (
      <Slot key={`n${i}`} x={LX(i)} y={NY} m={String(NEG[i][0])} n={String(NEG[i][1])} tM={minusM[i]} tN={minusN[i]} tC={minusC[i]} color={RED} show={slots} o={minusO} />
    ))}
  </>
);
/** Fill frames: item `first` at `t0`, the others one by one from `t1`, `gap` frames apart. */
const seq = (first: number, t0: number, t1: number, gap: number) => {
  const order = [0, 1, 2, 3, 4, 5, 6].filter((i) => i !== first);
  const out = rep(INF);
  out[first] = t0;
  order.forEach((i, k) => { out[i] = t1 + k * gap; });
  return out;
};
const FULL_POS = rep(-99);

/** [m-n] × [m-2n] = 2025 boxes. k scales the row (k = 1 → 60 px text). */
const Boxes: React.FC<{ x: number; y: number; k: number; start: number; end?: number; tagAt?: number }> = ({ x, y, k, start, end = INF, tagAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bw1 = 250 * k, bw2 = 320 * k;
  const box = (w: number, tex: string, col: string, bg: string, tag: string) => (
    <div style={{ position: 'relative', width: w, height: 100 * k, boxSizing: 'border-box', border: `${6 * k}px solid ${col}`, background: bg, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={64 * k} color={col} />
      {f >= tagAt && <div style={{ position: 'absolute', left: '50%', top: 100 * k + 4, transform: `translateX(-50%) scale(${pop(f, tagAt)})`, background: col, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>{tag}</div>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22 * k, opacity: fade(f, start, end), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, transformOrigin: '0 50%' }}>
      {box(bw1, 'm-n', GRN, 'rgba(12,194,129,0.14)', 'A')}
      <Tex tex={T`\times`} size={64 * k} />
      {box(bw2, 'm-2n', VIO, 'rgba(123,97,255,0.14)', 'B')}
      <Tex tex={T`=2025`} size={64 * k} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const fl = S(1, 0.1);
  const q = 1 - ease(f, fl, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
        <Tex tex={T`m^2-3mn+2n^2=`} size={108} />
        <div style={{ position: 'relative', width: 340, height: 150 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, height: 150, display: 'flex', alignItems: 'center', fontSize: 108, fontWeight: 900, color: C.muted, opacity: q, transform: `scale(${1 - 0.3 * (1 - q)})` }}>?</div>
          {f >= fl && (
            <div style={{ position: 'absolute', left: 0, top: 0, height: 150, display: 'flex', alignItems: 'center', transform: `scale(${pop(f, fl + 4)})`, transformOrigin: '0 50%' }}>
              <Tex tex="2025" size={108} />
            </div>
          )}
        </div>
      </div>
      <Pill x={620} y={480} center start={S(0, 0.3)} color={GRN} size={68}>m = 2023</Pill>
      <Pill x={1300} y={480} center start={S(0, 0.65)} color={VIO} size={68}>n = 2024</Pill>
      <Txt x={960} y={720} center start={S(1, 0.3)} size={50} color={C.ink}>How many ordered pairs (m, n) of positive integers satisfy this equation?</Txt>
      <Chime start={S(1, 1)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard eq={EQ} tp={S(0, 0.1)} te={S(0, 0.5)} mk={S(1, 0.4)} />
      <ChoiceRow x={150} y={620} starts={[S(3, 0.05), S(3, 0.38), S(3, 0.7), S(4, 0.05), S(4, 0.55)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={110} center tex={EQ} start={-99} size={72} />
      <Pill x={960} y={290} center start={S(0, 0.1)} color={GRN} size={60} soft>positive whole numbers</Pill>
      <Pill x={700} y={420} center start={S(0, 0.4)} color={GRN} size={56}>m &gt; 0</Pill>
      <Pill x={1220} y={420} center start={S(0, 0.6)} color={VIO} size={56}>n &gt; 0</Pill>
      <Eq x={960} y={560} center tex={T`(1,2)\ne(2,1)`} start={S(1, 0.35)} size={104} />
      <Pill x={960} y={730} center start={S(1, 0.7)} color={C.ink} size={50} soft>order matters</Pill>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard eq={EQ} narrow tp={-99} te={-99} />
    <ChoiceRow x={60} y={600} starts={[-99, -99, -99, -99, -99]} size={48} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);
const EQ60 = T`m^2-3mn+2n^2=60`;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard eq={EQ60} narrow tp={-99} te={-99} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: factor ----------
const Sol1Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l4 = S(3, 0.02);
  const swap = ease(f, S(2, 0.45), 14);
  return (
    <>
      <Eq x={160} y={150} tex={T`m^2-3m+2`} start={S(0, 0.25)} end={l4} size={80} />
      <Pill x={160} y={270} start={S(0, 0.6)} end={l4} color={C.muted} size={48} soft>n = 1</Pill>
      <Eq x={860} y={150} tex={T`=(m-1)(m-2)`} start={S(1, 0.2)} end={l4} size={80} />
      {f >= S(2, 0.1) && f < l4 && (
        <div style={{ position: 'absolute', left: 160, top: 358, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: fade(f, S(2, 0.1), l4) }}>
          <Tex tex={T`m^2-3mn+2n^2=`} size={80} />
          <div style={{ position: 'relative', width: 560, height: 110 }}>
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - swap, transform: `translateY(${swap * 22}px)` }}><Tex tex={T`(m-1)(m-2)`} size={80} /></div>
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: swap, transform: `translateY(${(1 - swap) * -22}px)`, whiteSpace: 'nowrap' }}>
              <Tex tex={T`${cg('(m-n)')}${cv('(m-2n)')}`} size={80} />
            </div>
          </div>
        </div>
      )}
      <Boxes x={300} y={330} k={1.5} start={S(3, 0.2)} />
    </>
  );
};

// ---------- solution 1: the gap ----------
const Sol1Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const xB = 650, xA = 1250, ly = 540;
  const l2 = S(1, 0.0);
  return (
    <>
      <Boxes x={120} y={150} k={1} start={-99} tagAt={S(1, 0.15)} />
      <Ov>
        <line x1={300} y1={ly} x2={1600} y2={ly} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
        <circle cx={xB} cy={ly} r={22 * pop(f, S(0, 0.1))} fill={VIO} />
        <circle cx={xA} cy={ly} r={22 * pop(f, S(0, 0.25))} fill={GRN} />
      </Ov>
      <Eq x={xB} y={ly + 40} center tex={T`m-2n`} start={S(0, 0.15)} size={64} color={VIO} />
      <Eq x={xA} y={ly + 40} center tex={T`m-n`} start={S(0, 0.3)} size={64} color={GRN} />
      <Brace x1={xB} x2={xA} y={ly - 70} start={S(0, 0.45)} color={C.ink} label={<Tex tex="n" size={64} />} />
      <Label x={(xB + xA) / 2} y={ly + 130} center start={S(0, 0.65)} size={56} color={C.ink}>n &gt; 0</Label>
      <Pill x={xA} y={ly - 215} center start={S(0, 0.8)} end={l2} color={GRN} size={48}>BIGGER</Pill>
      <Pill x={xA} y={ly - 215} center start={S(1, 0.1)} color={GRN} size={64}>A</Pill>
      <Pill x={xB} y={ly - 215} center start={S(1, 0.25)} color={VIO} size={64}>B</Pill>
      <Rows start={S(1, 0.5)} />
    </>
  );
};

// ---------- solution 1: divisors ----------
const Sol1Div: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const l3 = S(2, 0.0);
  const card = rep(0).map((_, i) => (i === 0 ? S(2, 0.15) : i === 1 ? S(2, 0.33) : S(2, 0.5) + (i - 2) * 9));
  const chip = (x: number, y: number, tex: string, st: number, col: string) => <TagBox key={tex} x={x} y={y} tex={tex} color={col} start={st} end={l3} size={60} w={150} />;
  return (
    <>
      <Eq x={120} y={110} tex={T`2025=45^2=3^4\times5^2`} start={S(0, 0.3)} end={l3 + 2} size={80} />
      {[0, 1, 2, 3, 4].map((i) => chip(420 + 170 * i, 300, `3^{${i}}`, S(1, 0.1 + i * 0.08), GRN))}
      {[0, 1, 2].map((i) => chip(420 + 170 * i, 440, `5^{${i}}`, S(1, 0.45 + i * 0.08), VIO))}
      <Eq x={420} y={590} tex={T`5\times3=15`} start={S(1, 0.75)} end={l3} size={100} />
      <Rows />
      <Ladder card={card} c45={S(3, 0.35)} c45Gray={S(3, 0.55)} c45Strike={S(3, 0.7)} slots={S(2, 0.85)} />
      <Brace x1={120} x2={LX(6) + CW} y={275} start={S(3, 0.1)} color={C.ink} label="7 pairs" />
      <Pill x={LX(7) + CW / 2} y={630} center start={S(3, 0.8)} color={RED} size={48}>n = 0</Pill>
    </>
  );
};

// ---------- solution 1: positive pairs ----------
const Sol1Pos: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const plusN = seq(6, S(0, 0.8), S(2, 0.08), 15);
  const plusM = seq(6, S(1, 0.55), S(2, 0.08) + 4, 15);
  const plusC = seq(6, S(1, 0.75), S(2, 0.08) + 12, 15);
  return (
    <>
      <Rows />
      <Eq x={120} y={100} tex={T`${cg('A=75')},\;${cv('B=27')}`} start={S(0, 0.15)} size={56} />
      <Eq x={640} y={100} tex={T`n=75-27=48`} start={S(0, 0.55)} size={56} />
      <Eq x={120} y={178} tex={T`m=75+48=123`} start={S(1, 0.15)} size={56} />
      <Ladder slots={-99} hl={6} hlColor={GRN} hlAt={S(0, 0.05)} colored plusN={plusN} plusM={plusM} plusC={plusC} />
      <Pill x={1300} y={238} start={S(2, 0.85)} color={GRN} size={42} soft>+ pairs: 7 so far</Pill>
    </>
  );
};

// ---------- solution 1: negative pairs ----------
const Sol1Neg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const minusN = seq(0, S(2, 0.15), S(5, 0.5) + 0, 15);
  const minusM = seq(0, S(2, 0.4), S(5, 0.5) + 4, 15);
  const minusC = seq(0, S(2, 0.55), S(5, 0.5) + 12, 15);
  // card 6 (the tightest) fills first in line 6
  const order = [6, 1, 2, 3, 4, 5];
  order.forEach((i, k) => {
    const t = k === 0 ? S(5, 0.22) : S(5, 0.5) + (k - 1) * 14;
    minusN[i] = t; minusM[i] = t + 4; minusC[i] = t + 12;
  });
  const flash = ease(f, S(0, 0.12), 10) * (1 - ease(f, S(1, 0) - 6, 8));
  const hlIdx = f < S(5, 0) ? 0 : 6;
  const fly = (st: number, from: [number, number], to: [number, number], text: string, col: string) => {
    if (f < st) return null;
    const p = ease(f, st, 22);
    return (
      <div style={{ position: 'absolute', left: lerp(from[0], to[0], p), top: lerp(from[1], to[1], p), transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', background: col, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>{text}</div>
    );
  };
  const ax = (v: number) => 140 + 1000 * v;
  return (
    <>
      <Rows />
      <Ladder slots={-99} plusN={FULL_POS} plusM={FULL_POS} plusC={FULL_POS} minusN={minusN} minusM={minusM} minusC={minusC} hl={hlIdx} hlColor={RED} hlAt={S(1, 0.15)} cardO={1 - 0.8 * flash} plusO={1 - 0.8 * flash} minusO={1 - 0.8 * flash} />
      <Pill x={1300} y={238} start={-99} color={GRN} size={42} soft>+ pairs: 7</Pill>
      {/* L1 flash */}
      {flash > 0.01 && (
        <div style={{ position: 'absolute', left: 310, top: 330, width: 1300, height: 330, boxSizing: 'border-box', background: '#fff', border: `10px solid ${RED}`, borderRadius: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: flash, transform: `scale(${0.92 + 0.08 * flash})`, boxShadow: '0 16px 50px rgba(239,67,67,0.25)' }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: RED }}>NEGATIVE × NEGATIVE = POSITIVE</div>
          <Tex tex={T`(-)\times(-)=(+)`} size={110} color={RED} />
        </div>
      )}
      {/* L2: mini number line */}
      <Fade from={S(1, 0.08)} to={S(2, 0)}>
        <Ov>
          <line x1={140} y1={225} x2={1160} y2={225} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          <circle cx={ax(0.19)} cy={225} r={16} fill={VIO} />
          <circle cx={ax(0.86)} cy={225} r={16} fill={GRN} />
        </Ov>
        <Eq x={ax(0.19)} y={110} center tex={T`${cv('B=-2025')}`} start={S(1, 0.45)} size={56} />
        <Eq x={ax(0.86)} y={110} center tex={T`${cg('A=-1')}`} start={S(1, 0.3)} size={56} />
        <Label x={ax(0.54)} y={120} center start={S(1, 0.7)} size={46} color={C.muted}>bigger →</Label>
      </Fade>
      {/* L3 */}
      <Fade from={S(2, 0.05)} to={S(3, 0)}>
        <Eq x={120} y={100} tex={T`n=-1-(-2025)=2024`} start={S(2, 0.08)} size={56} />
        <Eq x={120} y={178} tex={T`m=-1+2024=2023`} start={S(2, 0.4)} size={56} />
        {fly(S(2, 0.65), [700, 520], [1070, 124], 'n = 2024', VIO)}
        {fly(S(2, 0.65), [1220, 520], [1070, 204], 'm = 2023', GRN)}
        <Tick x={1250} y={165} start={S(2, 0.9)} r={26} />
      </Fade>
      {/* L4 */}
      <Fade from={S(3, 0.05)} to={S(4, 0)}>
        <Eq x={120} y={118} tex={T`${cg('A=-a')},\;${cv('B=-b')},\;a<b`} start={S(3, 0.2)} size={60} />
      </Fade>
      {/* L5 */}
      <Fade from={S(4, 0.05)} to={S(5, 0)}>
        <Eq x={120} y={100} tex={T`n=b-a,\;m=b-2a`} start={S(4, 0.1)} size={56} />
        <div style={{ position: 'absolute', left: 120, top: 176, border: `6px solid ${C.ink}`, borderRadius: 18, padding: '0 28px', background: '#fff', opacity: ease(f, S(4, 0.6), 10), transform: `scale(${pop(f, S(4, 0.6))})`, transformOrigin: '0 50%' }}>
          <Tex tex={T`b>2a`} size={60} />
        </div>
      </Fade>
      {/* L6 */}
      <Fade from={S(5, 0.05)}>
        <Eq x={120} y={110} tex={T`75>2\times27=54`} start={S(5, 0.08)} size={60} />
        <Tick x={700} y={160} start={S(5, 0.2)} r={28} />
      </Fade>
      <Pill x={1590} y={238} start={S(5, 0.95)} color={RED} size={42} soft>− pairs: 7</Pill>
    </>
  );
};

// ---------- total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={600} y={150} tex={T`${cg('7')}+${cr('7')}`} start={S(0, 0.12)} size={140} />
      <Eq x={1010} y={150} tex={T`=14`} start={S(0, 0.55)} size={140} />
      <Pill x={960} y={400} center start={S(0, 0.84)} color={OK} size={130}>14 (B)</Pill>
      <ChoiceRow x={150} y={650} starts={rep(-99).slice(0, 5)} litAt={S(0, 0.84)} lit={1} />
      <Chime start={S(0, 1)} />
    </>
  );
};

// ---------- solution 2: quadratic formula ----------
const CA = C.blue, CB = C.amber, CCc = '#d946a8';
const Sol2Quad: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
  return (
    <>
      <Eq x={100} y={140} tex={T`m^2-3nm+2n^2=2025`} start={S(0, 0.3)} size={58} />
      <Pill x={100} y={240} start={S(0, 0.6)} color={C.ink} size={46} soft>a quadratic in m</Pill>
      <Eq x={900} y={120} tex={T`${col(CA, 'm^2')}-${col(CB, '3n')}\cdot m+${col(CCc, '(2n^2-2025)')}=0`} start={S(1, 0.25)} size={52} />
      <TagBox x={100} y={380} tex={T`a=1`} color={CA} start={S(1, 0.5)} size={52} w={190} />
      <TagBox x={100} y={480} tex={T`b=-3n`} color={CB} start={S(1, 0.65)} size={52} />
      <TagBox x={100} y={580} tex={T`c=2n^2-2025`} color={CCc} start={S(1, 0.8)} size={52} />
      <Eq x={900} y={250} tex={T`b^2-4ac=9n^2-4(2n^2-2025)`} start={S(2, 0.15)} size={52} />
      <Eq x={1100} y={360} tex={T`=9n^2-8n^2+8100`} start={S(2, 0.5)} size={52} />
      <Eq x={1100} y={470} tex={T`=n^2+8100`} start={S(2, 0.8)} size={52} />
      <Pill x={100} y={720} start={S(3, 0.15)} color={C.ink} size={46} soft>must be a perfect square</Pill>
      <Eq x={900} y={600} tex={T`n^2+8100=k^2`} start={S(3, 0.2)} size={56} />
      <Eq x={900} y={710} tex={T`k^2-n^2=(k-n)(k+n)=8100`} start={S(3, 0.6)} size={56} />
    </>
  );
};

// ---------- solution 2: pairs ----------
const NCOL = [2024, 672, 400, 216, 120, 56, 48];
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l2 = S(1, 0);
  return (
    <>
      <Eq x={120} y={120} tex={T`(k-n)(k+n)=8100`} start={-99} size={60} />
      <Fade to={l2}>
        <Pill x={120} y={250} start={S(0, 0.2)} color={C.ink} size={50} soft>odd × odd = odd</Pill>
        <Pill x={120} y={360} start={S(0, 0.45)} color={C.ink} size={50} soft>even × even = even</Pill>
        <Pill x={120} y={470} start={S(0, 0.7)} color={GRN} size={50}>8100 is even → both even</Pill>
      </Fade>
      <Eq x={120} y={220} tex={T`p=\dfrac{k-n}{2}`} start={S(1, 0.1)} size={72} />
      <Eq x={640} y={220} tex={T`q=\dfrac{k+n}{2}`} start={S(1, 0.3)} size={72} />
      <Eq x={120} y={430} tex={T`p\times q=2025`} start={S(1, 0.55)} size={96} />
      {f >= S(1, 0.7) && (
        <>
          <div style={{ position: 'absolute', left: 1000, top: 440, display: 'flex', gap: 10 }}>
            {PAIRS.map((_, i) => (
              <div key={i} style={{ width: 52, height: 80, border: `5px solid ${C.ink}`, borderRadius: 12, background: '#fff', ...fadeUp(f, S(1, 0.7) + i * 4, 8) }} />
            ))}
          </div>
          <Label x={1000} y={540} start={S(1, 0.85)} size={50} color={C.muted}>same ladder!</Label>
        </>
      )}
      <Eq x={120} y={620} tex={T`n=q-p`} start={S(2, 0.1)} size={92} />
      <Label x={120} y={750} start={S(2, 0.3)} size={48} color={C.muted}>bigger half − smaller half</Label>
      <Label x={1600} y={92} center start={S(2, 0.3)} size={50} color={C.muted}>n =</Label>
      {NCOL.map((v, i) => (
        <Label key={v} x={1600} y={150 + 74 * i} center start={S(2, 0.4 + i * 0.075)} size={58} weight={900}>{v}</Label>
      ))}
    </>
  );
};

// ---------- solution 2: roots ----------
const Sol2Roots: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const l5 = S(4, 0);
  return (
    <>
      <Fade to={l5 + 4}>
        <Eq x={120} y={130} tex={T`m=\dfrac{3n+k}{2}`} start={S(0, 0.2)} size={72} />
        <Pill x={620} y={175} start={S(0, 0.35)} color={C.blue} size={44} soft>+ k</Pill>
        <Eq x={120} y={360} tex={T`m=\dfrac{3n-k}{2}`} start={S(0, 0.55)} size={72} />
        <Pill x={620} y={405} start={S(0, 0.7)} color={C.amber} size={44} soft>− k</Pill>
        <Eq x={940} y={350} tex={T`3n>k`} start={S(1, 0.2)} size={80} />
        <Eq x={940} y={470} tex={T`9n^2>n^2+8100`} start={S(1, 0.6)} size={64} />
        <Eq x={940} y={580} tex={T`8n^2>8100`} start={S(2, 0.2)} size={64} />
        <Eq x={940} y={690} tex={T`8\times48^2=18432>8100`} start={S(2, 0.55)} size={56} />
        <Tick x={1730} y={730} start={S(2, 0.8)} r={30} />
        <Eq x={120} y={640} tex={T`7\times2=${cg('14')}`} start={S(3, 0.3)} size={110} />
      </Fade>
      {/* L5 card */}
      <Fade from={l5 + 6}>
        <div style={{ position: 'absolute', left: 240, top: 280, width: 1440, height: 330, boxSizing: 'border-box', background: '#fff', border: `8px solid ${VIO}`, borderRadius: 36, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', fontWeight: 900 }}>
          <div style={{ fontSize: 76, color: C.ink }}>Factoring hidden?</div>
          <div style={{ fontSize: 76, color: VIO }}>→ quadratic formula</div>
        </div>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const hdr = (letter: string, tex: string, st: number) => (
    <>
      <Pill x={110} y={124} start={st} color={RED} size={60}>{letter}</Pill>
      <Eq x={240} y={118} tex={tex} start={st + 6} size={72} color={RED} />
    </>
  );
  const dimA = 0.2 + 0.8 * ease(f, S(1, 0.35), 14);
  return (
    <>
      {/* A */}
      <Fade to={S(2, 0)}>
        {hdr('A', T`7=\text{only the }+\text{ row}`, S(0, 0.15))}
        <Txt x={120} y={225} start={S(1, 0.1)} size={50} color={C.ink}>m, n &gt; 0, but the factors can be negative</Txt>
        <Ladder slots={-99} plusN={FULL_POS} plusM={FULL_POS} plusC={FULL_POS} minusN={FULL_POS} minusM={FULL_POS} minusC={FULL_POS} minusO={dimA} c45={-99} c45Gray={-99} />
      </Fade>
      {/* C */}
      <Fade from={S(2, 0)} to={S(4, 0)}>
        {hdr('C', T`7+7+1=15`, S(2, 0.15))}
        <Ladder cardO={0.45} c45={-99} c45Hl={S(2, 0.4)} />
        <Slot x={LX(7)} y={PY} m="45" n="0" tM={S(3, 0.2)} tN={S(3, 0.2)} tC={INF} color={RED} show={S(3, 0.15)} zero={S(3, 0.5)} />
        <Txt x={1380} y={725} center start={S(3, 0.55)} size={50} color={RED}>0 is not positive</Txt>
      </Fade>
      {/* D */}
      <Fade from={S(4, 0)} to={S(6, 0)}>
        {hdr('D', T`14\times2=28`, S(4, 0.15))}
        <Eq x={960} y={290} center tex={T`(123,48)\to(48,123)`} start={S(4, 0.5)} size={84} />
        <Eq x={960} y={470} center tex={T`(48-123)(48-246)`} start={S(5, 0.35)} size={72} />
        <Eq x={960} y={600} center tex={T`=(-75)(-198)=14850\ne2025`} start={S(5, 0.6)} size={72} color={RED} />
      </Fade>
      {/* E */}
      <Fade from={S(6, 0)}>
        {hdr('E', T`15\text{ divisors}\times2\text{ signs}=30`, S(6, 0.15))}
        {[
          { x: 100, big: '14 ✓', cap: 'works', col: OK, st: S(6, 0.6) },
          { x: 730, big: '14', cap: 'n < 0', col: RED, st: S(7, 0.15) },
          { x: 1360, big: '2', cap: 'n = 0', col: RED, st: S(7, 0.55) },
        ].map((b) => (
          <div key={b.x} style={{ position: 'absolute', left: b.x, top: 300, width: 460, height: 260, boxSizing: 'border-box', background: '#fff', border: `8px solid ${b.col}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: b.col, fontWeight: 900, ...fadeUp(f, b.st, 12) }}>
            <div style={{ fontSize: 120, lineHeight: 1.1 }}>{b.big}</div>
            <div style={{ fontSize: 58 }}>{b.cap}</div>
          </div>
        ))}
        <Txt x={595} y={380} center start={S(7, 0.15)} size={100} color={C.ink}>+</Txt>
        <Txt x={1225} y={380} center start={S(7, 0.55)} size={100} color={C.ink}>+</Txt>
      </Fade>
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard eq={EQ60} tp={S(1, 0.0)} te={S(0, 0.3)} />
      <Pill x={960} y={640} center start={S(0, 0.15)} color={VIO} size={72}>Your turn!</Pill>
    </>
  );
};

// ---------- variant solution ----------
const VP: [number, number][] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const vx = (i: number) => 120 + 280 * i;
  const cardY = 260, pY = 400, nY = 530;
  const tickIcon = (cx: number, cy: number, col: string, st: number) => (f >= st ? (
    <svg width={64} height={64} viewBox="0 0 46 46" style={{ position: 'absolute', left: cx - 32, top: cy - 32, transform: `scale(${pop(f, st)})` }}>
      <circle cx={23} cy={23} r={23} fill={col} />
      <path d="M12 24 L20 32 L35 15" stroke="#fff" strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : null);
  const crossIcon = (cx: number, cy: number, st: number) => (f >= st ? (
    <svg width={64} height={64} viewBox="0 0 46 46" style={{ position: 'absolute', left: cx - 32, top: cy - 32, transform: `scale(${pop(f, st)})` }}>
      <circle cx={23} cy={23} r={23} fill={RED} />
      <path d="M14 14 L32 32 M32 14 L14 32" stroke="#fff" strokeWidth={5.5} fill="none" strokeLinecap="round" />
    </svg>
  ) : null);
  const box = (x: number, y: number, h: number, col: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 250, height: h, boxSizing: 'border-box', border: `5px solid ${col}`, borderRadius: 20, background: '#fff', ...fadeUp(f, st, 8) }} />
  );
  return (
    <>
      <Eq x={120} y={120} tex={T`b>2a`} start={S(2, 0.1)} size={80} />
      <Pill x={1000} y={110} start={S(3, 0.3)} color={OK} size={84}>6 + 5 = 11</Pill>
      {VP.map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: vx(i), top: cardY, width: 250, height: 120, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, S(0, 0.2 + i * 0.1))})`, opacity: f >= S(0, 0.2 + i * 0.1) ? 1 : 0 }}>{a}×{b}</div>
      ))}
      <div style={{ position: 'absolute', left: 36, top: pY + 15, width: 58, height: 58, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, S(1, 0.05), 8) }}>+</div>
      <div style={{ position: 'absolute', left: 36, top: nY + 50, width: 58, height: 58, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, S(2, 0.05), 8) }}>−</div>
      {VP.map((_, i) => (
        <div key={`p${i}`}>
          {box(vx(i), pY, 90, GRN, S(1, 0.1 + i * 0.08))}
          {tickIcon(vx(i) + 125, pY + 45, OK, S(1, 0.15 + i * 0.08))}
        </div>
      ))}
      {VP.map(([a, b], i) => {
        const st = S(2, 0.22 + i * 0.1);
        const bad = i === 5;
        return (
          <div key={`n${i}`}>
            {box(vx(i), nY, 160, bad ? RED : GRN, st)}
            {f >= st && <div style={{ position: 'absolute', left: vx(i), top: nY + 12, width: 250, textAlign: 'center', opacity: ease(f, st, 8) }}><Tex tex={`${b}${bad ? '<' : '>'}${2 * a}`} size={56} color={bad ? RED : C.ink} /></div>}
            {bad ? crossIcon(vx(i) + 125, nY + 120, st + 8) : tickIcon(vx(i) + 125, nY + 120, OK, st + 8)}
          </div>
        );
      })}
      <Eq x={120} y={740} tex={T`10<2\times6=12`} start={S(2, 0.85)} size={64} color={RED} />
      <Txt x={850} y={755} start={S(2, 0.9)} size={52} color={RED}>m would be −2</Txt>
      <Chime start={S(3, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const card = (y: number, st: number, color: string, head: string, body: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, st, 12) }}>
      <div style={{ fontSize: 46, fontWeight: 900, color }}>{head}</div>
      <div style={{ fontSize: 62, fontWeight: 800, marginTop: 8, whiteSpace: 'nowrap' }}>{body}</div>
    </div>
  );
  return (
    <>
      {card(140, S(0, 0.1), GRN, 'Step 1', <>Factor it → the factors may be <span style={{ color: RED }}>NEGATIVE</span> too</>)}
      {card(430, S(1, 0.1), VIO, 'Step 2', <>Back to m and n → check both &gt; 0</>)}
      <SignOff start={S(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-factor': Sol1Factor,
  'sol1-gap': Sol1Gap,
  'sol1-divisors': Sol1Div,
  'sol1-pos': Sol1Pos,
  'sol1-neg': Sol1Neg,
  'sol1-total': Sol1Total,
  'sol2-quad': Sol2Quad,
  'sol2-pairs': Sol2Pairs,
  'sol2-roots': Sol2Roots,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation big on a light card with two empty (?, ?) slots. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>7</span>?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ width: 640, background: '#fff', borderRadius: 36, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', padding: '26px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
        <Tex tex={T`m^2-3mn`} size={92} />
        <Tex tex={T`+2n^2=2025`} size={92} />
      </div>
      <div style={{ display: 'flex', gap: 30 }}>
        {[GRN, RED].map((col) => (
          <div key={col} style={{ width: 290, height: 130, boxSizing: 'border-box', border: `9px ${col === RED ? 'solid' : 'dashed'} ${col}`, borderRadius: 30, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: col }}>( ? , ? )</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
