import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-thousand-over-n-rounded-down';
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
const FLOOR = T`\left\lfloor \dfrac{1000}{n} \right\rfloor`;

const fl = (n: number) => Math.floor(1000 / n);
const pulse = (f: number, st: number, d = 16) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - st) / d)));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; `skip` picks a later word of the phrase. Throws when the phrase is missing. */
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

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((q) => q[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={Math.max(56, size)} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${s})`, background: bg, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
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
const Boxed: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; pad?: number }> = ({ x, y, start, tex, size = 64, color = OK, pad = 8 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', border: `7px solid ${color}`, borderRadius: 22, padding: `${pad}px 28px`, background: '#fff', transform: `scale(${0.9 + 0.1 * s})`, transformOrigin: 'left center', opacity: ease(f, start, 8), boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} color={color === OK ? C.ink : color} />
    </div>
  );
};

const CHOICES = ['31', '32', '61', '62', '63'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number; ok?: { i: number; at: number }; size?: number; gap?: number }> = ({ x, y, start, pulseAt, ok, size = 48, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const pl = pulseAt ? pulse(f, pulseAt(i), 14) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <div style={{ position: 'absolute', right: -22, top: -28, width: 52, height: 52, borderRadius: 26, border: '4px solid #fff', boxSizing: 'content-box' }}><Tick x={0} y={0} start={ok.at} size={52} /></div>}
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
      How many {M(0, 'different values')} does <Tex tex={FLOOR} size={48} /> take as <i>n</i> runs over the integers {M(1, 'from 1 to 1000')}? (Here ⌊x⌋ is the greatest integer not more than x.)
    </div>
  );
};

// ---------- Figure A: the split bar ----------
const FigA: React.FC<{
  tx?: number; ty?: number; s?: number; floorAt?: number; pulseG?: number; pulseP?: number; bounce?: number;
  counts?: number; tie?: number; floorPulse?: number; roundTag?: number; labelsAt?: number;
}> = ({ tx = 0, ty = 0, s = 1, floorAt = 0, pulseG = INF, pulseP = INF, bounce = INF, counts, tie, floorPulse = INF, roundTag, labelsAt = 0 }) => {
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
          <text x={215} y={480} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.ink}>n = 1…31</text>
          <text x={655} y={480} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.ink}>n = 32 … 1000</text>
          <text x={205} y={400} fontSize={52} fontWeight={900} textAnchor="middle" fill={GRN}>n up to 31</text>
          <text x={655} y={400} fontSize={52} fontWeight={900} textAnchor="middle" fill={VIO}>all bigger n</text>
          <line x1={215} y1={500} x2={215} y2={552} stroke={GRN} strokeWidth={5} strokeDasharray="8 8" />
          <line x1={655} y1={500} x2={655} y2={552} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
        </g>
        {counts === undefined || q > 0.02 ? (
          <g opacity={q * lab}>
            <circle cx={215} cy={620 - bnc(bounce)} r={64} fill="#fff" stroke={GRN} strokeWidth={7} />
            <text x={215} y={650 - bnc(bounce)} fontSize={96} fontWeight={900} textAnchor="middle" fill={GRN}>?</text>
            <circle cx={655} cy={620 - bnc(bounce + 4)} r={64} fill="#fff" stroke={VIO} strokeWidth={7} />
            <text x={655} y={650 - bnc(bounce + 4)} fontSize={96} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>
            <text x={435} y={740} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.ink}>how many values?</text>
          </g>
        ) : null}
        {counts !== undefined && count > 0 && (
          <g opacity={count}>
            <rect x={65} y={575} width={300} height={90} rx={45} fill={GRN} />
            <text x={215} y={640} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">31 values</text>
            <rect x={505} y={575} width={300} height={90} rx={45} fill={VIO} />
            <text x={655} y={640} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">31 values</text>
          </g>
        )}
      </Stage>
      {tie !== undefined && f >= tie && (
        <div style={{ position: 'absolute', left: 435, top: 690, transform: `translateX(-50%) scale(${pop(f, tie)})`, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 52, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>
          tie!
        </div>
      )}
      <div style={{ position: 'absolute', left: 530, top: 230, transform: `translate(-50%, -50%) scale(${1 + 0.1 * fp})`, whiteSpace: 'nowrap', clipPath: `inset(-20% ${(1 - wipe) * 100}% -20% 0)`, opacity: wipe > 0 ? 1 : 0 }}>
        <Tex tex={FLOOR} size={80} />
      </div>
      {roundTag !== undefined && (
        <Label x={690} y={150} w={290} size={48} color={AMB} weight={900} start={roundTag}>round down to a whole number</Label>
      )}
    </div>
  );
};

// ---------- Figure B: exact dot plot of floor(1000/n), n = 15..60 ----------
const PX = (n: number) => 120 + (n - 15) * 19.5;
const PY = (v: number) => 700 - (v - 15) * 10;
const FigB: React.FC<{
  gFrom: number; gTo: number; pFrom?: number; pTo?: number; ladG?: number; ladP?: number; ladPStep?: number; pulse31?: number; pulse32?: number; divAt?: number;
}> = ({ gFrom, gTo, pFrom = INF, pTo = INF, ladG = INF, ladP = INF, ladPStep = 5, pulse31 = INF, pulse32 = INF, divAt = 0 }) => {
  const f = useCurrentFrame();
  const gNs = range(17).map((i) => 15 + i); // 15..31
  const pNs = range(29).map((i) => 32 + i); // 32..60
  const dot = (n: number, i: number, cnt: number, from: number, to: number, col: string) => {
    const st = from + (i / cnt) * (to - from);
    const p = ease(f, st, 8);
    if (p <= 0) return null;
    return <circle key={n} cx={PX(n)} cy={PY(fl(n))} r={7.5 * pop(f, st)} fill={col} opacity={p} />;
  };
  const gTicks = gNs.map((n, i) => ({ v: fl(n), st: ladG + i * 5 }));
  const pTicks = range(16).map((i) => ({ v: 31 - i, st: ladP + i * ladPStep }));
  const tick = (t: { v: number; st: number }, col: string) => {
    const p = ease(f, t.st, 6);
    if (p <= 0) return null;
    return <rect key={`${col}${t.v}`} x={104 - 24 * p} y={PY(t.v) - 3} width={24 * p} height={6} rx={3} fill={col} />;
  };
  const a = pulse(f, pulse31, 24);
  const b = pulse(f, pulse32, 24);
  return (
    <Stage>
      <g opacity={ease(f, divAt, 12)}>
        <line x1={108} y1={150} x2={108} y2={PY(15) + 14} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <line x1={108} y1={PY(15) + 14} x2={1008} y2={PY(15) + 14} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        <line x1={442} y1={170} x2={442} y2={PY(15) + 14} stroke={C.ink} strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />
      </g>
      {gNs.map((n, i) => dot(n, i, 17, gFrom, gTo, GRN))}
      {pNs.map((n, i) => dot(n, i, 29, pFrom, pTo, VIO))}
      {gTicks.map((t) => tick(t, GRN))}
      {pTicks.map((t) => tick(t, VIO))}
      {a > 0 && f < pulse31 + 70 && <circle cx={PX(31)} cy={PY(fl(31))} r={16 + 14 * a} fill="none" stroke={AMB} strokeWidth={7} />}
      {b > 0 && f < pulse32 + 70 && <circle cx={PX(32)} cy={PY(fl(32))} r={16 + 14 * b} fill="none" stroke={AMB} strokeWidth={7} />}
    </Stage>
  );
};

/** Text labels that go with Figure B (axes, divider label, zoom note). */
const FigBLabels: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Label x={300} y={60} size={48} color={MUT} start={start}>value</Label>
    <Label x={850} y={718} size={48} center color={MUT} start={start}><i>n</i></Label>
    <Eq x={456} y={128} tex={T`31^2 = 961`} size={56} start={start} />
    <Label x={120} y={722} size={48} center color={MUT} start={start}>15</Label>
    <Label x={432} y={722} size={48} center color={MUT} start={start}>31</Label>
    <Label x={705} y={722} size={48} center color={MUT} start={start}>45</Label>
    <Label x={997} y={722} size={48} center color={MUT} start={start}>60</Label>
    <Label x={118} y={500} size={48} color={MUT} start={start}>32</Label>
    <Label x={118} y={635} size={48} color={MUT} start={start}>16</Label>
    <Label x={150} y={150} size={48} color={MUT} start={start}>66</Label>
    <Label x={560} y={790} size={48} color={MUT} weight={700} center start={start}>zoom: n = 15 to 60</Label>
  </>
);

// ---------- scene: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const P = (ph: string, skip = 0) => wf(scene, 0, ph, skip);
  return (
    <>
      <FigA floorAt={4} pulseG={P('thirty one')} pulseP={P('all bigger')} bounce={P('guess')} />
      <Label x={690} y={150} w={290} size={48} color={AMB} weight={900} start={12}>round down</Label>
    </>
  );
};

// ---------- scene: question ----------
const Question: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string) => wf(scene, i, ph);
  const pulses = [P(4, 'thirty one'), P(4, 'thirty two'), P(4, 'sixty one'), P(5, 'sixty two'), P(5, 'sixty three')];
  return (
    <>
      <FigA floorPulse={P(1, 'floor')} roundTag={P(2, 'round')} />
      <QCard start={0} marks={[P(3, 'different'), P(3, 'from')]} />
      <ChoiceRow x={1000} y={590} start={(i) => 6 + i * 4} pulseAt={(i) => pulses[i]} />
    </>
  );
};

// ---------- scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string) => wf(scene, i, ph);
  const f = useCurrentFrame();
  const slots: (string | null)[] = ['1', '2', '3', null, '1000'];
  const slotAt = [P(0, 'list'), P(0, 'list') + 8, P(0, 'list') + 16, P(0, 'list') + 24, P(0, 'one thousand')];
  const greys = ['#c3c8d4', '#c3c8d4', '#c3c8d4', '#9ea6b8', '#9ea6b8', '#7f889c', '#7f889c', '#7f889c'];
  const l1 = at(scene, 1);
  return (
    <>
      <QCard start={0} />
      <ChoiceRow x={1000} y={590} start={() => 0} />
      {slots.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 50 + i * 180, top: 130, width: 170, textAlign: 'center', opacity: ease(f, slotAt[i], 10), transform: `translateY(${(1 - ease(f, slotAt[i], 10)) * 20}px)` }}>
          <div style={{ fontSize: 48, fontWeight: 800, height: 60, whiteSpace: 'nowrap' }}>{s ? <>n={s}</> : '…'}</div>
          <div style={{ width: 110, height: 90, margin: '8px auto 0', borderRadius: 18, background: s ? '#c3c8d4' : 'transparent', boxShadow: s ? 'inset 0 -6px 0 rgba(0,0,0,0.08)' : 'none' }} />
        </div>
      ))}
      <Label x={500} y={340} size={56} weight={900} color={C.ink} center start={P(0, 'one thousand')}>1000 answers</Label>
      <Win from={l1}>
        <div style={{ position: 'absolute', left: 100, top: 470, display: 'flex', gap: 22 }}>
          {greys.map((g, i) => {
            const dupe = i === 1 || i === 2 || i === 4 || i === 6 || i === 7;
            const fade = dupe ? 1 - 0.8 * ease(f, wf(scene, 1, 'different') + 6 + i * 3, 12) : 1;
            return <div key={i} style={{ width: 78, height: 78, borderRadius: 14, background: g, opacity: ease(f, l1 + i * 3, 8) * fade }} />;
          })}
        </div>
        <Tag x={500} y={620} center bg={VIO} size={56} start={wf(scene, 1, 'different')}>count DIFFERENT</Tag>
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
const TableRows: React.FC<{ a: number[]; b: number[]; dropLabel?: number; tagHundreds?: number; tagOne?: number; qSwitch?: number }> = ({ a, b, dropLabel = INF, tagHundreds = INF, tagOne = INF, qSwitch = INF }) => {
  const f = useCurrentFrame();
  const arrow = (y: number, st: number) => {
    const p = ease(f, st, 10);
    if (p <= 0) return null;
    return (
      <g opacity={p}>
        <line x1={280} y1={y} x2={280} y2={y + 34} stroke={RED} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 262 ${y + 24} L 280 ${y + 44} L 298 ${y + 24}`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <>
      <Stage>{arrow(212, a[1])}</Stage>
      <Eq x={100} y={130} start={a[0]} tex={T`n = 1 \;\to\; 1000`} size={56} />
      <Eq x={100} y={270} start={a[1]} tex={T`n = 2 \;\to\; 500`} size={56} />
      <Eq x={100} y={400} start={a[2]} tex={T`n = 3 \;\to\; 333`} size={56} />
      <Label x={330} y={198} size={48} weight={900} color={RED} start={dropLabel}>−500</Label>
      <Tag x={560} y={405} bg={RED} size={48} start={tagHundreds}>drops by hundreds</Tag>
      <Eq x={100} y={590} start={b[0]} tex={T`n = 501 \;\to\; 1`} size={56} />
      <Eq x={505} y={638} start={b[0] + 8} tex={T`\vdots`} size={56} />
      <Eq x={100} y={740} start={b[1]} tex={T`n = 1000 \;\to\; 1`} size={56} />
      <Tag x={620} y={600} bg={VIO} size={48} start={tagOne}>500 choices of n → ONE value</Tag>
      <Label x={100} y={500} size={52} weight={900} color={AMB} start={qSwitch}>? the switch</Label>
    </>
  );
};

