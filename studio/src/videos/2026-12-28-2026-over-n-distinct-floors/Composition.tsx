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
import WORDS from './words.json';

export const SLUG = '2026-12-28-2026-over-n-distinct-floors';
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
const FLOOR = T`\left\lfloor \dfrac{2026}{n} \right\rfloor`;


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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

const fl = (n: number) => Math.floor(2026 / n);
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
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 48, center = false, children }) => {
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', border: `7px solid ${color}`, borderRadius: 22, padding: '14px 28px', background: '#fff', transform: `scale(${0.9 + 0.1 * s})`, transformOrigin: 'left center', opacity: ease(f, start, 8), boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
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
            <span style={{ color: good ? '#fff' : MUT, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <span style={{ position: 'absolute', right: -20, top: -34, width: 56, height: 56, lineHeight: '56px', textAlign: 'center', borderRadius: 999, background: '#fff', color: OK, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Several KaTeX parts on one line, each fading in at its own frame (a result shows only when said). */
const EqP: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 10), transform: `translateY(${(1 - ease(f, st, 12)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

/** The question card (verbatim bank prompt), top right. `marks` = frames at which phrases get highlighted. */
const QCard: React.FC<{ start?: number; marks?: [number, number] }> = ({ start = 0, marks }) => {
  const f = useCurrentFrame();
  const M = (k: number, children: React.ReactNode) => (marks ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 120, width: 860, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      How many {M(0, 'different values')} does <Tex tex={FLOOR} size={48} /> take as <i>n</i> runs through {M(1, <Tex tex={T`1, 2, 3, \ldots, 2026`} size={48} />)}? (Here ⌊<i>y</i>⌋ is the greatest integer less than or equal to <i>y</i>.)
    </div>
  );
};

// ---------- Figure A: the tile strip (n = 1, 2, 3, ..., 2026, each answer still a "?") ----------
const FigA: React.FC<{ t0?: number; tx?: number; floorPulse?: number; roundTag?: number; counter?: number; fewer?: number }> = ({ t0 = 0, tx = 0, floorPulse = INF, roundTag, counter, fewer }) => {
  const f = useCurrentFrame();
  const fp = pulse(f, floorPulse, 18);
  const wipe = ease(f, t0, 26);
  const slots: (string | null)[] = ['1', '2', '3', null, '2026'];
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${tx}px)` }}>
      {slots.map((s, i) => {
        const x = 100 + i * 180;
        const p = ease(f, t0 + 2 + i * 3, 10);
        return s ? (
          <div key={i} style={{ position: 'absolute', left: x - 30, top: 372, width: 210, textAlign: 'center', opacity: p }}>
            <div style={{ fontSize: 48, fontWeight: 800, height: 56, whiteSpace: 'nowrap' }}><i>n</i> = {s}</div>
            <div style={{ width: 150, height: 110, margin: '8px auto 0', borderRadius: 18, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', fontSize: 84, fontWeight: 900, color: GRN, lineHeight: '110px' }}>?</div>
          </div>
        ) : (
          <div key={i} style={{ position: 'absolute', left: x, top: 436, width: 150, textAlign: 'center', fontSize: 72, fontWeight: 900, color: MUT, opacity: p }}>…</div>
        );
      })}
      <div style={{ position: 'absolute', left: 530, top: 246, transform: `translate(-50%, -50%) scale(${1 + 0.1 * fp})`, whiteSpace: 'nowrap', clipPath: `inset(-20% ${(1 - wipe) * 100}% -20% 0)`, opacity: wipe > 0 ? 1 : 0 }}>
        <Tex tex={FLOOR} size={72} />
      </div>
      {roundTag !== undefined && <Label x={700} y={160} w={290} size={48} color={AMB} weight={900} start={roundTag}>round down to a whole number</Label>}
      {counter !== undefined && <Label x={530} y={600} center size={64} weight={900} color={C.ink} start={counter}>2026 divisions</Label>}
      {fewer !== undefined && <Tag x={530} y={700} center bg={VIO} size={52} start={fewer}>fewer than 100 different answers</Tag>}
    </div>
  );
};

// ---------- Figure B: exact dot plot of floor(2026/n), n = 20..90 ----------
const PX = (n: number) => 120 + (n - 20) * 12.571;
const PY = (v: number) => 700 - (v - 20) * 6.4;
const FigB: React.FC<{
  gFrom: number; gTo: number; pFrom?: number; pTo?: number; ladG?: number; ladP?: number; ladPStep?: number; pulse45?: number; pulse46?: number; divAt?: number;
}> = ({ gFrom, gTo, pFrom = INF, pTo = INF, ladG = INF, ladP = INF, ladPStep = 7, pulse45 = INF, pulse46 = INF, divAt = 0 }) => {
  const f = useCurrentFrame();
  const gKs = range(26).map((i) => 20 + i); // 20..45
  const pKs = range(45).map((i) => 46 + i); // 46..90
  const dot = (n: number, i: number, cnt: number, from: number, to: number, col: string) => {
    const st = from + (i / cnt) * (to - from);
    const p = ease(f, st, 8);
    if (p <= 0) return null;
    return <circle key={n} cx={PX(n)} cy={PY(fl(n))} r={7.5 * pop(f, st)} fill={col} opacity={p} />;
  };
  const gTicks = gKs.map((n, i) => ({ v: fl(n), st: ladG + i * 5 }));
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
      {gKs.map((n, i) => dot(n, i, 26, gFrom, gTo, GRN))}
      {pKs.map((n, i) => dot(n, i, 45, pFrom, pTo, VIO))}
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
    <Label x={1016} y={650} size={48} color={MUT} start={start}><i>n</i></Label>
    <Eq x={456} y={128} tex={T`45^2 = 2025`} size={48} start={start} />
    <Label x={120} y={722} size={48} center color={MUT} start={start}>20</Label>
    <Label x={434} y={722} size={48} center color={MUT} start={start}>45</Label>
    <Label x={748} y={722} size={48} center color={MUT} start={start}>70</Label>
    <Label x={1000} y={722} size={48} center color={MUT} start={start}>90</Label>
    <Label x={118} y={511} size={48} color={MUT} start={start}>45</Label>
    <Label x={118} y={658} size={48} color={MUT} start={start}>22</Label>
    <Label x={146} y={150} size={48} color={MUT} start={start}>value 101</Label>
    <Label x={560} y={782} size={48} color={MUT} weight={700} center start={start}>zoom: n = 20 to 90</Label>
  </>
);

// ---------- scene: intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <FigA tx={-40} roundTag={wf(scene, 0, 'rounded')} counter={wf(scene, 0, 'divisions')} fewer={wf(scene, 0, 'fewer than')} />
    <QCard start={lineEnd(scene, 0)} />
    <ChoiceRow x={1000} y={640} start={(i) => lineEnd(scene, 0) + 2 + i * 3} />
  </>
);

// ---------- scene: question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <FigA t0={-40} tx={-40} floorPulse={w(1, 'floor')} roundTag={w(2, 'round')} />
      <QCard start={-20} marks={[w(3, 'different'), w(3, 'from')]} />
      <ChoiceRow x={1000} y={640} start={() => -20} pulseAt={(i) => (i < 3 ? w(4, ['forty-four', 'forty-five', 'eighty-eight'][i]) : w(5, ['eighty-nine', 'ninety'][i - 3]))} />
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
      <Eq x={960} y={120} center start={4} tex={T`n = 1,\ 2,\ 3,\ \dots,\ 2026`} size={64} />
      {slots.map((s, i) => {
        const x = 200 + i * 340;
        const st = L(0, 0.1 + i * 0.12);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 310, width: 260, textAlign: 'center', opacity: ease(f, st, 10), transform: `translateY(${(1 - ease(f, st, 10)) * 20}px)` }}>
            <div style={{ fontSize: 48, fontWeight: 800, height: 60 }}>{s ? <><i>n</i> = {s}</> : '…'}</div>
            <div style={{ width: 150, height: 110, margin: '8px auto 0', borderRadius: 18, background: s ? '#c3c8d4' : 'transparent', boxShadow: s ? 'inset 0 -6px 0 rgba(0,0,0,0.08)' : 'none' }} />
          </div>
        );
      })}
      <Label x={960} y={520} size={60} weight={900} color={C.ink} center start={wf(scene, 0, 'answers')}>2026 answers</Label>
      <Win from={L(1)}>
        <div style={{ position: 'absolute', left: 960 - 4 * 100, top: 620, display: 'flex', gap: 22 }}>
          {greys.map((g, i) => {
            const dupe = i === 1 || i === 2 || i === 4 || i === 6 || i === 7;
            const fade = dupe ? 1 - 0.8 * ease(f, L(1, 0.35 + i * 0.03), 12) : 1;
            return <div key={i} style={{ width: 78, height: 78, borderRadius: 14, background: g, opacity: ease(f, L(1, 0.02 + i * 0.03), 8) * fade }} />;
          })}
        </div>
        <Tag x={960} y={740} center bg={VIO} size={56} start={wf(scene, 1, 'different')}>count DIFFERENT</Tag>
      </Win>
    </>
  );
};

