import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-third-plus-fifth-divisor';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // q: the single prime
const VIO = '#7b61ff'; // p: the squared prime
const OK = C.green;
const RED = '#ef4343';
const AMB = C.amber;
const cg = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cv = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const P = cv('p');
const Q = cg('q');
const P2 = cv('p^2');
const PQ = `${P}${Q}`;
const P2Q = `${P2}${Q}`;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 120 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.9, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Round tick / cross icon. */
const Ic: React.FC<{ x: number; y: number; start: number; end?: number; bad?: boolean; r?: number }> = ({ x, y, start, end = INF, bad = false, r = 32 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={2 * r} height={2 * r} viewBox="0 0 46 46" style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${pop(f, start)})` }}>
      <circle cx={23} cy={23} r={23} fill={bad ? RED : OK} />
      <path d={bad ? 'M14 14 L32 32 M32 14 L14 32' : 'M12 24 L20 32 L35 15'} stroke="#fff" strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A white card holding one Tex (and optional note line). */
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; tex?: string; size?: number; note?: React.ReactNode; noteColor?: string; dim?: number; glow?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, end = INF, color = C.ink, tex, size = 50, note, noteColor = C.muted, dim = INF, glow = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = ease(f, dim, 10);
  const g = ease(f, glow, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${pop(f, start)})`, opacity: fade(f, start, end) * (1 - 0.65 * d), background: d > 0.5 ? '#eceef4' : '#fff', border: `${5 + 3 * g}px solid ${color}`, borderRadius: 26, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: g > 0 ? `0 0 ${30 * g}px ${color}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {tex && <Tex tex={tex} size={size} />}
      {note && <div style={{ fontSize: 38, fontWeight: 800, color: noteColor, marginTop: 4 }}>{note}</div>}
      {children}
    </div>
  );
};

// ---------- divisor row ----------
type Cell = { t: string; st: number };
const DivRow: React.FC<{ x: number; y: number; cells: Cell[]; w?: number; gap?: number; h?: number; out?: number[]; outAt?: number; outColor?: string; outColors?: string[]; labelsAt?: number; size?: number; labels?: boolean; end?: number; dim?: number }> = ({
  x, y, cells, w = 170, gap = 12, h = 100, out = [], outAt = INF, outColor = AMB, outColors, labelsAt = -99, size = 52, labels = true, end = INF, dim = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const d = 1 - 0.7 * ease(f, dim, 10);
  return (
    <div style={{ opacity: ease(f, labelsAt, 8) * d }}>
      {cells.map((c, i) => {
        const on = out.includes(i) && f >= outAt;
        const col = outColors ? outColors[out.indexOf(i)] : outColor;
        const left = x + i * (w + gap);
        return (
          <div key={i}>
            {labels && f >= labelsAt && (
              <div style={{ position: 'absolute', left, top: y - 46, width: w, textAlign: 'center', opacity: ease(f, labelsAt + i * 3, 8) }}>
                <Tex tex={`d_${i + 1}`} size={34} color={C.muted} />
              </div>
            )}
            {f >= c.st && (
              <div style={{ position: 'absolute', left, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? `${col}22` : '#fff', border: `${on ? 8 : 4}px solid ${on ? col : '#c9cedb'}`, borderRadius: 20, boxShadow: on ? `0 0 22px ${col}77` : '0 3px 10px rgba(30,40,80,0.08)', transform: `scale(${pop(f, c.st)})`, whiteSpace: 'nowrap' }}>
                <Tex tex={c.t} size={size} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const rowCells = (ts: string[], from: number, step = 6): Cell[] => ts.map((t, i) => ({ t, st: from + i * step }));
const Q6 = rowCells(['?', '?', '?', '?', '?', '?'], -99, 0);

// ---------- the number line with the three slots ----------
type Phase = { from: number; slot: 0 | 1 | 2 | 3; vals?: [string, string, string]; chip?: string; bad?: number[] };
const LY = 720;
const TX = [420, 900, 1380];
const SX = [660, 1140, 1540];
const NumLine: React.FC<{ phases: Phase[]; start?: number; end?: number; slotsAt?: number }> = ({ phases, start = -99, end = INF, slotsAt = -99 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let ph: Phase = { from: -INF, slot: 0 };
  for (const p of phases) if (f >= p.from) ph = p;
  const vals = ph.vals ?? ['1', 'p', 'p^2'];
  const bad = ph.bad ?? [];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      <Ov>
        <line x1={300} y1={LY} x2={1700} y2={LY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <path d={`M1700 ${LY} l-22 -14 v28 z`} fill={C.ink} />
        {TX.map((x, i) => <line key={i} x1={x} y1={LY - 16} x2={x} y2={LY + 16} stroke={i ? VIO : C.ink} strokeWidth={8} strokeLinecap="round" />)}
      </Ov>
      {TX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 90, top: LY + 24, width: 180, textAlign: 'center' }}>
          <Tex tex={vals[i]} size={52} color={i ? VIO : C.ink} />
        </div>
      ))}
      {SX.map((x, i) => {
        const st = slotsAt + i * 14;
        if (f < st) return null;
        const b = bad.includes(i + 1);
        const here = ph.slot === i + 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 30, top: LY - 30, width: 60, height: 60, borderRadius: '50%', boxSizing: 'border-box', background: b ? RED : '#fff', border: `5px solid ${b ? RED : here ? GRN : C.muted}`, color: b ? '#fff' : here ? GRN : C.muted, fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, st)})` }}>
            {i + 1}
          </div>
        );
      })}
      {ph.slot > 0 && (
        <div key={ph.from} style={{ position: 'absolute', left: SX[ph.slot - 1] - 70, top: LY - 128, width: 140, height: 78, borderRadius: 22, background: bad.includes(ph.slot) ? RED : GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, ph.from)})`, boxShadow: '0 8px 20px rgba(12,194,129,0.35)' }}>
          <Tex tex={ph.chip ?? 'q'} size={52} color="#fff" />
        </div>
      )}
    </div>
  );
};

// ---------- the question card ----------
const CHOICES = ['175', '251', '274', '350', '857'];
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; litAt?: number; lit?: number; size?: number }> = ({ x, y, starts, litAt = INF, lit = 3, size = 52 }) => {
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

const QCard: React.FC<{ narrow?: boolean; s: number[]; mk3?: number; mk4?: number; bgAt?: number }> = ({ narrow = false, s, mk3 = INF, mk4 = INF, bgAt }) => {
  const f = useCurrentFrame();
  const w = narrow ? 1290 : 1720;
  const x = narrow ? 60 : 100;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 120, width: w, height: 470, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, bgAt ?? Math.min(...s) - 4, 10) }} />
      <div style={{ position: 'absolute', left: x + 50, top: 140, width: w - 100, fontSize: 46, fontWeight: 700, ...fadeUp(f, s[0], 10) }}>
        A positive integer <i>n</i> has exactly 6 positive divisors.
      </div>
      <div style={{ position: 'absolute', left: x + 50, top: 225, ...fadeUp(f, s[1], 10) }}>
        <Tex tex={T`d_1<d_2<d_3<d_4<d_5<d_6`} size={58} />
      </div>
      <div style={{ position: 'absolute', left: x + 50, top: 315, ...fadeUp(f, s[2], 10) }}>
        <Mark on={mk3}><Tex tex={T`d_3+d_5=42`} size={72} /></Mark>
      </div>
      <div style={{ position: 'absolute', left: x + 50, top: 440, width: w - 100, fontSize: 46, fontWeight: 700, ...fadeUp(f, s[3], 10) }}>
        What is the <Mark on={mk4}>sum of all possible values of <i>n</i></Mark>?
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, string, string[], number, string, string][] = [
    ['12', T`12=${cv('4')}\times${cg('3')}`, ['1', '2', '3', '4', '6', '12'], 250, GRN, 'the prime 3'],
    ['20', T`20=${cv('4')}\times${cg('5')}`, ['1', '2', '4', '5', '10', '20'], 520, VIO, '2 squared'],
  ];
  return (
    <>
      {rows.map(([k, lab, cells, y, col, tag], r) => (
        <div key={k}>
          <Eq x={60} y={y + 14} tex={lab} start={S(0, 0.05 + r * 0.25)} size={56} />
          <DivRow x={470} y={y} cells={rowCells(cells, S(0, 0.15 + r * 0.3), 5)} labels={r === 0} labelsAt={S(0, 0.1)} out={[2]} outAt={S(1, 0.15 + r * 0.35)} outColor={col} />
          <Label x={470 + 2 * 182 + 85} y={y + 112} center start={S(1, 0.2 + r * 0.35)} size={44} color={col}>{tag}</Label>
        </div>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard bgAt={S(0, 0.15)} s={[S(0, 0.15), S(0, 0.25), S(0, 0.35), S(0, 0.45)]} mk3={S(3, 0.55)} mk4={S(4, 0.5)} />
      <ChoiceRow x={100} y={640} starts={CHOICES.map((_, i) => S(0, 0.5 + i * 0.1))} size={56} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DivRow x={420} y={280} cells={Q6} labelsAt={S(0, 0)} out={[2, 4]} outAt={S(0, 0.15)} />
      <Eq x={960} y={450} center tex={T`d_3+d_5=42`} start={S(0, 0.15)} size={84} />
      <Pill x={960} y={600} center start={S(0, 0.6)} color={GRN} size={56}>add up every n</Pill>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard narrow s={[-99, -99, -99, -99]} />
    <ChoiceRow x={60} y={640} starts={[-99, -99, -99, -99, -99]} size={48} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

const Shapes: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const lst = ['1', P, P2, cv('p^3'), cv('p^4'), cv('p^5')];
  return (
    <>
      <Label x={960} y={140} center start={S(0, 0.2)} end={S(1, 0)} size={68}>What can <i>n</i> look like?</Label>
      <Eq x={960} y={130} center tex={T`n=${P}^{a}${Q}^{b}\;\Rightarrow\;(a+1)(b+1)\text{ divisors}`} start={S(1, 0.05)} end={S(3, 0)} size={56} />
      <Card x={140} y={250} w={760} h={170} start={S(1, 0.55)} color={VIO} tex={T`6=6\;\Rightarrow\;${cv('p^5')}`} size={64} dim={S(4, 0.6)} />
      <Card x={1020} y={250} w={760} h={170} start={S(1, 0.8)} color={GRN} tex={T`6=3\times2\;\Rightarrow\;${P2Q}`} size={64} glow={S(4, 0.6)} />
      <DivRow x={120} y={540} cells={rowCells(lst, S(3, 0.05), 6)} labelsAt={S(3, 0)} out={[2, 4]} outAt={S(3, 0.45)} dim={S(4, 0.6)} />
      <Eq x={1270} y={470} tex={T`p=2:\;4+16=20`} start={S(4, 0.0)} size={46} />
      <Eq x={1270} y={550} tex={T`p=3:\;9+81=90`} start={S(4, 0.25)} size={46} />
      <Pill x={1270} y={635} start={S(4, 0.4)} color={RED} size={44}>42 skipped</Pill>
    </>
  );
};

const GX = (i: number) => 600 + i * 260;
const GY = [280, 410];
const GRID = [['1', P, P2], [Q, PQ, P2Q]];
const Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const lift = ease(f, S(2, 0.55), 14);
  return (
    <>
      {GRID.map((row, r) => row.map((t, c) => {
        const ghostSt = S(0, 0.1 + (r * 3 + c) * 0.08);
        const st = S(1, 0.12 + (r * 3 + c) * (r ? 0.1 : 0.1));
        if (f < ghostSt) return null;
        const filled = f >= st;
        const isQ = r === 1 && c === 0;
        const gone = isQ && lift > 0.05;
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX(c), top: GY[r], width: 200, height: 110, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: filled && !gone ? '#fff' : 'transparent', border: filled && !gone ? '4px solid #c9cedb' : `4px dashed ${C.line}`, borderRadius: 22, boxShadow: filled && !gone ? '0 3px 10px rgba(30,40,80,0.08)' : 'none', transform: `scale(${pop(f, ghostSt)})`, opacity: ease(f, ghostSt, 8) }}>
            {filled && !gone && <span style={{ opacity: ease(f, st, 6) }}><Tex tex={t} size={60} /></span>}
          </div>
        );
      }))}
      {GY.map((y, r) => [0, 1].map((c) => f >= S(2, 0.05) && (
        <Ov key={`${r}${c}`}>
          <g opacity={ease(f, S(2, 0.05 + r * 0.1), 10)}>
            <line x1={GX(c) + 208} y1={y + 55} x2={GX(c + 1) - 12} y2={y + 55} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <path d={`M${GX(c + 1) - 8} ${y + 55} l-16 -11 v22 z`} fill={C.ink} />
          </g>
        </Ov>
      )))}
      {lift > 0.05 && (
        <div style={{ position: 'absolute', left: 600 + (240 - 600 - 0) * lift - 0, top: GY[1] - 20 * lift, width: 200, height: 110, borderRadius: 22, background: GRN, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${10 + 14 * lift}px ${20 + 20 * lift}px rgba(12,194,129,0.4)` }}>
          <Tex tex="q" size={64} color="#fff" />
        </div>
      )}
      <NumLine start={S(3, 0)} slotsAt={S(3, 0.28)} phases={[]} />
    </>
  );
};

