import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-floor-2026-over-k';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;
const AMB = C.amber;
const FLOOR = T`\left\lfloor \dfrac{2026}{k} \right\rfloor`;

const fl = (k: number) => Math.floor(2026 / k);
const pulse = (f: number, st: number, d = 16) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - st) / d)));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** A pill tag. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${s})`, background: bg, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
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

const Tick: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Boxed maths. */
const Boxed: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string }> = ({ x, y, start, tex, size = 64, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', border: `7px solid ${color}`, borderRadius: 22, padding: '8px 28px', background: '#fff', transform: `scale(${0.9 + 0.1 * s})`, transformOrigin: 'left center', opacity: ease(f, start, 8), boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} color={color === OK ? C.ink : color} />
    </div>
  );
};

const CHOICES = ['44', '45', '88', '89', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number; ok?: { i: number; at: number }; size?: number }> = ({ x, y, start, pulseAt, ok, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const pl = pulseAt ? pulse(f, pulseAt(i), 14) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <span style={{ position: 'absolute', right: -14, top: -22, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The question card (verbatim bank prompt), top right. `marks` = frames at which phrases get highlighted. */
const QCard: React.FC<{ start?: number; marks?: [number, number] }> = ({ start = 0, marks }) => {
  const f = useCurrentFrame();
  const M = (k: number, children: React.ReactNode) => (marks ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 120, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      How many {M(0, 'different values')} does <Tex tex={FLOOR} size={44} /> take as <i>k</i> runs over the integers {M(1, 'from 1 to 2026')}? (Here ⌊y⌋ is the greatest integer less than or equal to y.)
    </div>
  );
};

// ---------- Figure A: the split bar ----------
const FigA: React.FC<{
  tx?: number; ty?: number; s?: number; floorAt?: number; pulseG?: number; pulseP?: number; bounce?: number;
  counts?: number; wins?: number; floorPulse?: number; roundTag?: number; labelsAt?: number; noCaption?: boolean;
}> = ({ tx = 0, ty = 0, s = 1, floorAt = 0, pulseG = INF, pulseP = INF, bounce = INF, counts, wins, floorPulse = INF, roundTag, labelsAt = 0, noCaption = false }) => {
  const f = useCurrentFrame();
  const pg = pulse(f, pulseG, 18);
  const pp = pulse(f, pulseP, 18);
  const wipe = ease(f, floorAt, 26);
  const fp = pulse(f, floorPulse, 18);
  const bnc = (st: number) => Math.abs(Math.sin(((f - st) / 16) * Math.PI)) * (f >= st && f < st + 40 ? 1 : 0) * 22;
  const lab = ease(f, labelsAt, 14);
  const count = counts !== undefined ? ease(f, counts, 10) : 0;
  const q = 1 - count;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0' }}>
      <Stage>
        <g opacity={lab}>
          <rect x={100} y={430} width={230} height={70} rx={14} fill={GRN} fillOpacity={0.25 + 0.3 * pg} stroke={GRN} strokeWidth={5 + 4 * pg} />
          <rect x={350} y={430} width={610} height={70} rx={14} fill={VIO} fillOpacity={0.25 + 0.3 * pp} stroke={VIO} strokeWidth={5 + 4 * pp} />
          <path d="M 340 412 L 350 432 L 330 452 L 350 472 L 330 492 L 340 512" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <text x={215} y={478} fontSize={38} fontWeight={800} textAnchor="middle" fill={C.ink}>k = 1 … 45</text>
          <text x={655} y={478} fontSize={44} fontWeight={800} textAnchor="middle" fill={C.ink}>k = 46 … 2026</text>
          <text x={215} y={400} fontSize={52} fontWeight={900} textAnchor="middle" fill={GRN}>k up to 45</text>
          <text x={655} y={400} fontSize={52} fontWeight={900} textAnchor="middle" fill={VIO}>all bigger k</text>
          <line x1={215} y1={500} x2={215} y2={552} stroke={GRN} strokeWidth={5} strokeDasharray="8 8" />
          <line x1={655} y1={500} x2={655} y2={552} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
        </g>
        {counts === undefined || q > 0.02 ? (
          <g opacity={q * lab}>
            <circle cx={215} cy={620 - bnc(bounce)} r={64} fill="#fff" stroke={GRN} strokeWidth={7} />
            <text x={215} y={650 - bnc(bounce)} fontSize={96} fontWeight={900} textAnchor="middle" fill={GRN}>?</text>
            <circle cx={655} cy={620 - bnc(bounce + 4)} r={64} fill="#fff" stroke={VIO} strokeWidth={7} />
            <text x={655} y={650 - bnc(bounce + 4)} fontSize={96} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>
            {!noCaption && <text x={435} y={740} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.ink}>how many values?</text>}
          </g>
        ) : null}
        {counts !== undefined && count > 0 && (
          <g opacity={count}>
            <rect x={75} y={575} width={280} height={90} rx={45} fill={GRN} />
            <text x={215} y={640} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">45 values</text>
            <rect x={515} y={575} width={280} height={90} rx={45} fill={VIO} />
            <text x={655} y={640} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">44 values</text>
          </g>
        )}
      </Stage>
      {wins !== undefined && f >= wins && (
        <div style={{ position: 'absolute', left: 215, top: 215, transform: `translateX(-50%) scale(${pop(f, wins)})`, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>
          wins
        </div>
      )}
      <div style={{ position: 'absolute', left: 530, top: 230, transform: `translate(-50%, -50%) scale(${1 + 0.1 * fp})`, whiteSpace: 'nowrap', clipPath: `inset(-20% ${(1 - wipe) * 100}% -20% 0)`, opacity: wipe > 0 ? 1 : 0 }}>
        <Tex tex={FLOOR} size={80} />
      </div>
      {roundTag !== undefined && (
        <Label x={680} y={150} w={290} size={42} color={AMB} weight={900} start={roundTag}>round down to a whole number</Label>
      )}
    </div>
  );
};

// ---------- Figure B: exact dot plot of floor(2026/k), k = 20..90 ----------
const PX = (k: number) => 120 + (k - 20) * 12.571;
const PY = (v: number) => 700 - (v - 20) * 6.4;
const FigB: React.FC<{
  gFrom: number; gTo: number; pFrom?: number; pTo?: number; ladG?: number; ladP?: number; ladPStep?: number; pulse45?: number; pulse46?: number; plain?: boolean; divAt?: number;
}> = ({ gFrom, gTo, pFrom = INF, pTo = INF, ladG = INF, ladP = INF, ladPStep = 7, pulse45 = INF, pulse46 = INF, divAt = 0 }) => {
  const f = useCurrentFrame();
  const gKs = range(26).map((i) => 20 + i); // 20..45
  const pKs = range(45).map((i) => 46 + i); // 46..90
  const dot = (k: number, i: number, n: number, from: number, to: number, col: string) => {
    const st = from + (i / n) * (to - from);
    const p = ease(f, st, 8);
    if (p <= 0) return null;
    return <circle key={k} cx={PX(k)} cy={PY(fl(k))} r={7.5 * pop(f, st)} fill={col} opacity={p} />;
  };
  const gTicks = gKs.map((k, i) => ({ v: fl(k), st: ladG + i * 5 }));
  const pTicks = range(23).map((i) => ({ v: 44 - i, st: ladP + i * ladPStep }));
  const tick = (t: { v: number; st: number }, col: string) => {
    const p = ease(f, t.st, 6);
    if (p <= 0) return null;
    return <rect key={`${col}${t.v}`} x={104 - 24 * p} y={PY(t.v) - 3} width={24 * p} height={6} rx={3} fill={col} />;
  };
  const a = pulse(f, pulse45, 24);
  const b = pulse(f, pulse46, 24);
  return (
    <Stage>
      <g opacity={ease(f, divAt, 12)}>
        <line x1={108} y1={150} x2={108} y2={PY(20) + 14} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <line x1={108} y1={PY(20) + 14} x2={1008} y2={PY(20) + 14} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <line x1={440} y1={170} x2={440} y2={PY(20) + 14} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />
      </g>
      {gKs.map((k, i) => dot(k, i, 26, gFrom, gTo, GRN))}
      {pKs.map((k, i) => dot(k, i, 45, pFrom, pTo, VIO))}
      {gTicks.map((t) => tick(t, GRN))}
      {pTicks.map((t) => tick(t, VIO))}
      {a > 0 && f < pulse45 + 70 && <circle cx={PX(45)} cy={PY(45)} r={16 + 14 * a} fill="none" stroke={AMB} strokeWidth={7} />}
      {b > 0 && f < pulse46 + 70 && <circle cx={PX(46)} cy={PY(44)} r={16 + 14 * b} fill="none" stroke={AMB} strokeWidth={7} />}
    </Stage>
  );
};

/** Text labels that go with Figure B (axes, divider label, zoom note). */
const FigBLabels: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Label x={300} y={60} size={40} color={MUT} start={start}>value</Label>
    <Label x={1016} y={650} size={44} color={MUT} start={start}><i>k</i></Label>
    <Eq x={456} y={128} tex={T`45^2 = 2025`} size={48} start={start} />
    <Label x={120} y={722} size={48} center color={MUT} start={start}>20</Label>
    <Label x={434} y={722} size={48} center color={MUT} start={start}>45</Label>
    <Label x={748} y={722} size={48} center color={MUT} start={start}>70</Label>
    <Label x={1000} y={722} size={48} center color={MUT} start={start}>90</Label>
    <Label x={118} y={511} size={48} color={MUT} start={start}>45</Label>
    <Label x={118} y={658} size={48} color={MUT} start={start}>22</Label>
    <Label x={146} y={150} size={48} color={MUT} start={start}>101</Label>
    <Label x={560} y={790} size={40} color={MUT} weight={700} center start={start}>zoom: k = 20 to 90</Label>
  </>
);

// ---------- scene: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <FigA floorAt={4} pulseG={L(0, 0.4)} pulseP={L(0, 0.65)} bounce={L(0, 0.85)} />
      <Label x={680} y={150} w={290} size={42} color={AMB} weight={900} start={12}>round down</Label>
    </>
  );
};

// ---------- scene: question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <FigA floorPulse={L(1, 0.3)} roundTag={L(2, 0.3)} />
      <QCard start={L(0, 0.2)} marks={[L(3, 0.2), L(3, 0.55)]} />
      <ChoiceRow x={1000} y={590} start={(i) => L(1, 0.05) + i * 8} pulseAt={(i) => (i < 3 ? L(4, 0.08 + i * 0.3) : L(5, 0.08 + (i - 3) * 0.4))} />
    </>
  );
};

// ---------- scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slots: (string | null)[] = ['1', '2', '3', null, '2026'];
  const greys = ['#c3c8d4', '#c3c8d4', '#c3c8d4', '#9ea6b8', '#9ea6b8', '#7f889c', '#7f889c', '#7f889c'];
  return (
    <>
      <Eq x={960} y={120} center start={4} tex={T`k = 1,\ 2,\ 3,\ \dots,\ 2026`} size={64} />
      {slots.map((s, i) => {
        const x = 200 + i * 340;
        const st = L(0, 0.1 + i * 0.12);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 310, width: 260, textAlign: 'center', opacity: ease(f, st, 10), transform: `translateY(${(1 - ease(f, st, 10)) * 20}px)` }}>
            <div style={{ fontSize: 48, fontWeight: 800, height: 60 }}>{s ? <>k = {s}</> : '…'}</div>
            <div style={{ width: 150, height: 110, margin: '8px auto 0', borderRadius: 18, background: s ? '#c3c8d4' : 'transparent', boxShadow: s ? 'inset 0 -6px 0 rgba(0,0,0,0.08)' : 'none' }} />
          </div>
        );
      })}
      <Label x={960} y={520} size={60} weight={900} color={C.ink} center start={L(0, 0.6)}>2026 answers</Label>
      {/* repeats */}
      <div style={{ position: 'absolute', left: 960 - 8 * 62, top: 540, display: 'none' }} />
      <Win from={L(1)}>
        <div style={{ position: 'absolute', left: 960 - 4 * 100, top: 620, display: 'flex', gap: 22 }}>
          {greys.map((g, i) => {
            const dupe = i === 1 || i === 2 || i === 4 || i === 6 || i === 7;
            const fade = dupe ? 1 - 0.8 * ease(f, L(1, 0.35 + i * 0.03), 12) : 1;
            return <div key={i} style={{ width: 78, height: 78, borderRadius: 14, background: g, opacity: ease(f, L(1, 0.02 + i * 0.03), 8) * fade }} />;
          })}
        </div>
        <Tag x={960} y={740} center bg={VIO} size={56} start={L(1, 0.4)}>count DIFFERENT</Tag>
      </Win>
    </>
  );
};

// ---------- scene: try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={1000} y={590} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={500} y={500} tick={TICK} />
  </>
);

// ---------- sol1-list table ----------
const TableRows: React.FC<{ a: number[]; b: number; sw?: number; dropLabel?: number; tagHundreds?: number; tagOne?: number; qSwitch?: number }> = ({ a, b, sw = INF, dropLabel = INF, tagHundreds = INF, tagOne = INF, qSwitch = INF }) => {
  const f = useCurrentFrame();
  void sw;
  const arrow = (y: number, st: number, label?: number) => {
    const p = ease(f, st, 10);
    if (p <= 0) return null;
    return (
      <g opacity={p}>
        <line x1={280} y1={y} x2={280} y2={y + 34} stroke={RED} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 262 ${y + 24} L 280 ${y + 44} L 298 ${y + 24}`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        {label !== undefined && <></>}
      </g>
    );
  };
  return (
    <>
      <Stage>{arrow(212, a[1])}</Stage>
      <Eq x={100} y={130} start={a[0]} tex={T`k = 1 \;\to\; 2026`} size={56} />
      <Eq x={100} y={270} start={a[1]} tex={T`k = 2 \;\to\; 1013`} size={56} />
      <Eq x={100} y={400} start={a[2]} tex={T`k = 3 \;\to\; 675`} size={56} />
      <Label x={330} y={198} size={48} weight={900} color={RED} start={dropLabel}>−1013</Label>
      <Tag x={560} y={405} bg={RED} size={42} start={tagHundreds}>drops by hundreds</Tag>
      <Eq x={100} y={590} start={b} tex={T`k = 1014 \;\to\; 1`} size={56} />
      <Eq x={505} y={638} start={b + 8} tex={T`\vdots`} size={56} />
      <Eq x={100} y={740} start={b + 14} tex={T`k = 2026 \;\to\; 1`} size={56} />
      <Tag x={620} y={600} bg={VIO} size={42} start={tagOne}>{"over 1000 k's → ONE value"}</Tag>
      <Label x={100} y={500} size={52} weight={900} color={AMB} start={qSwitch}>? the switch</Label>
    </>
  );
};