// ---------- scene: try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={1000} y={640} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={500} y={500} tick={TICK} />
  </>
);

// ---------- sol1-list table ----------
const TableRows: React.FC<{ a: number[]; b: number; dropLabel?: number; tagHundreds?: number; tagOne?: number; qSwitch?: number }> = ({ a, b, dropLabel = INF, tagHundreds = INF, tagOne = INF, qSwitch = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, a[1], 10);
  return (
    <>
      <Stage>
        {p > 0 && (
          <g opacity={p}>
            <line x1={280} y1={212} x2={280} y2={246} stroke={RED} strokeWidth={7} strokeLinecap="round" />
            <path d="M 262 236 L 280 256 L 298 236" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Stage>
      <Eq x={100} y={130} start={a[0]} tex={T`n = 1 \;\to\; 2026`} size={56} />
      <Eq x={100} y={270} start={a[1]} tex={T`n = 2 \;\to\; 1013`} size={56} />
      <Eq x={100} y={400} start={a[2]} tex={T`n = 3 \;\to\; 675`} size={56} />
      <Label x={330} y={203} size={48} weight={900} color={RED} start={dropLabel}>−1013</Label>
      <Tag x={560} y={405} bg={RED} size={48} start={tagHundreds}>drops by hundreds</Tag>
      <Eq x={100} y={590} start={b} tex={T`n = 1014 \;\to\; 1`} size={56} />
      <Eq x={505} y={638} start={b + 8} tex={T`\vdots`} size={56} />
      <Eq x={100} y={740} start={b + 14} tex={T`n = 2026 \;\to\; 1`} size={56} />
      <Tag x={620} y={600} bg={VIO} size={48} start={tagOne}>{'over 1000 choices of n → ONE value'}</Tag>
      <Label x={100} y={500} size={52} weight={900} color={AMB} start={qSwitch}>? the switch</Label>
    </>
  );
};

// ---------- scene: sol1-list ----------
const Sol1List: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <TableRows a={[w(1, 'two thousand twenty-six'), w(1, 'one thousand thirteen'), w(2, 'six hundred seventy-five')]} b={w(3, 'gives')} tagHundreds={w(2, 'hundreds')} tagOne={w(4, 'share')} qSwitch={w(4, 'switch')} />
      <Eq x={1040} y={130} start={4} tex={FLOOR} size={72} />
      <Eq x={1100} y={368} start={w(5, 'twenty-five')} end={w(5, 'just')} tex={T`45^2 = 2025`} size={60} />
      <Eq x={1100} y={368} start={w(5, 'just')} tex={T`45^2 = 2025 < 2026`} size={60} />
      <Eq x={1100} y={472} start={w(5, 'twenty-six', 0, 8)} tex={T`\sqrt{2026} \approx 45`} size={60} color={VIO} />
    </>
  );
};