const listRow = (ts: string[], scene: Scene, y: number, outAt: number, from = 0.45) => (
  <DivRow x={420} y={y} cells={rowCells(ts, at(scene, 0, from), 6)} labelsAt={at(scene, 0, from)} out={[2, 4]} outAt={outAt} h={90} />
);

const Spot1: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DivRow x={420} y={165} h={90} cells={rowCells(['1', Q, P, PQ, P2, 'n'], S(0, 0.45), 6)} labelsAt={S(0, 0.45)} out={[2, 4]} outAt={S(1, 0.2)} />
      <Eq x={960} y={300} center tex={T`${P}+${P2}=42`} start={S(1, 0.5)} size={76} />
      <Card x={110} y={430} w={530} h={160} start={S(2, 0.05)} tex={T`p=5:\;5+25=30`} size={42} note="not 42" noteColor={RED} />
      <Card x={695} y={430} w={530} h={160} start={S(2, 0.3)} tex={T`p=7:\;7+49=56`} size={42} note="not 42" noteColor={RED} />
      <Card x={1280} y={430} w={530} h={160} start={S(2, 0.55)} color={RED} tex={T`p=6:\;6+36=42`} size={42} note="6 isn't prime" noteColor={RED} />
      <Ic x={1810} y={432} start={S(2, 0.8)} bad r={28} />
      <NumLine slotsAt={-99} phases={[{ from: 0, slot: 1 }, { from: S(2, 0.85), slot: 1, bad: [1] }]} />
    </>
  );
};