// ---------- scene: sol1-list ----------
const Sol1List: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TableRows a={[L(1, 0.05), L(1, 0.55), L(2, 0.1)]} b={L(3, 0.1)} tagHundreds={L(2, 0.6)} tagOne={L(4, 0.15)} qSwitch={L(4, 0.6)} />
      <Eq x={1040} y={130} start={4} tex={FLOOR} size={72} />
      <Eq x={1040} y={340} start={L(5, 0.35)} tex={T`45^2 = 2025 < 2026`} size={60} />
      <Eq x={1040} y={470} start={L(5, 0.75)} tex={T`\sqrt{2026} \approx 45`} size={60} color={VIO} />
    </>
  );
};

// ---------- scene: sol1-drop ----------
const Sol1Drop: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TableRows a={[0, 0, 0]} b={0} dropLabel={L(3, 0.5)} />
      <Eq x={1040} y={120} start={L(0, 0.35)} tex={T`\dfrac{2026}{k} - \dfrac{2026}{k+1}`} size={60} />
      <Eq x={1040} y={290} start={L(1, 0.2)} end={L(1, 0.6)} tex={T`= \dfrac{2026k + 2026 - 2026k}{k(k+1)}`} size={56} />
      <Eq x={1040} y={290} start={L(1, 0.6)} tex={T`= \dfrac{\cancel{2026k} + 2026 - \cancel{2026k}}{k(k+1)}`} size={56} />
      <Boxed x={1040} y={480} start={L(2, 0.35)} tex={T`= \dfrac{2026}{k(k+1)}`} size={64} />
      <Label x={1600} y={520} size={48} weight={900} color={VIO} start={L(2, 0.55)}>the drop</Label>
      <Eq x={1040} y={700} start={L(3, 0.2)} tex={T`k=1:\ \dfrac{2026}{1 \cdot 2} = 1013`} size={56} />
      <Tick x={1780} y={730} start={L(3, 0.75)} />
    </>
  );
};