// ---------- scene: sol1-drop ----------
const Sol1Drop: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <TableRows a={[0, 0, 0]} b={0} dropLabel={w(3, "that's")} />
      <Eq x={1040} y={108} start={w(0, 'subtract')} tex={T`\dfrac{2026}{n} - \dfrac{2026}{n+1}`} size={60} />
      <Eq x={1040} y={285} start={w(1, 'bottom')} end={w(1, 'tops')} tex={T`= \dfrac{2026n + 2026 - 2026n}{n(n+1)}`} size={56} />
      <Eq x={1040} y={285} start={w(1, 'tops')} tex={T`= \dfrac{\cancel{2026n} + 2026 - \cancel{2026n}}{n(n+1)}`} size={56} />
      <Boxed x={1040} y={445} start={w(2, 'plus')} tex={T`= \dfrac{2026}{n(n+1)}`} size={64} />
      <Label x={1600} y={495} size={48} weight={900} color={VIO} start={w(2, 'plus')}>the drop</Label>
      <EqP x={1040} y={684} parts={[[T`n=1:\ \dfrac{2026}{1 \cdot 2}`, w(3, 'when')], [T`= 1013`, w(3, 'one thousand thirteen')]]} size={56} />
      <Tick x={1780} y={719} start={w(3, "that's")} />
    </>
  );
};