// ---------- scene: sol1-list ----------
const Sol1List: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string, skip = 0) => wf(scene, i, ph, skip);
  return (
    <>
      <TableRows
        a={[P(1, 'one thousand'), P(1, 'five hundred'), P(2, 'three hundred thirty three')]}
        b={[P(3, 'five hundred one'), P(3, 'just')]}
        tagHundreds={P(2, 'hundreds')} tagOne={P(4, 'five hundred')} qSwitch={P(4, 'switch')}
      />
      <Eq x={1040} y={130} start={4} tex={FLOOR} size={72} />
      <Eq x={1120} y={365} start={P(5, 'square root')} tex={T`\sqrt{1000}`} size={60} color={VIO} />
      <Tag x={1400} y={372} bg={VIO} size={48} start={P(5, 'thirty one')}>a bit over 31</Tag>
      <EqSplit x={1120} y={480} size={60} parts={[[T`31^2 = 961`, P(5, 'nine hundred sixty one')], [T`< 1000`, P(5, 'under one thousand', 2)]]} />
    </>
  );
};

// ---------- scene: sol1-drop ----------
const Sol1Drop: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string, skip = 0) => wf(scene, i, ph, skip);
  return (
    <>
      <TableRows a={[0, 0, 0]} b={[0, 0]} dropLabel={P(3, 'five hundred')} />
      <Eq x={1040} y={110} start={P(0, 'subtract')} tex={T`\dfrac{1000}{n} - \dfrac{1000}{n+1}`} size={60} />
      <Eq x={1040} y={285} start={P(1, 'common')} end={P(1, 'tops')} tex={T`= \dfrac{1000n + 1000 - 1000n}{n(n+1)}`} size={56} />
      <Eq x={1040} y={285} start={P(1, 'tops')} tex={T`= \dfrac{\cancel{1000n} + 1000 - \cancel{1000n}}{n(n+1)}`} size={56} />
      <Boxed x={1040} y={450} pad={18} start={P(2, 'one thousand')} tex={T`= \dfrac{1000}{n(n+1)}`} size={64} />
      <Label x={1600} y={515} size={48} weight={900} color={VIO} start={P(2, 'one thousand') + 10}>the drop</Label>
      <EqSplit x={1040} y={690} size={56} parts={[[T`n=1:\ \dfrac{1000}{1 \cdot 2}`, P(3, 'one thousand')], [T`= 500`, P(3, 'five hundred')]]} />
      <Tick x={1700} y={722} start={P(3, "that's")} />
    </>
  );
};