// ---------- scene: sol1-small ----------
const DropBox: React.FC<{ y?: number; end?: number }> = ({ y = 110, end = INF }) => {
  const f = useCurrentFrame();
  return (
  <div style={{ opacity: 1 - ease(f, end, 10), position: 'absolute', left: 1040, top: y, border: `6px solid ${VIO}`, borderRadius: 20, padding: '4px 22px', background: '#fff', whiteSpace: 'nowrap' }}>
    <Tex tex={T`\text{drop} = \dfrac{2026}{k(k+1)}`} size={50} />
  </div>
  );
};

const Sol1Small: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DropBox />
      <FigB gFrom={L(0, 0.15)} gTo={L(1, 0.9)} ladG={L(2, 0.15)} pulse45={L(3, 0.65)} />
      <FigBLabels start={0} />
      <Eq x={1040} y={275} start={L(0, 0.55)} tex={T`k \le 44:\ k(k+1) \le 44 \cdot 45`} size={52} />
      <Eq x={1100} y={355} start={L(0, 0.8)} tex={T`= 1980`} size={52} />
      <Eq x={1040} y={440} start={L(1, 0.2)} tex={T`\dfrac{2026}{1980} > 1`} size={60} />
      <Tag x={1450} y={465} bg={OK} size={44} start={L(1, 0.5)}>drop &gt; 1</Tag>
      <Label x={1040} y={620} w={840} size={52} weight={900} color={OK} start={L(3, 0.2)}>k = 1 to 45: 45 different values</Label>
      <Eq x={470} y={476} start={L(3, 0.7)} tex={T`\lfloor 2026/45 \rfloor = 45`} size={48} />
    </>
  );
};