const Spot2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const prs: [string, boolean][] = [[T`2\cdot3=6`, true], [T`3\cdot4=12`, true], [T`5\cdot6=30`, true], [T`7\cdot8=56`, false]];
  return (
    <>
      <DivRow x={420} y={150} h={90} cells={rowCells(['1', P, Q, P2, PQ, 'n'], S(1, 0.45), 6)} labelsAt={S(1, 0.4)} out={[2, 4]} outAt={S(2, 0.0)} />
      <Eq x={960} y={250} center tex={T`${Q}+${PQ}=42`} start={S(2, 0.1)} size={50} />
      <Eq x={960} y={312} center tex={T`${Q}(${P}+1)=42`} start={S(2, 0.55)} size={50} />
      <Eq x={720} y={376} center tex={T`${Q}>${P}\;\Rightarrow\;${P}(${P}+1)<42`} start={S(3, 0.1)} size={50} />
      <Eq x={1320} y={376} tex={T`${P}\in\{2,3,5\}`} start={S(3, 0.85)} size={50} color={GRN} />
      {prs.map(([t, ok], i) => (
        <Card key={i} x={110 + 440 * i} y={465} w={400} h={90} start={S(3, 0.3 + i * 0.12)} end={S(4, 0)} color={ok ? OK : RED} tex={t} size={44} />
      ))}
      <Card x={100} y={455} w={840} h={135} start={S(4, 0.0)} end={S(5, 0)} color={RED} tex={T`p=2:\;3q=42\Rightarrow q=14`} size={42} note="14 isn't prime" noteColor={RED} />
      <Card x={980} y={455} w={840} h={135} start={S(4, 0.5)} end={S(5, 0)} color={RED} tex={T`p=3:\;4q=42`} size={42} note="not a whole number" noteColor={RED} />
      <Card x={100} y={460} w={860} h={110} start={S(5, 0.05)} color={OK} tex={T`p=5:\;6q=42\Rightarrow q=7`} size={46} />
      <Eq x={1010} y={478} tex={T`5<7<25`} start={S(5, 0.5)} size={56} color={OK} />
      <Eq x={1450} y={480} tex={T`n=5^2\cdot7`} start={S(5, 0.8)} size={48} />
      <NumLine phases={[{ from: 0, slot: 2 }, { from: S(5, 0.45), slot: 2, vals: ['1', '5', '25'], chip: '7' }]} />
    </>
  );
};