// ---------- scene: sol1-small ----------
const DropBox: React.FC<{ y?: number; end?: number }> = ({ y = 100, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: 1 - ease(f, end, 10), position: 'absolute', left: 1040, top: y, border: `6px solid ${VIO}`, borderRadius: 20, padding: '14px 22px', background: '#fff', whiteSpace: 'nowrap' }}>
      <Tex tex={T`\text{drop} = \dfrac{1000}{n(n+1)}`} size={56} />
    </div>
  );
};

const Sol1Small: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string, skip = 0) => wf(scene, i, ph, skip);
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DropBox />
      <FigB gFrom={L(0, 0.15)} gTo={L(1, 0.9)} ladG={L(2, 0.15)} pulse31={P(3, 'at n equals')} />
      <FigBLabels start={0} />
      <Eq x={1040} y={300} start={P(0, 'times')} tex={T`n \le 31:\ n(n+1) \le 31 \cdot 32`} size={56} />
      <Eq x={1100} y={378} start={P(0, 'nine hundred ninety two')} tex={T`= 992`} size={56} />
      <Eq x={1040} y={460} start={P(1, 'is more')} tex={T`\dfrac{1000}{992} > 1`} size={60} />
      <Tag x={1450} y={480} bg={OK} size={48} start={P(1, 'each drop')}>drop &gt; 1</Tag>
      <Label x={1080} y={645} w={800} size={52} weight={900} color={OK} start={P(3, 'thirty one different')}>n = 1 to 31: 31 different values</Label>
      <Eq x={470} y={476} start={P(3, 'thirty two')} tex={T`\lfloor 1000/31 \rfloor = 32`} size={56} />
    </>
  );
};