// ---------- scene: sol1-big ----------
const Sol1Big: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const insetP = ease(f, L(2, 0.1), 12) * (1 - ease(f, L(3, 0.0), 10));
  return (
    <>
      <DropBox end={L(4, 0.0)} />
      <Win to={L(7, 0.0)}>
        <FigB gFrom={-100} gTo={-50} pFrom={L(0, 0.5)} pTo={L(2, 0.0)} ladG={-1000} ladP={L(4, 0.1)} ladPStep={6} pulse46={L(3, 0.45)} divAt={0} />
        <FigBLabels start={0} />
        {/* zoom inset: three neighbouring dots */}
        {insetP > 0.01 && (
          <div style={{ position: 'absolute', left: 600, top: 240, width: 400, height: 300, opacity: insetP }}>
            <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${MUT}`, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }} />
            <svg viewBox="0 0 400 300" width={400} height={300} style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={60} y1={150} x2={200} y2={150} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
              <line x1={200} y1={150} x2={330} y2={196} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
              <circle cx={60} cy={150} r={20} fill={VIO} />
              <circle cx={200} cy={150} r={20} fill={VIO} />
              <circle cx={330} cy={196} r={20} fill={VIO} />
              <text x={130} y={132} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.ink}>stays</text>
              <text x={300} y={262} fontSize={44} fontWeight={900} textAnchor="middle" fill={RED}>down 1</text>
              <text x={200} y={60} fontSize={40} fontWeight={800} textAnchor="middle" fill={MUT}>zoom in</text>
            </svg>
          </div>
        )}
        <Tag x={500} y={512} bg={AMB} size={44} start={L(3, 0.5)}>44</Tag>
        <Tag x={600} y={380} bg={VIO} size={42} start={L(3, 0.7)}>{'k = 2026 → 1'}</Tag>
        <Tag x={220} y={600} bg={VIO} size={42} start={L(4, 0.8)}>... down to 1</Tag>
        {/* L6: divider between the two groups */}
        <Win from={L(5, 0.1)}>
          <Stage>
            <line x1={112} y1={PY(44.5)} x2={1000} y2={PY(44.5)} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" />
          </Stage>
          <Label x={700} y={PY(44.5) - 70} size={44} weight={900} color={GRN} start={L(5, 0.3)}>45 and up</Label>
          <Label x={680} y={PY(44.5) + 8} size={44} weight={900} color={VIO} start={L(5, 0.5)}>44 and below</Label>
        </Win>
      </Win>
      <Win from={L(7, 0.0)}>
        <FigA tx={30} ty={90} s={0.98} counts={L(7, 0.05)} wins={L(7, 0.85)} labelsAt={0} />
      </Win>
      <Eq x={1040} y={275} start={L(0, 0.4)} end={L(4, 0.0)} tex={T`k \ge 45:\ k(k+1) \ge 45 \cdot 46`} size={52} />
      <Eq x={1100} y={355} start={L(0, 0.75)} end={L(4, 0.0)} tex={T`= 2070`} size={52} />
      <Eq x={1040} y={440} start={L(1, 0.15)} end={L(4, 0.0)} tex={T`\dfrac{2026}{2070} < 1`} size={60} />
      <Tag x={1450} y={465} bg={VIO} size={44} start={L(1, 0.5)} end={L(4, 0.0)}>drop &lt; 1</Tag>
      <Label x={1040} y={150} size={56} weight={900} color={VIO} start={L(4, 0.5)}>44 values: 1 to 44</Label>
      <Boxed x={1040} y={380} start={L(6, 0.3)} tex={T`45 + 44 = 89`} size={72} />
      <ChoiceRow x={980} y={620} start={() => L(6, 0.1)} ok={{ i: 3, at: L(6, 0.85) }} size={48} />
      <Chime start={Math.min(scene.frames - 20, L(6, 0.88))} />
    </>
  );
};

// ---------- scene: sol2 ----------
const KX = (k: number) => 120 + (k - 180) * 29.33;
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const winP = ease(f, L(3, 0.25), 18);
  const slide = ease(f, L(5, 0.1), L(5, 0.9) - L(5, 0.1)); // 0..1 sliding window
  const U = 170; // px per k on the mini line
  const mx = (u: number) => 200 + u * U; // u = k - 44 on the mini line (44..49)
  const wx = 200 + (0.02 + slide * 3.2) * U;
  const inWin = (u: number) => u >= (wx - 200) / U - 0.001 && u < (wx - 200) / U + 1.02;
  return (
    <>
      {/* L1 flip arrow */}
      <Win from={0} to={L(5)}>
        <Label x={100} y={170} size={56} weight={900} color={VIO} start={4}>value</Label>
        <Eq x={300} y={170} start={L(0, 0.3)} tex={T`\longrightarrow`} size={60} color={VIO} />
        <Label x={440} y={170} size={56} weight={900} color={GRN} start={L(0, 0.4)}><i>k</i></Label>
        {/* number line */}
        <Stage>
          <g opacity={ease(f, L(0, 0.6), 14)}>
            <line x1={110} y1={500} x2={1010} y2={500} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            {range(31).map((i) => {
              const k = 180 + i;
              const inside = k >= 185 && k <= 202;
              const lit = inside && winP > 0.01;
              return <circle key={k} cx={KX(k)} cy={500} r={lit ? 9 + 2 * winP : 7} fill={lit ? GRN : MUT} />;
            })}
          </g>
          {winP > 0.01 && (
            <g opacity={winP}>
              <rect x={KX(184.18)} y={440} width={KX(202.6) - KX(184.18)} height={120} rx={20} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={6} />
            </g>
          )}
        </Stage>
        <Label x={KX(185)} y={575} size={48} weight={900} color={GRN} center start={L(3, 0.3)}>185</Label>
        <Label x={KX(202)} y={575} size={48} weight={900} color={GRN} center start={L(3, 0.45)}>202</Label>
        <Label x={KX(193.5)} y={350} size={52} weight={900} color={GRN} center start={L(3, 0.6)}>window for 10</Label>
      </Win>
      <Eq x={1040} y={150} start={L(1, 0.35)} end={L(4)} tex={T`10 \le \dfrac{2026}{k} < 11`} size={60} />
      <Eq x={1040} y={310} start={L(2, 0.3)} end={L(4)} tex={T`\dfrac{2026}{11} < k \le \dfrac{2026}{10}`} size={60} />
      <Eq x={1040} y={470} start={L(2, 0.65)} end={L(4)} tex={T`184.18\ldots < k \le 202.6`} size={52} color={MUT} />
      {/* L5 width formula */}
      <Eq x={1040} y={170} start={L(4, 0.3)} end={L(5)} tex={T`\text{width} = \dfrac{2026}{v(v+1)}`} size={60} />
      <Win from={L(4, 0.55)} to={L(5)}>
        <Tag x={1040} y={380} bg={VIO} size={46} start={L(4, 0.6)}>same formula!</Tag>
        <Eq x={1040} y={490} start={L(4, 0.7)} tex={T`\dfrac{2026}{k(k+1)}`} size={60} color={VIO} />
      </Win>
      {/* L6/L7 mini number line with windows */}
      <Win from={L(5)} to={L(7, 0.0)}>
        <Stage>
          <line x1={150} y1={540} x2={1010} y2={540} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {range(5).map((u) => (
            <circle key={u} cx={mx(u)} cy={540} r={f < L(6) ? (inWin(u) ? 16 : 9) : 9} fill={f < L(6) && inWin(u) ? GRN : MUT} />
          ))}
          {f < L(6) && <rect x={wx} y={480} width={1.02 * U} height={120} rx={18} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={6} />}
        </Stage>
        <Label x={wx + 0.5 * U} y={370} size={44} weight={900} color={GRN} center start={L(5, 0.15)} end={L(6)}>window for 44</Label>
      </Win>
      <Win from={L(6)} to={L(7, 0.0)}>
        <Stage>
          <rect x={mx(1) - 0.52 * U + 0.04 * U} y={480} width={0.98 * U} height={120} rx={18} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={6} />
          <circle cx={mx(1)} cy={540} r={18} fill={VIO} />
        </Stage>
        <Label x={mx(1) - 0.02 * U} y={370} size={44} weight={900} color={VIO} center start={L(6, 0.2)}>window for 45</Label>
        <Label x={mx(1)} y={620} size={48} weight={900} color={VIO} center start={L(6, 0.35)}>k = 45</Label>
      </Win>
      <Win from={L(5)} to={L(7, 0.0)}>
        <Eq x={1040} y={170} start={L(5, 0.3)} end={L(6)} tex={T`v \le 44:\ \text{width} > 1`} size={60} />
        <Tag x={1040} y={330} bg={OK} size={44} start={L(5, 0.6)} end={L(6)}>every value up to 44 appears</Tag>
        <Eq x={1040} y={170} start={L(6, 0.15)} tex={T`v \ge 45:\ k \le 45`} size={60} />
        <Eq x={1040} y={300} start={L(6, 0.45)} tex={T`\text{width} < 1`} size={60} color={VIO} />
      </Win>
      <Boxed x={1040} y={230} start={L(7, 0.3)} tex={T`44 + 45 = 89`} size={80} />
      <Chime start={Math.min(scene.frames - 20, L(7, 0.88))} />
      {/* L9 tip */}
      {f >= L(8) && (
        <div style={{ position: 'absolute', left: 1040, top: 460, width: 800, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '22px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, L(8, 0.2)) }}>
          <span style={{ color: VIO }}>Pick this when:</span> does a value appear at all?
        </div>
      )}
    </>
  );
};

// ---------- scene: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cards: { y: number; letter: string; tex: string; ok?: boolean; at: number; x?: number }[] = [
    { y: 130, letter: 'A', tex: T`44`, at: L(0, 0.1), x: L(0, 0.75) },
    { y: 250, letter: 'B', tex: T`45`, at: L(1, 0.1), x: L(1, 0.85) },
    { y: 370, letter: 'C', tex: T`88 = 44 + 44`, at: L(2, 0.1), x: L(3, 0.7) },
    { y: 490, letter: 'D', tex: T`89 = 45 + 44`, ok: true, at: L(0, 0.0) },
    { y: 610, letter: 'E', tex: T`90 = 45 + 45`, at: L(4, 0.1), x: L(5, 0.8) },
  ];
  const a = pulse(f, L(3, 0.4), 30);
  return (
    <>
      {cards.map((c) => {
        const col = c.ok ? OK : RED;
        const struck = c.x !== undefined && f >= c.x;
        return (
          <div key={c.letter}>
            <div style={{ position: 'absolute', left: 80, top: c.y, width: 760, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, c.at, 12) }}>
              <span style={{ fontSize: 44, fontWeight: 900, color: col }}>{c.letter}</span>
              <Tex tex={c.tex} size={56} />
            </div>
            {struck && <Cross x={760} y={c.y + 18} start={c.x!} size={64} />}
            {c.ok && <Tick x={760} y={c.y + 18} start={c.at + 1} />}
          </div>
        );
      })}
      <Label x={880} y={140} size={46} weight={800} color={RED} start={L(0, 0.35)} w={1000}>only 1 to 44</Label>
      <Label x={880} y={260} size={46} weight={800} color={RED} start={L(1, 0.35)} w={1000}>only k = 1 to 45</Label>
      <Label x={880} y={365} size={44} weight={800} color={RED} start={L(2, 0.35)} w={1000}>first group stopped at k = 44</Label>
      <Label x={880} y={425} size={44} weight={800} color={AMB} start={L(3, 0.2)} w={900}>missed 45: only k = 45 gives it</Label>
      <Stage>
        {range(4).map((i) => <circle key={i} cx={1250 + i * 70} cy={510} r={11} fill={GRN} opacity={ease(f, L(3, 0.2 + i * 0.05), 8)} />)}
        <circle cx={1530} cy={510} r={14} fill={AMB} opacity={ease(f, L(3, 0.35), 8)} />
        {a > 0 && f < L(3, 0.4) + 40 && <circle cx={1530} cy={510} r={16 + 18 * a} fill="none" stroke={AMB} strokeWidth={7} />}
      </Stage>
      <Label x={880} y={615} size={46} weight={800} color={RED} start={L(4, 0.35)} w={1000}>45 counted in both groups</Label>
      <Label x={880} y={680} size={44} weight={800} color={AMB} start={L(5, 0.2)} w={1000}>big k reach only 44</Label>
    </>
  );
};

// ---------- scene: variant ----------
const VariantCard: React.FC<{ x: number; y: number; start: number; pulseAt?: number }> = ({ x, y, start, pulseAt = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const pl = pulse(f, pulseAt, 20);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 980, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${1 + 0.05 * pl})` }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\left\lfloor \dfrac{1000}{k} \right\rfloor,\ k = 1 \dots 1000`} size={64} /></div>
      <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginTop: 6 }}>How many values?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <VariantCard x={470} y={260} start={L(0, 0.3)} pulseAt={L(1, 0.3)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={900} y={200} start={0} />
    <Countdown scene={scene} seconds={5} x={500} y={500} tick={TICK} />
  </>
);

// ---------- scene: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={100} y={160} start={L(0, 0.35)} tex={T`31^2 = 961 < 1000 < 1024 = 32^2`} size={60} />
      <Eq x={100} y={255} start={L(1, 0.3)} tex={T`k \le 30:\ k(k+1) \le 30 \cdot 31 = 930 < 1000`} size={60} />
      <Eq x={100} y={350} start={L(2, 0.3)} tex={T`k = 1 \text{ to } 31:\ 31 \text{ values, smallest } \left\lfloor \dfrac{1000}{31} \right\rfloor = 32`} size={56} color={GRN} />
      <Eq x={100} y={515} start={L(3, 0.3)} tex={T`k \ge 32:\ k(k+1) \ge 32 \cdot 33 = 1056 > 1000`} size={60} />
      <Eq x={100} y={610} start={L(4, 0.3)} tex={T`\left\lfloor \dfrac{1000}{32} \right\rfloor = 31 \text{ down to } 1:\ 31 \text{ values}`} size={56} color={VIO} />
      <Boxed x={260} y={760} start={L(5, 0.3)} tex={T`31 + 31 = 62`} size={72} />
      <Chime start={Math.min(scene.frames - 20, L(5, 0.9))} />
    </>
  );
};

// ---------- scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const drop = pop(f, L(0, 0.2));
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 135, transform: 'translate(-50%, -50%)', opacity: ease(f, 4, 14) }}>
        <Tex tex={T`\left\lfloor \dfrac{n}{k} \right\rfloor`} size={90} />
      </div>
      <Stage>
        <rect x={200} y={400} width={640} height={80} rx={16} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={6} opacity={ease(f, 8, 14)} />
        <rect x={900} y={400} width={820} height={80} rx={16} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={6} opacity={ease(f, 8, 14)} />
        <line x1={870} y1={360 - (1 - drop) * 200} x2={870} y2={540} stroke={AMB} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" opacity={Math.min(1, drop)} />
      </Stage>
      <div style={{ position: 'absolute', left: 870, top: 292 - (1 - drop) * 200, transform: 'translateX(-50%)', opacity: Math.min(1, drop) }}>
        <Tex tex={T`\sqrt{n}`} size={64} color={AMB} />
      </div>
      <Label x={520} y={580} w={600} size={50} weight={900} color={GRN} center start={L(1, 0.15)}>every k: a new value</Label>
      <Label x={1310} y={580} w={800} size={50} weight={900} color={VIO} center start={L(1, 0.5)}>every value below the root shows up</Label>
      <Tag x={960} y={740} bg={C.ink} size={52} center start={L(2, 0.0)}>count both, middle value once</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-list': Sol1List,
  'sol1-drop': Sol1Drop,
  'sol1-small': Sol1Small,
  'sol1-big': Sol1Big,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the split bar, a "?" over each block. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Side', <span key="w" style={{ color: VIO }}>Wins?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <div style={{ position: 'absolute', left: 330, top: 140, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}>
        <Tex tex={FLOOR} size={96} />
      </div>
      <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: 660, height: 660 }}>
        <rect x={10} y={290} width={210} height={150} rx={22} fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={9} />
        <rect x={250} y={290} width={400} height={150} rx={22} fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={9} />
        <path d="M 235 300 L 245 330 L 225 360 L 245 390 L 225 420 L 235 432" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <text x={115} y={352} fontSize={46} fontWeight={900} textAnchor="middle" fill={C.ink}>k = 1</text>
        <text x={115} y={410} fontSize={46} fontWeight={900} textAnchor="middle" fill={C.ink}>to 45</text>
        <text x={450} y={352} fontSize={46} fontWeight={900} textAnchor="middle" fill={C.ink}>k = 46</text>
        <text x={450} y={410} fontSize={46} fontWeight={900} textAnchor="middle" fill={C.ink}>to 2026</text>
        <circle cx={115} cy={550} r={80} fill="#fff" stroke={GRN} strokeWidth={9} />
        <text x={115} y={590} fontSize={120} fontWeight={900} textAnchor="middle" fill={GRN}>?</text>
        <circle cx={450} cy={550} r={80} fill="#fff" stroke={VIO} strokeWidth={9} />
        <text x={450} y={590} fontSize={120} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