const Spot3: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DivRow x={420} y={160} h={90} cells={rowCells(['1', P, P2, Q, PQ, 'n'], S(0, 0.45), 6)} labelsAt={S(0, 0.45)} out={[2, 4]} outAt={S(1, 0.0)} />
      <Eq x={960} y={270} center tex={T`${P2}+${PQ}=${P}(${P}+${Q})=42`} start={S(1, 0.2)} size={58} />
      <Eq x={960} y={350} center tex={T`${P2}<42\;\Rightarrow\;${P}\in\{2,3,5\}`} start={S(2, 0.2)} size={58} />
      <Card x={60} y={445} w={580} h={140} start={S(3, 0.1)} color={OK} tex={T`p=2:\;2+q=21`} size={44} note="q = 19 > 4" noteColor={OK} />
      <Card x={670} y={445} w={580} h={140} start={S(4, 0.1)} color={OK} tex={T`p=3:\;3+q=14`} size={44} note="q = 11 > 9" noteColor={OK} />
      <Card x={1280} y={445} w={580} h={140} start={S(5, 0.1)} color={RED} tex={T`p=5:\;42\div5`} size={44} note="not whole" noteColor={RED} />
      <Ic x={620} y={455} start={S(3, 0.7)} r={28} />
      <Ic x={1230} y={455} start={S(4, 0.7)} r={28} />
      <Ic x={1840} y={455} start={S(5, 0.6)} bad r={28} />
      <NumLine phases={[
        { from: 0, slot: 3 },
        { from: S(3, 0.4), slot: 3, vals: ['1', '2', '4'], chip: '19' },
        { from: S(4, 0.4), slot: 3, vals: ['1', '3', '9'], chip: '11' },
        { from: S(5, 0.1), slot: 3, bad: [3] },
      ]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const cards: [string, string][] = [[T`${cv('4')}\times${cg('19')}`, '76'], [T`${cv('9')}\times${cg('11')}`, '99'], [T`${cv('25')}\times${cg('7')}`, '175']];
  return (
    <>
      {cards.map(([a, b], i) => {
        const x = 150 + 550 * i;
        const sw = S(1, 0.03 + i * 0.1);
        return (
          <div key={i}>
            <Card x={x} y={170} w={520} h={140} start={S(0, 0.1 + i * 0.3)} color={i === 0 ? VIO : i === 1 ? GRN : C.ink}>
              <div style={{ opacity: 1 - ease(f, sw, 8), position: 'absolute' }}><Tex tex={a} size={76} /></div>
              <div style={{ opacity: ease(f, sw, 8), position: 'absolute' }}><Tex tex={b} size={84} /></div>
            </Card>
          </div>
        );
      })}
      <Eq x={900} y={375} center tex={T`76+99+175=350`} start={S(1, 0.55)} size={90} />
      <Badge x={1700} y={460} value="350" start={S(1, 0.9)} r={120} />
      <ChoiceRow x={100} y={640} starts={CHOICES.map(() => 0)} litAt={S(1, 0.9)} lit={3} size={56} />
      <Chime start={S(1, 0.9)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const forms = [T`${P}(${P}+1)`, T`${Q}(${P}+1)`, T`${P}(${P}+${Q})`];
  const pairs = [T`1\times42`, T`2\times21`, T`3\times14`, T`6\times7`];
  return (
    <>
      {forms.map((t, i) => (
        <div key={i}>
          <Label x={60 + 620 * i + 280} y={118} center start={S(0, 0.35 + i * 0.15)} end={S(6, 0)} size={34} color={C.muted}>spot {i + 1}</Label>
          <Card x={60 + 620 * i} y={165} w={560} h={110} start={S(0, 0.4 + i * 0.15)} end={S(6, 0)} tex={t} size={64} />
        </div>
      ))}
      {pairs.map((t, i) => (
        <Card key={i} x={120 + 440 * i} y={320} w={380} h={100} start={S(1, 0.32 + i * 0.17)} end={S(5, 0)} color={i === 3 ? AMB : C.ink} tex={t} size={54} />
      ))}
      <Eq x={120} y={460} tex={T`${P}(${P}+1)=6\times7\;\Rightarrow\;${P}=6`} start={S(2, 0.3)} end={S(5, 0)} size={48} />
      <Ic x={1250} y={490} start={S(2, 0.75)} end={S(5, 0)} bad />
      <Label x={1300} y={470} start={S(2, 0.75)} end={S(5, 0)} size={42} color={RED}>6 isn&apos;t prime</Label>
      <Eq x={120} y={545} tex={T`${Q}(${P}+1)=7\times6\;\Rightarrow\;${Q}=7,\;${P}=5`} start={S(3, 0.3)} end={S(5, 0)} size={48} />
      <Ic x={1250} y={575} start={S(3, 0.8)} end={S(5, 0)} />
      <Eq x={120} y={630} tex={T`${P}(${P}+${Q})=2\times21\;\Rightarrow\;${P}=2,\,${Q}=19`} start={S(4, 0.25)} end={S(5, 0)} size={48} />
      <Ic x={1250} y={660} start={S(4, 0.5)} end={S(5, 0)} />
      <Eq x={120} y={715} tex={T`${P}(${P}+${Q})=3\times14\;\Rightarrow\;${P}=3,\,${Q}=11`} start={S(4, 0.6)} end={S(5, 0)} size={48} />
      <Ic x={1250} y={745} start={S(4, 0.85)} end={S(5, 0)} />
      <Card x={160} y={330} w={1600} h={120} start={S(5, 0.1)} end={S(6, 0)} color={RED} tex={T`3\times14=${Q}(${P}+1)\;\Rightarrow\;${Q}=3,\;${P}=13`} size={58} />
      <Eq x={560} y={470} center tex={T`3<13`} start={S(5, 0.55)} end={S(6, 0)} size={64} color={RED} />
      <Pill x={1000} y={470} center start={S(5, 0.7)} end={S(6, 0)} color={RED} size={48}>wrong spot!</Pill>
      <NumLine start={S(5, 0.1)} end={S(6, 0)} slotsAt={S(5, 0.1)} phases={[{ from: 0, slot: 0 }, { from: S(5, 0.5), slot: 1, vals: ['1', '13', '169'], chip: '3', bad: [2] }]} />
      <Pill x={960} y={380} center start={S(6, 0.2)} color={VIO} size={66}>Few factor pairs? Factor first!</Pill>
    </>
  );
};

const TRAPS: [string, string, React.ReactNode][] = [
  ['A', T`175=76+99`, 'spot 3 only'],
  ['B', T`251=76+175`, 'missed 99'],
  ['C', T`274=99+175`, 'missed 76'],
  ['E', T`857=350+507`, <Tex key="e" tex={T`507=13^2\times3`} size={46} />],
];
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {TRAPS.map(([l, t, note], i) => {
        const st = S(i, 0.3);
        const y = 130 + 115 * i;
        return (
          <div key={l}>
            <Card x={100} y={y} w={1720} h={100} start={st} color={RED} />
            <Label x={135} y={y + 14} start={st + 4} size={56} color={RED} weight={900}>{l}</Label>
            <Eq x={230} y={y + 12} tex={t} start={st + 6} size={56} />
            <Label x={1010} y={y + 22} start={st + 10} size={42} color={RED}>{note}</Label>
          </div>
        );
      })}
      <DivRow x={120} y={690} h={90} cells={rowCells(['1', '3', '13', '39', '169', '507'], S(4, 0.05), 6)} labelsAt={S(4, 0)} out={[2, 4]} outAt={S(4, 0.35)} size={46} />
      <Eq x={1260} y={702} tex={T`13+169\neq42`} start={S(4, 0.6)} size={56} color={RED} />
    </>
  );
};