// ---------- scene: sol1-big ----------
const Sol1Big: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string, skip = 0, off = 0, nth = 0) => wf(scene, i, ph, skip, off, nth);
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const insetP = ease(f, P(2, 'the value'), 12) * (1 - ease(f, L(3, 0.0), 10));
  return (
    <>
      <DropBox end={L(4, 0.0)} />
      <Win to={L(7, 0.0)}>
        <FigB gFrom={-100} gTo={-50} pFrom={L(0, 0.5)} pTo={L(2, 0.0)} ladG={-1000} ladP={P(4, 'we hit')} ladPStep={5} pulse32={P(3, 'thirty two')} divAt={0} />
        <FigBLabels start={0} />
        {/* zoom inset: three neighbouring dots (n = 44, 45, 46: values 22, 22, 21) */}
        {insetP > 0.01 && (
          <div style={{ position: 'absolute', left: 600, top: 240, width: 400, height: 300, opacity: insetP }}>
            <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${MUT}`, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }} />
            <svg viewBox="0 0 400 300" width={400} height={300} style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={60} y1={150} x2={200} y2={150} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
              <line x1={200} y1={150} x2={330} y2={196} stroke={VIO} strokeWidth={5} strokeDasharray="8 8" />
              <circle cx={60} cy={150} r={20} fill={VIO} />
              <circle cx={200} cy={150} r={20} fill={VIO} />
              <circle cx={330} cy={196} r={20} fill={VIO} />
              <text x={130} y={125} fontSize={48} fontWeight={900} textAnchor="middle" fill={C.ink}>stays</text>
              <text x={290} y={274} fontSize={48} fontWeight={900} textAnchor="middle" fill={RED}>down 1</text>
              <text x={200} y={64} fontSize={48} fontWeight={800} textAnchor="middle" fill={MUT}>zoom in</text>
            </svg>
          </div>
        )}
        <Tag x={500} y={440} bg={AMB} size={48} start={P(3, 'is thirty one')}>31</Tag>
        <Tag x={600} y={330} bg={VIO} size={48} start={P(3, 'very end')}>{'n = 1000 → 1'}</Tag>
        <Tag x={220} y={600} bg={VIO} size={48} start={P(4, 'down to one')}>... down to 1</Tag>
        {/* L5: divider between the two groups */}
        <Win from={L(5, 0.1)}>
          <Stage>
            <line x1={190} y1={PY(31.5)} x2={1000} y2={PY(31.5)} stroke={AMB} strokeWidth={6} strokeDasharray="14 10" />
          </Stage>
          <Label x={700} y={PY(31.5) - 78} size={48} weight={900} color={GRN} start={P(5, 'thirty two')}>32 and up</Label>
          <Label x={700} y={PY(31.5) + 15} size={48} weight={900} color={VIO} start={P(5, 'so none')}>31 and below</Label>
        </Win>
      </Win>
      <Win from={L(7, 0.0)}>
        <FigA tx={30} ty={90} s={0.98} counts={P(7, 'thirty one values')} tie={P(7, 'tie')} labelsAt={0} />
      </Win>
      <Eq x={1040} y={300} start={P(0, 'at least')} end={L(4, 0.0)} tex={T`n \ge 32:\ n(n+1) \ge 32 \cdot 33`} size={56} />
      <Eq x={1100} y={378} start={P(0, 'one thousand fifty six')} end={L(4, 0.0)} tex={T`= 1056`} size={56} />
      <Eq x={1040} y={460} start={P(1, 'so now')} end={L(4, 0.0)} tex={T`\dfrac{1000}{1056} < 1`} size={60} />
      <Tag x={1450} y={480} bg={VIO} size={48} start={P(1, 'less than')} end={L(4, 0.0)}>drop &lt; 1</Tag>
      <Label x={1040} y={150} size={56} weight={900} color={VIO} start={P(4, 'thirty one values')}>31 values: 1 to 31</Label>
      <Boxed x={1040} y={380} start={P(6, 'sixty two')} tex={T`31 + 31 = 62`} size={72} />
      <ChoiceRow x={1035} y={768} gap={16} start={() => L(6, 0.1)} ok={{ i: 3, at: P(6, 'choice d') }} size={48} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- scene: sol2 ----------
const KX = (n: number) => 120 + (n - 86) * 48;
const Sol2: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string, skip = 0) => wf(scene, i, ph, skip);
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const winP = ease(f, P(3, 'any whole'), 18);
  const slideFrom = P(5, 'the width');
  const slide = ease(f, slideFrom, P(5, 'window') - slideFrom); // 0..1; stops on the real window for 31, (31.25, 32.26]
  const U = 170; // px per n on the mini line
  const mx = (u: number) => 200 + u * U; // u = n - 30 on the mini line (30..34)
  const wx = 200 + (0.02 + slide * 1.23) * U;
  const inWin = (u: number) => u >= (wx - 200) / U - 0.001 && u < (wx - 200) / U + 1.01;
  return (
    <>
      <Win from={0} to={L(5)}>
        <Label x={100} y={170} size={56} weight={900} color={VIO} start={P(0, 'value')}>value</Label>
        <Eq x={300} y={170} start={P(0, 'find')} tex={T`\longrightarrow`} size={60} color={VIO} />
        <Label x={440} y={170} size={56} weight={900} color={GRN} start={P(0, 'every n', 1)}><i>n</i></Label>
        <Stage>
          <g opacity={ease(f, L(0, 0.6), 14)}>
            <line x1={110} y1={500} x2={1010} y2={500} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            {range(19).map((i) => {
              const n = 86 + i;
              const lit = n >= 91 && n <= 100 && winP > 0.01;
              return <circle key={n} cx={KX(n)} cy={500} r={lit ? 11 + 2 * winP : 7} fill={lit ? GRN : MUT} />;
            })}
          </g>
          {winP > 0.01 && (
            <g opacity={winP}>
              <rect x={KX(90.91)} y={440} width={KX(100) + 16 - KX(90.91)} height={120} rx={20} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={6} />
            </g>
          )}
        </Stage>
        <Label x={KX(91)} y={575} size={48} weight={900} color={GRN} center start={P(3, 'ninety one')}>91</Label>
        <Label x={KX(100)} y={575} size={48} weight={900} color={GRN} center start={P(3, 'one hundred')}>100</Label>
        <Label x={KX(95.5)} y={350} size={52} weight={900} color={GRN} center start={P(3, 'window')}>window for 10</Label>
      </Win>
      <Eq x={1040} y={150} start={4} end={L(1)} tex={FLOOR} size={72} />
      <EqSplit x={1040} y={150} end={L(4)} size={60} parts={[[T`10 \le`, P(1, 'least ten', 1)], [T`\dfrac{1000}{n}`, P(1, 'one thousand')], [T`< 11`, P(1, 'eleven')]]} />
      <EqSplit x={1040} y={310} end={L(4)} size={60} parts={[[T`\dfrac{1000}{11}`, P(2, 'over eleven', 1)], [T`< n \le`, P(2, 'at most')], [T`\dfrac{1000}{10}`, P(2, 'over ten', 1)]]} />
      <Eq x={1040} y={470} start={P(3, 'ninety one')} end={L(4)} tex={T`90.9\ldots < n \le 100`} size={56} color={MUT} />
      <EqSplit x={1040} y={170} end={L(5)} size={60} parts={[[T`\text{width} =`, P(4, 'width')], [T`\dfrac{1000}{v} - \dfrac{1000}{v+1}`, P(4, 'width') + 6]]} />
      <Eq x={1040} y={330} start={P(4, 'thousand')} end={L(5)} tex={T`= \dfrac{1000}{v(v+1)}`} size={60} />
      <Win from={P(4, 'same')} to={L(5)}>
        <Tag x={1040} y={505} bg={VIO} size={48} start={P(4, 'same')}>same formula!</Tag>
        <Eq x={1040} y={600} start={P(4, 'same')} tex={T`\dfrac{1000}{n(n+1)}`} size={60} color={VIO} />
      </Win>
      {/* L5/L6: mini number line with windows */}
      <Win from={L(5)} to={L(7, 0.0)}>
        <Stage>
          <line x1={150} y1={540} x2={1010} y2={540} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          {range(5).map((u) => (
            <circle key={u} cx={mx(u)} cy={540} r={f < L(6) ? (inWin(u) ? 16 : 9) : u === 1 ? 18 : 9} fill={f < L(6) ? (inWin(u) ? GRN : MUT) : u === 1 ? VIO : MUT} />
          ))}
          {f < L(6) && <rect x={wx} y={480} width={1.01 * U} height={120} rx={18} fill={GRN} fillOpacity={0.18} stroke={GRN} strokeWidth={6} />}
          {f >= L(6) && <rect x={mx(0.3)} y={480} width={0.95 * U} height={120} rx={18} fill={VIO} fillOpacity={0.18} stroke={VIO} strokeWidth={6} />}
        </Stage>
        {range(5).map((u) => (
          <Label key={u} x={mx(u)} y={625} size={48} weight={800} color={MUT} center start={L(5)}>{30 + u}</Label>
        ))}
        <Label x={wx + 0.5 * U} y={370} size={48} weight={900} color={GRN} center start={P(5, 'window')} end={L(6)}>window for 31</Label>
        <Label x={mx(0.775)} y={370} size={48} weight={900} color={VIO} center start={P(6, 'their windows')}>window for 32</Label>
      </Win>
      <Win from={L(5)} to={L(7, 0.0)}>
        <EqSplit x={1040} y={170} end={L(6)} size={60} parts={[[T`v \le 31:`, P(5, 'thirty one')], [T`\text{width} > 1`, P(5, 'more than')]]} />
        <Tag x={1040} y={330} bg={OK} size={48} start={P(5, 'always')} end={L(6)}>every value up to 31 appears</Tag>
        <EqSplit x={1040} y={170} size={60} parts={[[T`v \ge 32:`, P(6, 'thirty two')], [T`n \le 31`, P(6, 'thirty one')]]} />
        <Eq x={1040} y={300} start={P(6, 'narrower')} tex={T`\text{width} < 1`} size={60} color={VIO} />
      </Win>
      <Label x={100} y={200} size={56} weight={900} color={GRN} start={L(7, 0.02)}>values 1 to 31: all appear</Label>
      <Tag x={100} y={285} bg={GRN} size={52} start={L(7, 0.02) + 8}>31 values</Tag>
      <Label x={100} y={460} size={56} weight={900} color={VIO} start={P(7, 'thirty one')}>32 and up: one for each n ≤ 31</Label>
      <Tag x={100} y={545} bg={VIO} size={52} start={P(7, 'own value')}>31 values</Tag>
      <Boxed x={1040} y={230} start={P(7, 'sixty two')} tex={T`31 + 31 = 62`} size={80} />
      <Chime start={lineEnd(scene, 7)} />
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
  const P = (i: number, ph: string) => wf(scene, i, ph);
  const cards: { y: number; letter: string; tex: string; ok?: boolean; at: number; x?: number }[] = [
    { y: 130, letter: 'A', tex: T`31`, at: P(0, 'thirty one'), x: P(0, 'only one') },
    { y: 250, letter: 'B', tex: T`32`, at: P(1, 'thirty two'), x: P(1, 'stopping') },
    { y: 370, letter: 'C', tex: T`61 = 31 + 31 - 1`, at: P(2, 'sixty one'), x: P(3, 'starts') },
    { y: 490, letter: 'D', tex: T`62 = 31 + 31`, ok: true, at: 0 },
    { y: 610, letter: 'E', tex: T`63 = 32 + 31`, at: P(4, 'sixty three'), x: P(4, 'in each') },
  ];
  const f = useCurrentFrame();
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
      <Label x={880} y={140} size={48} weight={800} color={RED} start={P(0, 'only one')} w={1000}>only one group</Label>
      <Label x={880} y={260} size={48} weight={800} color={RED} start={P(1, 'then')} w={1000}>stopped at n = 32</Label>
      <Label x={880} y={380} size={48} weight={800} color={RED} start={P(2, 'taking')} w={1000}>took one away</Label>
      <Label x={1270} y={355} size={48} weight={800} color={AMB} start={P(3, 'thirty two')}>first group ends at 32</Label>
      <Label x={1270} y={415} size={48} weight={800} color={AMB} start={P(3, 'thirty one')}>second starts at 31</Label>
      <Label x={880} y={625} size={48} weight={800} color={RED} start={P(4, 'twice')} w={1000}>value 31 counted twice</Label>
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
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\left\lfloor \dfrac{500}{n} \right\rfloor,\ n = 1 \dots 500`} size={64} /></div>
      <div style={{ fontSize: 56, fontWeight: 900, color: VIO, marginTop: 6 }}>How many values?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VariantCard x={470} y={260} start={wf(scene, 0, 'same')} pulseAt={wf(scene, 1, 'floor')} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={900} y={200} start={0} />
    <Countdown scene={scene} seconds={5} x={500} y={500} tick={TICK} />
  </>
);

// ---------- scene: variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string, skip = 0) => wf(scene, i, ph, skip);
  return (
    <>
      <EqSplit x={100} y={130} size={60} parts={[[T`22^2 =`, P(0, 'twenty two')], [T`484`, P(0, 'four hundred eighty four')], [T`< 500`, P(0, 'five hundred')]]} />
      <EqSplit x={100} y={225} size={60} parts={[[T`n \le 21:`, P(1, 'twenty one')], [T`n(n+1) \le 21 \cdot 22`, P(1, 'at most')], [T`= 462 < 500`, P(1, 'four hundred sixty two')]]} />
      <EqSplit x={100} y={320} size={56} lastColor={GRN} parts={[[T`21 \text{ drops} > 1,`, P(2, 'twenty one')], [T`n = 1 \text{ to } 22:`, P(2, 'twenty two')], [T`22 \text{ values}`, P(2, 'gives twenty two', 2)]]} />
      <EqSplit x={100} y={425} size={60} parts={[[T`n \ge 22:`, P(3, 'twenty two')], [T`n(n+1) \ge 22 \cdot 23`, P(3, 'at least')], [T`= 506 > 500`, P(3, 'five hundred six')]]} />
      <Tag x={1450} y={430} bg={VIO} size={48} start={P(3, 'five hundred six')}>drop &lt; 1</Tag>
      <EqSplit x={100} y={520} size={56} parts={[[T`\lfloor 500/22 \rfloor =`, P(4, 'at twenty two', 2)], [T`22,`, P(4, 'is twenty two', 1)], [T`\lfloor 500/23 \rfloor = 21`, P(4, 'twenty one')]]} />
      <EqSplit x={100} y={615} size={56} lastColor={VIO} parts={[[T`\text{down to } 1:`, P(4, 'down to one')], [T`21 \text{ values}`, P(4, 'twenty one more')]]} />
      <Boxed x={100} y={720} start={P(5, 'forty three')} tex={T`22 + 21 = 43`} size={72} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const P = (i: number, ph: string) => wf(scene, i, ph);
  const f = useCurrentFrame();
  const drop = pop(f, P(0, 'square root'));
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 170, transform: 'translate(-50%, -50%)', opacity: ease(f, 4, 14) }}>
        <Tex tex={T`\left\lfloor \dfrac{N}{n} \right\rfloor`} size={80} />
      </div>
      <Stage>
        <rect x={200} y={400} width={640} height={80} rx={16} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={6} opacity={ease(f, 8, 14)} />
        <rect x={900} y={400} width={820} height={80} rx={16} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={6} opacity={ease(f, 8, 14)} />
        <line x1={870} y1={388 - (1 - drop) * 200} x2={870} y2={540} stroke={AMB} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" opacity={Math.min(1, drop)} />
      </Stage>
      <div style={{ position: 'absolute', left: 870, top: 292 - (1 - drop) * 200, transform: 'translateX(-50%)', opacity: Math.min(1, drop) }}>
        <Tex tex={T`\sqrt{N}`} size={64} color={AMB} />
      </div>
      <Label x={520} y={580} w={600} size={50} weight={900} color={GRN} center start={P(1, 'every n')}>every n: a new value</Label>
      <Label x={1310} y={580} w={800} size={50} weight={900} color={VIO} center start={P(1, 'above')}>walks down to 1, no skipping</Label>
      <Tag x={960} y={740} bg={C.ink} size={52} center start={P(2, 'count')}>count both, middle value once</Tag>
      <SignOff start={P(2, 'keep')} text="Keep exploring!" />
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

// YouTube thumbnail (`<slug>-thumb`): the expression and the first rows of its list, then "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <span key="w" style={{ color: RED }}>Repeats</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <div style={{ position: 'absolute', left: 330, top: 110, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}>
        <Tex tex={FLOOR} size={72} />
      </div>
      {[T`1 \to 1000`, T`2 \to 500`, T`3 \to 333`].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 330, top: 270 + i * 90, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={72} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 330, top: 510, transform: 'translate(-50%, -50%)' }}>
        <Tex tex={T`\vdots`} size={48} />
      </div>
      <div style={{ position: 'absolute', left: 330, top: 618, transform: 'translate(-50%, -50%)', fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