// ---------- scene: sol1-small ----------
const DropBox: React.FC<{ y?: number; end?: number }> = ({ y = 96, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: 1 - ease(f, end, 10), position: 'absolute', left: 1040, top: y, border: `6px solid ${VIO}`, borderRadius: 20, padding: '12px 22px', background: '#fff', whiteSpace: 'nowrap' }}>
      <Tex tex={T`\text{drop} = \dfrac{2026}{n(n+1)}`} size={50} />
    </div>
  );
};

const Sol1Small: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <DropBox />
      <FigB gFrom={w(0, 'bottom')} gTo={w(1, 'more')} ladG={w(2, 'changes')} pulse45={w(3, 'last')} />
      <FigBLabels start={0} />
      <EqP x={1040} y={275} parts={[[T`n \le 44:`, w(0, 'forty-four')], [T`n(n+1) \le 44 \cdot 45`, w(0, 'forty-four', 0, 0, 1)]]} size={52} />
      <Eq x={1100} y={355} start={w(0, 'one thousand nine hundred eighty')} tex={T`= 1980`} size={52} />
      <EqP x={1040} y={440} parts={[[T`\dfrac{2026}{1980}`, w(1, 'one thousand nine hundred eighty')], [T`> 1`, w(1, 'more than')]]} size={60} />
      <Tag x={1450} y={465} bg={OK} size={48} start={w(1, 'more than')}>drop &gt; 1</Tag>
      <Label x={1080} y={612} w={800} size={52} weight={900} color={OK} start={w(3, 'gives')}>n = 1 to 45: 45 different values</Label>
      <Eq x={470} y={476} start={w(3, 'forty-five', 0, 0, 2)} tex={T`\lfloor 2026/45 \rfloor = 45`} size={48} />
    </>
  );
};