const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill x={960} y={140} center start={S(0, 0.1)} color={VIO} size={72}>Your turn!</Pill>
      <DivRow x={420} y={330} cells={Q6} labelsAt={S(0, 0.2)} out={[2, 4]} outAt={S(0, 0.4)} />
      <Eq x={960} y={500} center tex={T`d_3+d_5=30`} start={S(0, 0.55)} size={90} />
      <Label x={960} y={650} center start={S(1, 0.1)} size={58} color={GRN}>sum of all possible n?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 120, width: 1290, height: 470, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <DivRow x={100} y={220} cells={Q6} labelsAt={-99} out={[2, 4]} outAt={-99} />
    <Eq x={705} y={380} center tex={T`d_3+d_5=30`} start={-99} size={80} />
    <Label x={705} y={500} center start={-99} size={46} color={GRN}>sum of all possible n?</Label>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={160} center tex={T`p^5:\;4+16=20,\;\;9+81=90`} start={S(0, 0.2)} end={S(1, 0)} size={64} />
      <Label x={960} y={260} center start={S(0, 0.55)} end={S(1, 0)} size={52} color={RED}>neither is 30</Label>

      <Eq x={960} y={160} center tex={T`${P}+${P2}=30\;\Rightarrow\;${P}=5`} start={S(1, 0.15)} end={S(3, 0)} size={64} />
      <Eq x={960} y={250} center tex={T`${Q}\in\{2,3\}`} start={S(2, 0.1)} end={S(3, 0)} size={64} color={GRN} />
      <Card x={160} y={360} w={760} h={120} start={S(2, 0.55)} end={S(3, 0)} color={OK} tex={T`n=25\times2=50`} size={56} />
      <Card x={1000} y={360} w={760} h={120} start={S(2, 0.8)} end={S(3, 0)} color={OK} tex={T`n=25\times3=75`} size={56} />

      <Eq x={960} y={160} center tex={T`${P}(${P}+1)<30\;\Rightarrow\;${P}\in\{2,3\}`} start={S(3, 0.1)} end={S(4, 0)} size={58} />
      <Card x={100} y={300} w={840} h={140} start={S(3, 0.4)} end={S(4, 0)} color={RED} tex={T`p=2:\;3q=30\Rightarrow q=10`} size={46} note="10 isn't prime" noteColor={RED} />
      <Card x={980} y={300} w={840} h={140} start={S(3, 0.7)} end={S(4, 0)} color={RED} tex={T`p=3:\;4q=30`} size={46} note="not a whole number" noteColor={RED} />

      <Eq x={960} y={160} center tex={T`p=2:\;2+q=15\Rightarrow q=13`} start={S(4, 0.1)} end={S(5, 0)} size={60} />
      <Eq x={960} y={250} center tex={T`13>4`} start={S(4, 0.45)} end={S(5, 0)} size={64} color={OK} />
      <Card x={600} y={370} w={720} h={120} start={S(4, 0.7)} end={S(5, 0)} color={OK} tex={T`n=4\times13=52`} size={56} />

      <Card x={100} y={170} w={900} h={140} start={S(5, 0.05)} end={S(6, 0)} color={RED} tex={T`p=3:\;3+q=10\Rightarrow q=7`} size={46} note="7 < 9: wrong spot" noteColor={RED} />
      <Card x={1040} y={170} w={780} h={140} start={S(5, 0.6)} end={S(6, 0)} color={RED} tex={T`p=5:\;5+q=6\Rightarrow q=1`} size={46} note="1 isn't prime" noteColor={RED} />

      <Eq x={960} y={290} center tex={T`50+52+75=177`} start={S(6, 0.2)} size={96} />
      <Badge x={960} y={560} value="177" start={S(6, 0.85)} r={110} />
      <Chime start={S(6, 0.88)} />

      <NumLine start={S(0, 0)} end={S(6, 0)} slotsAt={S(0, 0.4)} phases={[
        { from: S(1, 0), slot: 1 },
        { from: S(1, 0.5), slot: 1, vals: ['1', '5', '25'] },
        { from: S(3, 0), slot: 2 },
        { from: S(4, 0), slot: 3, vals: ['1', '2', '4'], chip: '13' },
        { from: S(5, 0), slot: 2, vals: ['1', '3', '9'], chip: '7', bad: [3] },
        { from: S(5, 0.6), slot: 0, vals: ['1', '3', '9'], bad: [3] },
      ]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rows = [['1', P, P2], [Q, PQ, P2Q]];
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, textAlign: 'center', fontSize: 60, fontWeight: 900, ...fadeUp(f, S(0, 0.15), 12) }}>
        Numbered divisors? Ask where each prime sits.
      </div>
      {rows.map((row, r) => row.map((t, c) => (
        <div key={`${r}${c}`} style={{ position: 'absolute', left: GX(c), top: 270 + r * 110, width: 200, height: 90, boxSizing: 'border-box', background: '#fff', border: '4px solid #c9cedb', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, S(0, 0.45 + (r * 3 + c) * 0.05), 8) }}>
          <Tex tex={t} size={54} />
        </div>
      )))}
      <div style={{ position: 'absolute', left: 160, top: 495, width: 1600, textAlign: 'center', fontSize: 46, fontWeight: 800, color: GRN, whiteSpace: 'nowrap', ...fadeUp(f, S(1, 0.05), 12) }}>
        <Tex tex={P2Q} size={52} />: q has 3 spots. Try each, then check the order.
      </div>
      <NumLine start={S(1, 0)} slotsAt={S(1, 0.05)} phases={[{ from: S(1, 0.15), slot: 1 }, { from: S(1, 0.4), slot: 2 }, { from: S(1, 0.65), slot: 3 }]} />
      <SignOff start={S(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  shapes: Shapes,
  'sol1-grid': Grid,
  'sol1-spot1': Spot1,
  'sol1-spot2': Spot2,
  'sol1-spot3': Spot3,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'variant-solve': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six big "?" boxes d1..d6 with d3 and d5 outlined. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>175</span>?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, width: 650 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const on = i === 2 || i === 4;
          return (
            <div key={i} style={{ width: 203, height: 170, boxSizing: 'border-box', background: on ? 'rgba(245,159,10,0.16)' : '#fff', border: `${on ? 10 : 5}px solid ${on ? AMB : '#c9cedb'}`, borderRadius: 28, boxShadow: on ? '0 0 26px rgba(245,159,10,0.5)' : '0 6px 18px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex={`d_${i + 1}`} size={44} color={C.muted} />
              <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1, color: on ? AMB : C.ink }}>?</div>
            </div>
          );
        })}
      </div>
      <div style={{ background: '#fff', borderRadius: 30, padding: '8px 36px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
        <Tex tex={T`d_3+d_5=42`} size={80} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