// ---------- scene: sol1-big ----------
const Sol1Big: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const insetS = w(2, 'steps');
  const insetP = ease(f, insetS, 12) * (1 - ease(f, L(3, 0.0), 10));
  return (
    <>
      <DropBox end={L(4, 0.0)} />
      <FigB gFrom={-100} gTo={-50} pFrom={w(0, 'least')} pTo={L(2, 0.0)} ladG={-1000} ladP={w(4, 'we')} ladPStep={6} pulse46={w(3, 'forty-four')} divAt={0} />
      <FigBLabels start={0} />
      {insetP > 0.01 && (
        <div style={{ position: 'absolute', left: 560, top: 206, width: 440, height: 330, opacity: insetP }}>
          <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${MUT}`, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }} />
          <svg viewBox="0 0 440 330" width={440} height={330} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={70} y1={170} x2={220} y2={170} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
            <line x1={220} y1={170} x2={370} y2={226} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
            <circle cx={70} cy={170} r={20} fill={VIO} />
            <circle cx={220} cy={170} r={20} fill={VIO} />
            <circle cx={370} cy={226} r={20} fill={VIO} />
            <text x={145} y={142} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.ink}>stays</text>
            <text x={330} y={300} fontSize={48} fontWeight={900} textAnchor="middle" fill={RED}>down 1</text>
            <text x={220} y={64} fontSize={48} fontWeight={800} textAnchor="middle" fill={MUT}>zoom in</text>
          </svg>
        </div>
      )}
      <Tag x={470} y={396} bg={AMB} size={48} start={w(3, 'forty-four')}>{'n = 46 → 44'}</Tag>
      <Tag x={600} y={290} bg={VIO} size={48} start={w(3, 'very')}>{'n = 2026 → 1'}</Tag>
      <Tag x={190} y={612} bg={VIO} size={48} start={w(4, 'down')}>... down to 1</Tag>
      <Win from={w(5, 'below')}>
        <Stage>
          <line x1={190} y1={PY(44.5)} x2={970} y2={PY(44.5)} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" />
        </Stage>
        <Label x={770} y={PY(44.5) - 66} size={48} weight={900} color={GRN} start={w(5, 'forty-five')}>45 and up</Label>
        <Label x={660} y={PY(44.5) + 4} size={48} weight={900} color={VIO} start={w(5, 'none')}>44 and below</Label>
      </Win>
      <EqP x={1040} y={275} end={L(4, 0.0)} parts={[[T`n \ge 45:`, w(0, 'forty-five')], [T`n(n+1) \ge 45 \cdot 46`, w(0, 'forty-six')]]} size={52} />
      <Eq x={1100} y={355} start={w(0, 'two thousand seventy')} end={L(4, 0.0)} tex={T`= 2070`} size={52} />
      <EqP x={1040} y={440} end={L(4, 0.0)} parts={[[T`\dfrac{2026}{2070}`, w(1, 'so')], [T`< 1`, w(1, 'less than')]]} size={60} />
      <Tag x={1450} y={465} bg={VIO} size={48} start={w(1, 'less than')} end={L(4, 0.0)}>drop &lt; 1</Tag>
      <Label x={1040} y={150} size={56} weight={900} color={VIO} start={w(4, 'forty-four', 0, 0, 0)}>44 values: 1 to 44</Label>
      <Label x={1040} y={240} size={56} weight={900} color={GRN} start={w(6, 'forty-five')}>n = 1 to 45: 45 values</Label>
      <Boxed x={1040} y={380} start={w(6, 'eighty-nine')} tex={T`45 + 44 = 89`} size={72} />
      <ChoiceRow x={1010} y={556} start={() => w(6, 'eighty-nine')} ok={{ i: 3, at: w(6, 'd') }} size={48} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- scene: sol2 ----------
const KX = (n: number) => 120 + (n - 180) * 29.33;
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const winP = ease(f, w(3, 'from'), 18);
  // Examples at true scale: value 40 needs 2026/41 < n <= 2026/40 (only n = 50), value 50 needs 2026/51 < n <= 2026/50 (only n = 40).
  const U = 170; // px per n on the mini line
  const mx = (u: number) => 200 + u * U;
  const lo40 = 2026 / 41 - 48; // u = n - 48
  const lo50 = 2026 / 51 - 38; // u = n - 38
  const slide = ease(f, L(5, 0.08), w(5, 'window') - L(5, 0.08));
  const wu = lo40 + (1 - slide) * 1.4; // slides in, and always holds a dot
  const W40 = 2026 / 40 - 2026 / 41;
  const inWin = (u: number) => u > wu && u <= wu + W40;
  return (
    <>
      <Win from={0} to={L(5)}>
        <Label x={100} y={170} size={56} weight={900} color={VIO} start={w(0, 'pick')}>value</Label>
        <Eq x={300} y={170} start={w(0, 'flip')} tex={T`\longrightarrow`} size={60} color={VIO} />
        <Label x={440} y={170} size={56} weight={900} color={GRN} start={w(0, 'every n', 1)}><i>n</i></Label>
        <Stage>
          <g opacity={ease(f, w(0, 'flip'), 14)}>
            <line x1={110} y1={500} x2={1010} y2={500} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            {range(31).map((i) => {
              const n = 180 + i;
              const inside = n >= 185 && n <= 202;
              const lit = inside && winP > 0.01;
              return <circle key={n} cx={KX(n)} cy={500} r={lit ? 9 + 2 * winP : 7} fill={lit ? GRN : MUT} />;
            })}
          </g>
          {winP > 0.01 && (
            <g opacity={winP}>
              <rect x={KX(184.18)} y={440} width={KX(202.6) - KX(184.18)} height={120} rx={20} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={6} />
            </g>
          )}
        </Stage>
        <Label x={KX(180)} y={575} size={48} color={MUT} center start={w(0, 'flip', 0, 6)}>180</Label>
        <Label x={KX(210)} y={575} size={48} color={MUT} center start={w(0, 'flip', 0, 6)}>210</Label>
        <Label x={KX(185)} y={575} size={48} weight={900} color={GRN} center start={w(3, 'eighty-five')}>185</Label>
        <Label x={KX(202)} y={575} size={48} weight={900} color={GRN} center start={w(3, 'two hundred two')}>202</Label>
        <Label x={KX(193.5)} y={350} size={52} weight={900} color={GRN} center start={w(3, 'window')}>window for 10</Label>
      </Win>
      <EqP x={1040} y={120} end={L(4)} parts={[[T`10 \le`, w(1, 'ten', 0, 0, 1)], [T`\dfrac{2026}{n}`, w(1, 'fraction')], [T`< 11`, w(1, 'eleven')]]} size={60} />
      <EqP x={1040} y={320} end={L(4)} parts={[[T`\dfrac{2026}{11} <`, w(2, 'eleven')], [T`n \le`, w(2, 'and')], [T`\dfrac{2026}{10}`, w(2, 'ten')]]} size={60} />
      <Eq x={1040} y={490} start={w(2, 'ten', 0, 24)} end={L(4)} tex={T`184.18\ldots < n \le 202.6`} size={52} color={MUT} />
      <Eq x={1040} y={170} start={w(4, 'plus')} end={L(5)} tex={T`\text{width} = \dfrac{2026}{v(v+1)}`} size={60} />
      <Win from={w(4, 'same')} to={L(5)}>
        <Tag x={1040} y={380} bg={VIO} size={48} start={w(4, 'same')}>same formula!</Tag>
        <Eq x={1100} y={490} start={w(4, 'formula')} tex={T`\dfrac{2026}{n(n+1)}`} size={60} color={VIO} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Stage>
          <line x1={150} y1={540} x2={940} y2={540} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <rect x={mx(wu)} y={480} width={W40 * U} height={120} rx={18} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={6} />
          {range(5).map((u) => (
            <circle key={u} cx={mx(u)} cy={540} r={inWin(u) ? 16 : 9} fill={inWin(u) ? GRN : MUT} />
          ))}
        </Stage>
        <Label x={mx(0)} y={620} size={48} color={MUT} center start={L(5)}>48</Label>
        <Label x={mx(4)} y={620} size={48} color={MUT} center start={L(5)}>52</Label>
        <Label x={mx(2)} y={370} size={48} weight={900} color={GRN} center start={w(5, 'window')}>window for 40</Label>
        <Label x={mx(2)} y={620} size={48} weight={900} color={GRN} center start={w(5, 'window')}>n = 50</Label>
      </Win>
      <Win from={L(6)}>
        <Stage>
          <line x1={150} y1={540} x2={940} y2={540} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <rect x={mx(lo50)} y={480} width={(2026 / 50 - 2026 / 51) * U} height={120} rx={18} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={6} opacity={ease(f, w(6, 'windows'), 10)} />
          {range(5).map((u) => {
            const on = u === 2 && f >= w(6, 'windows');
            return <circle key={u} cx={mx(u)} cy={540} r={on ? 16 : 9} fill={on ? VIO : MUT} />;
          })}
        </Stage>
        <Label x={mx(0)} y={620} size={48} color={MUT} center start={L(6)}>38</Label>
        <Label x={mx(4)} y={620} size={48} color={MUT} center start={L(6)}>42</Label>
        <Label x={mx(2)} y={370} size={48} weight={900} color={VIO} center start={w(6, 'windows')}>window for 50</Label>
        <Label x={mx(2)} y={620} size={48} weight={900} color={VIO} center start={w(6, 'windows')}>n = 40</Label>
      </Win>
      <Label x={100} y={150} size={52} weight={900} color={VIO} start={w(7, 'forty-five')}>n = 1 to 45: 45 values</Label>
      <Label x={100} y={230} size={52} weight={900} color={GRN} start={w(7, 'forty-four')}>values 1 to 44: 44 values</Label>
      <Win from={L(5)} to={L(7, 0.0)}>
        <EqP x={1040} y={170} end={L(6)} parts={[[T`v \le 44:`, w(5, 'forty-four')], [T`\text{width} > 1`, w(5, 'more than')]]} size={60} />
        <Tag x={1040} y={330} bg={OK} size={48} start={w(5, 'always')} end={L(6)}>every value up to 44 appears</Tag>
        <EqP x={1040} y={170} parts={[[T`v \ge 45:`, w(6, 'and')], [T`n \le 45`, w(6, 'most')]]} size={60} />
        <Eq x={1040} y={300} start={w(6, 'narrower')} tex={T`\text{width} < 1`} size={60} color={VIO} />
      </Win>
      <Boxed x={1040} y={230} start={w(7, 'eighty-nine')} tex={T`44 + 45 = 89`} size={80} />
      <Chime start={lineEnd(scene, 7)} />
      {f >= w(8, 'when', 0, 0, 1) && (
        <div style={{ position: 'absolute', left: 1040, top: 460, width: 780, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '22px 34px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, w(8, 'when', 0, 0, 1)) }}>
          <span style={{ color: VIO }}>Pick this when:</span> does a value appear at all?
        </div>
      )}
    </>
  );
};

// ---------- scene: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const cards: { y: number; letter: string; tex: string; ok?: boolean; at: number; x?: number }[] = [
    { y: 130, letter: 'A', tex: T`44`, at: w(0, 'choice'), x: lineEnd(scene, 0) },
    { y: 250, letter: 'B', tex: T`45`, at: w(1, 'choice'), x: lineEnd(scene, 1) },
    { y: 370, letter: 'C', tex: T`88 = 44 + 44`, at: w(2, 'choice'), x: lineEnd(scene, 3) },
    { y: 490, letter: 'D', tex: T`89 = 45 + 44`, ok: true, at: 0 },
    { y: 610, letter: 'E', tex: T`90 = 45 + 45`, at: w(4, 'choice'), x: w(5, 'belongs') },
  ];
  const a = pulse(f, w(3, 'only'), 30);
  return (
    <>
      {cards.map((c) => {
        const col = c.ok ? OK : RED;
        const struck = c.x !== undefined && f >= c.x;
        return (
          <div key={c.letter}>
            <div style={{ position: 'absolute', left: 80, top: c.y, width: 760, height: 100, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, c.at, 12) }}>
              <span style={{ fontSize: 48, fontWeight: 900, color: col }}>{c.letter}</span>
              <Tex tex={c.tex} size={56} />
            </div>
            {struck && <Cross x={760} y={c.y + 18} start={c.x!} size={64} />}
            {c.ok && <Tick x={760} y={c.y + 18} start={c.at + 1} />}
          </div>
        );
      })}
      <Label x={880} y={140} size={48} weight={800} color={RED} start={w(0, 'counts')} w={1000}>only the values 1 to 44</Label>
      <Label x={880} y={260} size={48} weight={800} color={RED} start={w(1, 'counts')} w={1000}>only the values for n = 1 to 45</Label>
      <Label x={880} y={372} size={48} weight={800} color={RED} start={w(2, 'stopping')} w={1000}>first group stopped at n = 44</Label>
      <Label x={880} y={432} size={48} weight={800} color={AMB} start={w(3, 'forty-five')} w={900}>missed 45: only n = 45 gives it</Label>
      <Stage>
        {range(4).map((i) => <circle key={i} cx={1250 + i * 70} cy={540} r={11} fill={GRN} opacity={ease(f, w(3, 'value') + i * 3, 8)} />)}
        <circle cx={1530} cy={540} r={14} fill={AMB} opacity={ease(f, w(3, 'value') + 12, 8)} />
        {a > 0 && f < w(3, 'only') + 40 && <circle cx={1530} cy={540} r={16 + 18 * a} fill="none" stroke={AMB} strokeWidth={7} />}
      </Stage>
      <Label x={1560} y={510} size={48} weight={800} color={AMB} start={w(3, 'value', 0, 12)}>n = 45</Label>
      <Label x={880} y={615} size={48} weight={800} color={RED} start={w(4, 'both')} w={1000}>45 counted in both groups</Label>
      <Label x={880} y={680} size={48} weight={800} color={AMB} start={w(5, 'every')} w={1000}>every bigger n: 44 or less</Label>
    </>
  );
};

// ---------- scene: variant ----------
const VariantCard: React.FC<{ x: number; y: number; start: number; pulseAt?: number }> = ({ x, y, start, pulseAt = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const pl = pulse(f, pulseAt, 20);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 960, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${1 + 0.05 * pl})` }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\left\lfloor \dfrac{300}{n} \right\rfloor,\ n = 1 \dots 300`} size={64} /></div>
      <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginTop: 6 }}>How many values?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => <VariantCard x={480} y={260} start={wf(scene, 0, 'same')} pulseAt={wf(scene, 1, 'floor')} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={900} y={200} start={0} />
    <Countdown scene={scene} seconds={5} x={500} y={500} tick={TICK} />
  </>
);

// ---------- scene: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  return (
    <>
      <EqP x={100} y={132} parts={[[T`17^2`, w(0, 'seventeen')], [T`= 289`, w(0, 'two hundred')], [T`< 300`, w(0, 'three hundred')]]} size={60} />
      <EqP x={100} y={222} parts={[[T`n \le 16:`, w(1, 'sixteen')], [T`n(n+1) \le 16 \cdot 17`, w(1, 'seventeen')], [T`= 272 < 300`, w(1, 'two hundred')]]} size={60} />
      <EqP x={100} y={318} color={GRN} parts={[[T`n = 1 \text{ to } 17:\ 17 \text{ values,}`, w(2, 'seventeen')], [T`\text{smallest } \lfloor 300/17 \rfloor = 17`, w(2, 'smallest')]]} size={56} />
      <EqP x={100} y={428} parts={[[T`n \ge 17:`, w(3, 'seventeen')], [T`n(n+1) \ge 17 \cdot 18`, w(3, 'eighteen')], [T`= 306 > 300`, w(3, 'three hundred six')]]} size={60} />
      <EqP x={100} y={524} color={VIO} parts={[[T`\text{new values: } 16 \text{ down to } 1,`, w(4, 'sixteen')], [T`16 \text{ values}`, w(4, 'sixteen', 0, 0, 1)]]} size={56} />
      <Tag x={1440} y={222} bg={OK} start={w(2, 'more than')}>drop &gt; 1</Tag>
      <Tag x={1440} y={428} bg={VIO} start={w(4, 'walk')}>drop &lt; 1</Tag>
      <Boxed x={100} y={650} start={w(5, 'thirty-three')} tex={T`17 + 16 = 33`} size={72} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const f = useCurrentFrame();
  const drop = pop(f, w(0, 'split'));
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 190, transform: 'translate(-50%, -50%)', opacity: ease(f, w(0, 'floor'), 14) }}>
        <Tex tex={T`\left\lfloor \dfrac{\text{number}}{n} \right\rfloor`} size={90} />
      </div>
      <Stage>
        <rect x={200} y={470} width={640} height={80} rx={16} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={6} opacity={ease(f, w(0, 'split'), 14)} />
        <rect x={900} y={470} width={820} height={80} rx={16} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={6} opacity={ease(f, w(0, 'split'), 14)} />
        <line x1={870} y1={440 - (1 - drop) * 200} x2={870} y2={610} stroke={AMB} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" opacity={Math.min(1, drop)} />
      </Stage>
      <div style={{ position: 'absolute', left: 870, top: 345 - (1 - drop) * 200, transform: 'translateX(-50%)', opacity: Math.min(1, drop) }}>
        <Tex tex={T`\sqrt{\text{number}}`} size={64} color={AMB} />
      </div>
      <Label x={520} y={640} w={600} size={50} weight={900} color={GRN} center start={w(1, 'every')}>every n: a new value</Label>
      <Label x={1310} y={640} w={800} size={50} weight={900} color={VIO} center start={w(1, 'step')}>steps down to 1, no skips</Label>
      <Tag x={960} y={740} bg={C.ink} size={52} center start={w(2, 'count')}>count both, middle value once</Tag>
      <SignOff start={w(2, 'happy')} text="Happy solving!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the floor expression over four tiles, each answer a "?". No split, no counts, no answer.
export const Thumb: React.FC = () => {
  const tiles: { x: number; w: number; t: string | null }[] = [
    { x: 0, w: 150, t: '1' },
    { x: 165, w: 150, t: '2' },
    { x: 330, w: 70, t: null },
    { x: 415, w: 245, t: '2026' },
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spot', 'the', <span key="r" style={{ color: RED }}>Repeats</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <div style={{ position: 'absolute', left: 330, top: 130, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}>
          <Tex tex={FLOOR} size={96} />
        </div>
        {tiles.map((tl, i) =>
          tl.t ? (
            <div key={i} style={{ position: 'absolute', left: tl.x, top: 340, width: tl.w, height: 260, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `6px solid ${GRN}`, textAlign: 'center', fontWeight: 900 }}>
              <div style={{ fontSize: 52, marginTop: 24 }}><i>n</i> = {tl.t}</div>
              <div style={{ fontSize: 130, color: GRN, lineHeight: 1.1 }}>?</div>
            </div>
          ) : (
            <div key={i} style={{ position: 'absolute', left: tl.x, top: 440, width: tl.w, textAlign: 'center', fontSize: 72, fontWeight: 900, color: MUT }}>…</div>
          ),
        )}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
