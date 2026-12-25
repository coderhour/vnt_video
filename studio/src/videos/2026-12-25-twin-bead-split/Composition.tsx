import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-twin-bead-split';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INK = C.ink, RED = C.red, OK = C.green, AMB = C.amber, BLU = C.blue, VIO = C.violet, MUT = C.muted;
const NEVER = 1e9;
const T = String.raw;
const CHOICES = ['1024', '1640', '1641', '1681', '3281'];

const win = (f: number, a: number, b = NEVER) => ease(f, a, 10) * (1 - ease(f, b, 10));
const pulse = (f: number, a: number, b: number) => {
  const x = (f - a) / (b - a);
  return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ------------------------------------------------------------------ pieces
const BC: Record<string, { bg: string; fg: string; bd: string }> = {
  A: { bg: AMB, fg: '#4a2f00', bd: '#d98200' },
  B: { bg: BLU, fg: '#ffffff', bd: '#2563d4' },
  C: { bg: '#ffffff', fg: '#7d8494', bd: '#9aa1b0' },
};

/** A bead is always a circle with its letter inside; t = '' is an empty (dashed) spot. */
const Bead: React.FC<{ x: number; y: number; t: string; r?: number; op?: number; glow?: number; sc?: number }> = ({ x, y, t, r = 60, op = 1, glow = 0, sc = 1 }) => {
  if (op <= 0) return null;
  const c = BC[t];
  return (
    <div
      style={{
        position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%',
        border: c ? `${Math.max(4, r / 12)}px solid ${c.bd}` : `${Math.max(4, r / 12)}px dashed #b8bfcd`, background: c ? c.bg : 'transparent',
        color: c?.fg, fontSize: r * 1.1, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: op, transform: `scale(${sc * (1 + 0.14 * glow)})`, boxShadow: glow > 0 ? `0 0 ${36 * glow}px ${c?.bd ?? VIO}` : c ? '0 4px 12px rgba(30,40,80,0.12)' : 'none',
      }}
    >
      {t}
    </div>
  );
};

const XS = (i: number) => 400 + 160 * i; // standard 8-bead row
const ROW_Y = 420;
const Thread: React.FC<{ y?: number; x1?: number; x2?: number; op?: number }> = ({ y = ROW_Y, x1 = 300, x2 = 1620, op = 1 }) => (
  <div style={{ position: 'absolute', left: x1, width: x2 - x1, top: y - 3, height: 6, borderRadius: 3, background: '#cfd4e1', opacity: op }} />
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 44, color = INK, w = 900, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, lineHeight: 1.25 }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; box?: string }> = ({ x, y, tex, start, end, size = 56, color, center = true, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}scale(${0.9 + 0.1 * o})`, whiteSpace: 'nowrap' }}>{children}</div>;
};

/** Card with a coloured outline and centred text. */
const Tile: React.FC<{ x: number; y: number; w: number; h?: number; color?: string; fill?: string; start: number; end?: number; glow?: number; size?: number; textColor?: string; children: React.ReactNode }> = ({ x, y, w, h = 96, color = C.line, fill = '#fff', start, end, glow = 0, size = 48, textColor = INK, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 24, background: fill, color: textColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.08 * glow})`, boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${color}` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; bad?: boolean }> = ({ x, y, start, end, size = 56, bad }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: win(f, start, end) }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /> : <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** Twin face (two eyes and a smile). */
const Face: React.FC<{ x: number; y: number; r?: number; op?: number; color?: string }> = ({ x, y, r = 80, op = 1, color = '#ffd9b0' }) => (
  <svg style={{ position: 'absolute', left: x - r, top: y - r, opacity: op }} width={2 * r} height={2 * r} viewBox="-100 -100 200 200">
    <circle r={92} fill={color} stroke="#d9a877" strokeWidth={6} />
    <circle cx={-32} cy={-18} r={9} fill={INK} />
    <circle cx={32} cy={-18} r={9} fill={INK} />
    <path d="M-40 28 Q0 68 40 28" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
  </svg>
);

/** Five answer choices; `hi` = frames at which each pulses, `okAt` = frame choice C turns green. */
const ChRow: React.FC<{ y: number; show: number; hi?: number[]; okAt?: number }> = ({ y, show, hi = [], okAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const g = hi[i] != null ? pulse(f, hi[i], hi[i] + 36) : 0;
        const ok = i === 2 && okAt != null && f >= okAt;
        return (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 345, top: y, width: 320, boxSizing: 'border-box', ...fadeUp(f, show + i * 4, 10), background: ok ? OK : '#fff', color: ok ? '#fff' : INK, border: `5px solid ${ok ? OK : g > 0 ? VIO : 'transparent'}`, borderRadius: 20, padding: '12px 0', textAlign: 'center', fontSize: 54, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.08)${g > 0 ? `, 0 0 ${28 * g}px ${VIO}` : ''}`, transform: `scale(${1 + 0.07 * g})` }}>
            <span style={{ color: ok ? '#fff' : MUT, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </>
  );
};

const QMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

/** The question text card; marks = frames for [8 letters, A B or C, even As, even Bs, zero]. */
const QCard: React.FC<{ y?: number; start?: number; marks?: number[] }> = ({ y = 120, start = 0, marks }) => {
  const f = useCurrentFrame();
  const m = (i: number) => (marks ? marks[i] : NEVER);
  return (
    <div style={{ position: 'absolute', left: 110, width: 1700, top: y, boxSizing: 'border-box', padding: '26px 40px', background: '#fff', borderRadius: 28, fontSize: 52, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      How many strings of <QMark on={m(0)}>8 letters</QMark>, each <QMark on={m(1)}>A, B or C</QMark>, contain <QMark on={m(2)}>an even number of As</QMark> and <QMark on={m(3)}>an even number of Bs</QMark>? <QMark on={m(4)}>(Zero is even.)</QMark>
    </div>
  );
};

const RuleBox: React.FC<{ x: number; y: number; color: string; start: number; dim?: number; children: React.ReactNode; w?: number }> = ({ x, y, color, start, dim = 0, children, w = 520 }) => (
  <Tile x={x} y={y} w={w} h={100} color={dim > 0 ? C.line : color} fill={dim > 0 ? '#eef0f5' : '#fff'} start={start} size={46} textColor={dim > 0 ? MUT : INK}>{children}</Tile>
);

/** Table grid: header + row labels; used by sol1-cases and variant-sol. */
const CX = [260, 700, 1120, 1560];
const Cell: React.FC<{ c: number; y: number; tex: string; start: number; end?: number; color?: string; size?: number }> = ({ c, y, tex, start, end, color, size = 52 }) => (
  <Eq x={CX[c]} y={y} tex={tex} start={start} end={end} size={size} color={color} />
);
const Header: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>
    {['clear beads', 'places', 'colorings', 'strings'].map((h, i) => (
      <Lbl key={i} x={CX[i]} y={y} w={380} center size={40} color={MUT} start={start}>{h}</Lbl>
    ))}
    <Eq x={960} y={y + 50} tex="\rule{1500px}{2pt}" size={10} color={C.line} start={start} />
  </>
);

// ------------------------------------------------------------------ scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ts = ['B', 'A', 'C', 'A', 'B', 'B', 'C', 'B'];
  // twin slots: [amber, blue, blue] around each face
  const slot = (tw: number, k: number) => [(tw === 0 ? 700 : 1220) + (k - 1) * 130, 750];
  const dest: Record<number, [number, number, number]> = { 1: [0, 0, 0], 0: [0, 1, 0], 4: [0, 2, 0], 3: [1, 0, 0], 5: [1, 1, 0], 7: [1, 2, 0] };
  const delay: Record<number, number> = { 1: 0, 3: 8, 0: 50, 4: 58, 5: 66, 7: 74 };
  const lab = [[1, 'amber', 0.2], [0, 'blue', 0.5], [2, 'clear', 0.78]] as const;
  return (
    <>
      <Thread op={1 - ease(f, L(1, 0.1), 10) * 0.5} />
      {ts.map((t, i) => {
        const d = dest[i];
        const p = d ? ease(f, L(1, 0.12) + delay[i], 26) : 0;
        const [tx, ty] = d ? slot(d[0], d[1]) : [XS(i), ROW_Y];
        const g = pulse(f, 4 + i * 10, 30 + i * 10);
        return <Bead key={i} x={lerp(XS(i), tx, p)} y={lerp(ROW_Y, ty, p)} t={t} glow={g} />;
      })}
      {lab.map(([i, s, q]) => (
        <Lbl key={s} x={XS(i)} y={500} w={220} center size={44} color={s === 'amber' ? '#c47d00' : s === 'blue' ? '#2563d4' : MUT} start={L(0, q)} end={L(1, 0.05)}>{s}</Lbl>
      ))}
      <Face x={700} y={600} op={ease(f, L(1, 0), 14)} />
      <Face x={1220} y={600} op={ease(f, L(1, 0), 14)} color="#f8d0c0" />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start={0} marks={[L(1, 0.25), L(1, 0.6), L(2, 0.28), L(2, 0.55), L(2, 0.85)]} />
      <ChRow y={560} show={L(1, 0.5)} hi={[L(3, 0.1), L(3, 0.4), L(3, 0.72), L(4, 0.08), L(4, 0.5)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w0 = 1 - ease(f, L(1, 0), 8);
  const w1 = win(f, L(1, 0.05), L(2, 0));
  const pr = (i: number) => ease(f, L(0, 0.28 + i * 0.07), 16);
  return (
    <>
      {['A', 'B', 'C'].map((t, i) => (
        <div key={t}>
          <div style={{ position: 'absolute', left: 700 + i * 260 - 70, top: 150, width: 140, textAlign: 'center', fontSize: 110, fontWeight: 900, color: INK, opacity: w0 * (1 - pr(i)) * ease(f, 0, 10) }}>{t}</div>
          <Bead x={700 + i * 260} y={210} t={t} r={70} op={w0 * pr(i)} sc={0.8 + 0.2 * pr(i)} />
        </div>
      ))}
      {range(8).map((i) => <Bead key={i} x={XS(i)} y={520} t="" op={w0 * ease(f, L(0, 0.55 + i * 0.03), 12)} />)}
      <div style={{ opacity: w1 }}>
        <Bead x={640} y={420} t="A" r={70} /><Bead x={800} y={420} t="B" r={70} />
        <Bead x={1120} y={420} t="B" r={70} /><Bead x={1280} y={420} t="A" r={70} />
        <div style={{ position: 'absolute', left: 860, width: 200, top: 360, textAlign: 'center', fontSize: 120, fontWeight: 900, color: RED }}>≠</div>
      </div>
      <RuleBox x={170} y={380} color={AMB} start={L(2, 0.25)}>ambers: even</RuleBox>
      <Lbl x={960} y={395} center w={200} size={60} color={VIO} weight={900} start={L(2, 0.55)}>AND</Lbl>
      <RuleBox x={1230} y={380} color={BLU} start={L(2, 0.8)}>blues: even</RuleBox>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} />
    <ChRow y={340} show={0} />
    <Countdown scene={scene} seconds={5} x={960} y={730} tick={TICK} />
  </>
);

const Clear: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lit = pulse(f, L(0, 0.5), L(0, 0.95)) + ease(f, L(2, 0.5), 10) * 0.5;
  return (
    <>
      {(['A', 'B', 'C'] as const).map((t, i) => (
        <div key={t}>
          <Bead x={640 + i * 320} y={190} t={t} r={64} glow={t === 'C' ? lit : 0} op={ease(f, L(0, 0.05 + i * 0.1), 12)} />
          <Lbl x={640 + i * 320} y={266} w={300} center size={40} color={MUT} start={L(0, 0.15 + i * 0.1)}>{['amber', 'blue', 'clear'][i]}</Lbl>
        </div>
      ))}
      <Lbl x={640} y={310} w={280} center size={38} color={MUT} start={L(0, 0.3)}>rule: even</Lbl>
      <Lbl x={960} y={310} w={280} center size={38} color={MUT} start={L(0, 0.4)}>rule: even</Lbl>
      <Pillx x={1280} y={316} center color={MUT} size={40} start={L(0, 0.6)} end={L(2, 0.5)}>no rule?</Pillx>
      <Eq x={960} y={420} tex={T`8-(\text{even ambers})-(\text{even blues})`} start={L(1, 0.35)} size={56} />
      <Eq x={960} y={510} tex={T`=\text{ even}`} start={L(2, 0.1)} size={64} color={VIO} />
      <Pillx x={1280} y={316} center color={VIO} size={40} start={L(2, 0.5)}>even</Pillx>
      {[0, 2, 4, 6, 8].map((n, i) => (
        <Tile key={n} x={320 + 320 * i - 130} y={640} w={270} color={VIO} start={L(3, 0.4 + i * 0.09)} size={50}>{n} clear</Tile>
      ))}
    </>
  );
};

const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const spots = [0, 1, 3, 4, 6];
  const set1 = ['A', 'B', 'A', 'A', 'B'];
  const set2 = ['A', 'B', 'B', 'A', 'B'];
  const swap = f >= L(3, 0.55);
  const fillSet = swap ? set2 : set1;
  const lastLand = f >= L(3, 0.85) ? 'B' : f >= L(3, 0.4) && !swap ? 'A' : '';
  const lastLand2 = swap ? (f >= L(3, 0.85) ? 'B' : '') : lastLand;
  const drop = ease(f, L(0, 0.5), 22);
  return (
    <>
      <Thread />
      <Tile x={60} y={130} w={250} h={90} color={VIO} start={0} glow={pulse(f, L(0, 0.55), L(0, 0.9))} size={48}>2 clear</Tile>
      {range(8).map((i) => {
        if (i === 2 || i === 5) return <Bead key={i} x={XS(i)} y={lerp(120, ROW_Y, drop)} t="C" op={drop > 0 ? 1 : 0} />;
        const k = spots.indexOf(i);
        if (k >= 0) {
          const op = swap ? 1 : ease(f, L(1, 0.15 + k * 0.15), 12);
          return <Fragment key={i}><Bead x={XS(i)} y={ROW_Y} t="" />{op > 0 && <Bead x={XS(i)} y={ROW_Y} t={fillSet[k]} op={swap ? 1 : op} sc={swap ? 1 : 0.8 + 0.2 * op} />}</Fragment>;
        }
        return <Bead key={i} x={XS(i)} y={ROW_Y} t={lastLand2} />;
      })}
      <Lbl x={XS(7)} y={500} w={200} center size={44} color={MUT} start={L(1, 0.75)} end={L(4, 0)}>last</Lbl>
      {spots.map((s, k) => (
        <Lbl key={s} x={XS(s)} y={300} w={120} center size={52} color={VIO} weight={900} start={L(2, 0.1 + k * 0.08)} end={L(3, 0)}>×2</Lbl>
      ))}
      <Eq x={960} y={640} tex={T`2^5=32`} start={L(2, 0.7)} end={L(3, 0)} size={64} color={VIO} />
      <Lbl x={960} y={560} w={1200} center size={52} start={L(3, 0.05)} end={L(3, 0.54)}>ambers so far: 3 → odd</Lbl>
      <Lbl x={960} y={560} w={1200} center size={52} start={L(3, 0.6)}>ambers so far: 2 → even</Lbl>
      <Lbl x={960} y={640} w={1200} center size={52} color={VIO} start={L(4, 0.1)}>last bead: forced</Lbl>
      <Eq x={960} y={730} tex={T`\text{blues}=6-\text{ambers}=6-2=4\text{, even}`} start={L(4, 0.5)} size={52} />
    </>
  );
};

const Places: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const trade = ease(f, L(1, 0.15), 30);
  const x2 = lerp(XS(5), XS(2), trade), x1 = lerp(XS(2), XS(5), trade);
  return (
    <>
      <Thread />
      <Tile x={60} y={130} w={250} h={90} color={VIO} start={0} size={48}>2 clear</Tile>
      {range(8).map((i) => <Bead key={i} x={XS(i)} y={ROW_Y} t="" glow={i === 2 || i === 5 ? 0 : 0} />)}
      <Lbl x={XS(0) - 20} y={290} w={300} size={46} start={L(0, 0.3)} end={L(1, 0)}>8 spots</Lbl>
      <Bead x={XS(2)} y={ROW_Y} t="C" op={ease(f, L(0, 0.35), 10) * (f < L(1, 0.15) ? 1 : 0)} />
      <Bead x={XS(5)} y={ROW_Y} t="C" op={ease(f, L(0, 0.62), 10) * (f < L(1, 0.15) ? 1 : 0)} />
      <Lbl x={XS(5) - 100} y={290} w={300} size={46} start={L(0, 0.62)} end={L(1, 0)}>7 spots</Lbl>
      {f >= L(1, 0.15) && <><Bead x={x1} y={ROW_Y - 14 * Math.sin(trade * Math.PI)} t="C" /><Bead x={x2} y={ROW_Y + 14 * Math.sin(trade * Math.PI)} t="C" /></>}
      <Eq x={960} y={600} tex={T`8\times7=56`} start={L(0, 0.75)} end={L(2, 0)} size={64} />
      <Lbl x={960} y={510} w={1000} center size={44} color={MUT} start={L(1, 0.5)} end={L(2, 0)}>same row, looks identical</Lbl>
      <Eq x={960} y={700} tex={T`56\div2=28\text{ places}`} start={L(1, 0.65)} end={L(2, 0)} size={60} />
      <Eq x={960} y={600} tex={T`28\times32=896`} start={L(2, 0.3)} size={68} color={VIO} />
      <div style={{ position: 'absolute', left: 960, top: 600, opacity: 0 }} />
    </>
  );
};

const MiniRow: React.FC<{ y: number; start: number; end?: number; fill: string[]; hi?: number[] }> = ({ y, start, end, fill, hi = [] }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return (
    <>
      {fill.map((t, i) => <Bead key={i} x={600 + i * 100} y={y} t={t} r={36} op={o} glow={hi.includes(i) ? 0.6 : 0} />)}
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 200 + 110 * i;
  const ns = [0, 2, 4, 6, 8];
  // the two non-clear spots hop around during line 3
  const hop = [[0, 1], [2, 5], [3, 7], [1, 6], [4, 5]];
  const hs = Math.min(4, Math.max(0, Math.floor((f - L(3, 0.35)) / 14)));
  const hi = hs >= 0 && f >= L(3, 0.35) ? hop[hs] : [0, 1];
  const mini6 = range(8).map((i) => (hi.includes(i) ? '' : 'C'));
  const sumAt = L(7, 0.15);
  return (
    <>
      <Header y={125} start={0} />
      {ns.map((n, i) => <Cell key={n} c={0} y={Y(i)} tex={String(n)} start={0} />)}
      <Cell c={1} y={Y(1)} tex="28" start={0} /><Cell c={2} y={Y(1)} tex={T`2^5=32`} start={0} /><Cell c={3} y={Y(1)} tex="896" start={0} />
      <Cell c={1} y={Y(0)} tex="1" start={L(0, 0.35)} /><Cell c={2} y={Y(0)} tex={T`2^7=128`} start={L(0, 0.6)} /><Cell c={3} y={Y(0)} tex="128" start={L(0, 0.85)} />
      <Lbl x={960} y={730} w={1400} center size={44} color={MUT} start={L(0, 0.6)} end={L(1, 0.3)}>8 spots, last one forced</Lbl>
      <Cell c={1} y={Y(2)} tex="70" start={L(1, 0.7)} />
      <Eq x={960} y={702} tex={T`\dfrac{8\cdot7\cdot6\cdot5}{4\cdot3\cdot2\cdot1}=70`} start={L(1, 0.55)} end={L(2, 0.1)} size={54} />
      <Cell c={2} y={Y(2)} tex={T`2^3=8`} start={L(2, 0.4)} /><Cell c={3} y={Y(2)} tex="560" start={L(2, 0.85)} />
      <Cell c={1} y={Y(3)} tex="28" start={L(3, 0.55)} />
      <MiniRow y={806} start={L(3, 0.3)} end={L(4, 0)} fill={mini6} />
      <Lbl x={960} y={718} w={1400} center size={44} color={MUT} start={L(3, 0.3)} end={L(4, 0)}>choose the 2 that aren’t clear: 28</Lbl>
      <Cell c={2} y={Y(3)} tex={T`2^1=2`} start={L(4, 0.45)} /><Cell c={3} y={Y(3)} tex="56" start={L(4, 0.85)} />
      <Cell c={1} y={Y(4)} tex="1" start={L(5, 0.25)} /><Cell c={2} y={Y(4)} tex={T`\text{nothing to color}`} size={44} start={L(5, 0.4)} /><Cell c={3} y={Y(4)} tex="1" start={L(5, 0.7)} />
      <MiniRow y={806} start={L(5, 0.3)} end={L(6, 0)} fill={range(8).map(() => 'C')} />
      <Lbl x={960} y={718} w={1400} center size={44} color={MUT} start={L(5, 0.3)} end={L(6, 0)}>0 ambers ✓ 0 blues ✓</Lbl>
      <Eq x={1560} y={712} tex="\rule{300px}{3pt}" size={10} color={INK} start={L(6, 0.1)} />
      <Eq x={1560} y={730} tex="+\;\,?" size={56} start={L(6, 0.2)} end={sumAt} color={MUT} />
      <Eq x={700} y={745} tex={T`128+896+560+56+1=1641`} start={sumAt} size={56} color={OK} />
      <Eq x={1560} y={730} tex="1641" start={sumAt} size={60} color={OK} />
      <Pillx x={1560} y={810} center color={OK} size={44} start={sumAt}>Choice C ✓</Pillx>
      <Chime start={L(7, 1)} />
    </>
  );
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = (i: number) => 300 + 130 * i;
  const up = ['B', 'B', 'A', 'C', 'A', 'B', 'C', 'A'];
  const low = ['B', 'B', 'C', 'C', 'A', 'B', 'C', 'A'];
  const ptr = f < L(2, 0.35) ? 0 : f < L(2, 0.5) ? 1 : 2;
  const st = f < L(4, 0);
  const o = (k: number) => ease(f, L(2, 0.05), 12) * k;
  return (
    <>
      <RuleBox x={110} y={130} color={AMB} start={0} w={500}>ambers: even</RuleBox>
      <RuleBox x={1050} y={130} color={BLU} start={0} dim={1} w={500}>blues: even</RuleBox>
      <Eq x={960} y={250} tex={T`3\times3\times\cdots\times3=3^8=6561`} start={L(1, 0.3)} size={60} />
      {st && (
        <>
          {up.map((t, i) => <Bead key={i} x={X(i)} y={500} t={t} r={50} op={o(1)} glow={i === 2 ? pulse(f, L(2, 0.5), L(2, 0.8)) : 0} />)}
          <div style={{ position: 'absolute', left: X(ptr) - 25, top: 405, fontSize: 56, color: VIO, opacity: o(1) * (f < L(2, 0.9) ? 1 : 0), fontWeight: 900 }}>▼</div>
          <div style={{ opacity: ease(f, L(2, 0.65), 12) }}>
            {low.map((t, i) => <Bead key={i} x={X(i)} y={740} t={t} r={50} />)}
            <div style={{ position: 'absolute', left: X(2) - 40, top: 600, width: 80, textAlign: 'center', fontSize: 80, fontWeight: 900, color: VIO }}>⇅</div>
          </div>
          <Lbl x={1380} y={470} w={500} size={44} color="#c47d00" start={L(3, 0.1)}>3 ambers: odd</Lbl>
          <Lbl x={1380} y={710} w={500} size={44} color="#2563d4" start={L(3, 0.3)}>2 ambers: even</Lbl>
          <Pillx x={1380} y={580} color={VIO} size={38} start={L(3, 0.6)}>1 pair = 1 even + 1 odd</Pillx>
        </>
      )}
      {!st && f < L(5, 0) && (
        <>
          {range(8).map((i) => <Bead key={i} x={X(i)} y={520} t="B" r={50} op={ease(f, L(4, 0.1), 12)} />)}
          <Lbl x={X(7) + 90} y={470} w={460} size={44} color={MUT} start={L(4, 0.35)}>nobody to swap</Lbl>
          <Lbl x={X(7) + 90} y={540} w={460} size={44} color="#2563d4" start={L(4, 0.65)}>0 ambers: even</Lbl>
        </>
      )}
      <Eq x={960} y={360} tex={T`6561-1=6560`} start={L(5, 0.12)} size={62} />
      <Eq x={960} y={470} tex={T`6560\div2=3280`} start={L(5, 0.4)} size={62} />
      <Eq x={960} y={580} tex={T`3280+1=3281`} start={L(5, 0.72)} size={62} />
    </>
  );
};

const BX = (c: number) => 220 + 270 * c;
const BY = (r: number) => 200 + 270 * r;
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tb = ease(f, L(1, 0.05), 16);
  const lit = (r: number, c: number) => {
    if (r === 0 && c === 0) return Math.max(pulse(f, L(2, 0.15), L(2, 0.45)), f >= L(2, 0.15) && f < L(3, 0) ? 0.6 : 0);
    if (r === 1 && c === 1) return Math.max(pulse(f, L(2, 0.45), L(2, 0.75)), f >= L(2, 0.45) && f < L(3, 0) ? 0.6 : 0);
    return 0;
  };
  const dotsAt: [number, number, number][] = [[0, 0, 0.2], [0, 1, 0.2], [0, 0, 0.45], [1, 0, 0.45], [0, 0, 0.7], [1, 1, 0.7]];
  const cnt = (r: number, c: number) => dotsAt.filter(([a, b, q]) => a === r && b === c && f >= L(3, q)).length;
  const remove = f >= L(5, 0.35) ? 1 : 0;
  const rev = ease(f, L(6, 0.8), 10);
  const diag = ease(f, L(2, 0.5), 14);
  return (
    <>
      {/* chips */}
      <Tile x={960} y={230} w={560} h={84} color={AMB} start={L(0, 0.15)} end={L(3, 0)} size={48}>ambers even: 3281</Tile>
      <Tile x={960} y={330} w={560} h={84} color={BLU} start={L(0, 0.45)} end={L(3, 0)} size={48}>blues even: 3281</Tile>
      <Tile x={960} y={430} w={560} h={84} color={MUT} start={L(0, 0.75)} end={L(3, 0)} size={48}>clears even: 3281</Tile>
      <Lbl x={960} y={540} w={900} size={44} color={MUT} weight={700} start={L(0, 0.45)} end={L(2, 0.1)}>blue: swap B and C, all A left over</Lbl>
      <Lbl x={960} y={610} w={900} size={44} color={MUT} weight={700} start={L(0, 0.75)} end={L(2, 0.1)}>clear: swap A and C, all B left over</Lbl>
      {/* table */}
      <div style={{ opacity: tb }}>
        {['blues even', 'blues odd'].map((s, c) => <Lbl key={s} x={BX(c) + 130} y={145} w={260} center size={40} color="#2563d4" start={L(1, 0.05)}>{s}</Lbl>)}
        {['ambers\neven', 'ambers\nodd'].map((s, r) => (
          <div key={r} style={{ position: 'absolute', left: 0, width: 210, top: BY(r) + 85, textAlign: 'center', fontSize: 40, fontWeight: 800, color: '#c47d00', lineHeight: 1.15, whiteSpace: 'pre' }}>{s}</div>
        ))}
        {[0, 1].map((r) => [0, 1].map((c) => {
          const g = lit(r, c);
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: BX(c), top: BY(r), width: 260, height: 260, boxSizing: 'border-box', borderRadius: 24, background: g > 0 ? 'rgba(123,97,255,0.14)' : '#fff', border: `5px solid ${g > 0 ? VIO : C.line}`, boxShadow: g > 0 ? `0 0 ${30 * g}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.06)' }}>
              {r === 0 && c === 0 && (
                <div style={{ position: 'absolute', top: 30, width: '100%', textAlign: 'center', fontSize: 76, fontWeight: 900, color: rev > 0 ? OK : MUT }}>{rev > 0 ? '1641' : '?'}</div>
              )}
              <div style={{ position: 'absolute', top: 160, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 12 }}>
                {range(Math.max(0, cnt(r, c) - remove)).map((k) => <div key={k} style={{ width: 34, height: 34, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, L(3, 0.2), 30)})` }} />)}
              </div>
              {f >= L(4, 0.2) && f < L(5, 0.35) && cnt(r, c) > 0 && (
                <div style={{ position: 'absolute', top: 205, width: '100%', textAlign: 'center', fontSize: 40, fontWeight: 900, color: VIO }}>×{cnt(r, c)}</div>
              )}
            </div>
          );
        }))}
        {/* outlines */}
        <div style={{ position: 'absolute', left: BX(0) - 10, top: BY(0) - 10, width: 550, height: 280, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 30, opacity: ease(f, L(1, 0.4), 12) * (1 - ease(f, L(3, 0), 10)) }} />
        <div style={{ position: 'absolute', left: BX(0) - 10, top: BY(0) - 10, width: 280, height: 550, boxSizing: 'border-box', border: `7px solid ${BLU}`, borderRadius: 30, opacity: ease(f, L(1, 0.7), 12) * (1 - ease(f, L(3, 0), 10)) }} />
        <Lbl x={BX(1) + 318} y={BY(0) + 105} w={140} size={48} color="#c47d00" start={L(1, 0.5)} end={L(3, 0)}>3281</Lbl>
        <Lbl x={BX(0) + 110} y={BY(1) + 285} w={140} size={48} color="#2563d4" start={L(1, 0.8)} end={L(3, 0)}>3281</Lbl>
        <div style={{ position: 'absolute', left: BX(0) + 130 - 20, top: BY(0) + 130 - 36, width: 560 * 1.05, height: 72, background: 'rgba(138,145,160,0.3)', borderRadius: 36, transformOrigin: '36px 36px', transform: `rotate(45deg) scaleX(${diag})`, opacity: f < L(3, 0) ? 1 : 0, zIndex: -1 }} />
      </div>
      <Eq x={1410} y={600} tex={T`8-\text{even}-\text{even}=\text{even}`} start={L(2, 0.2)} end={L(3, 0)} size={48} color={VIO} />
      <Eq x={1410} y={680} tex={T`8-\text{odd}-\text{odd}=\text{even}`} start={L(2, 0.5)} end={L(3, 0)} size={48} color={VIO} />
      <Eq x={1410} y={760} tex={T`\text{clears even: }3281`} start={L(2, 0.75)} end={L(3, 0)} size={48} />
      <Eq x={1410} y={250} tex={T`3281+3281+3281=9843`} start={L(3, 0.05)} end={L(7, 0)} size={52} />
      <Eq x={1410} y={350} tex={T`9843-6561`} start={L(5, 0.15)} end={L(6, 0.1)} size={56} />
      <Eq x={1410} y={350} tex={T`9843-6561=3282`} start={L(6, 0.1)} end={L(7, 0)} size={56} />
      <Eq x={1410} y={450} tex={T`3282\div2=1641`} start={L(6, 0.5)} end={L(7, 0)} size={60} color={OK} />
      <Pillx x={1410} y={560} center color={OK} size={44} start={L(6, 0.8)} end={L(7, 0)}>Choice C ✓</Pillx>
      <Chime start={L(6, 1)} />
      <Tile x={1000} y={300} w={800} h={290} color={VIO} start={L(7, 0.1)} size={52}>
        <div style={{ textAlign: 'center', lineHeight: 1.35, whiteSpace: 'normal' }}>long string<br />→ many cases<br />→ use the table</div>
      </Tile>
    </>
  );
};

const CardTitle: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Pillx x={960} y={80} center color={RED} size={52} start={start} end={end}>{children}</Pillx>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const half = (i: number) => 470 + 140 * i + (i > 3 ? 40 : 0);
  const sD = ['A', 'A', 'C', 'B', 'B', 'C', 'B', 'A'];
  return (
    <>
      <CardTitle start={0} end={L(1, 0)}>Choice B ✗</CardTitle>
      <Eq x={960} y={230} tex={T`128+896+560+56=1640`} start={L(0, 0.3)} end={L(1, 0)} size={64} color={RED} box={RED} />
      <MiniRow y={500} start={L(0, 0.55)} end={L(1, 0)} fill={range(8).map(() => 'C')} />
      <Lbl x={960} y={590} w={1400} center size={48} color={RED} start={L(0, 0.7)} end={L(1, 0)}>+ 1 forgotten: all clear</Lbl>

      <CardTitle start={L(1, 0)} end={L(2, 0)}>Choice E ✗</CardTitle>
      <Lbl x={960} y={260} w={1300} center size={56} start={L(1, 0.3)} end={L(2, 0)}>ambers even: 3281</Lbl>
      <Tick x={1560} y={290} start={L(1, 0.3)} end={L(2, 0)} />
      <Lbl x={960} y={400} w={1300} center size={56} color={RED} start={L(1, 0.65)} end={L(2, 0)}>blues: not checked</Lbl>
      <Tick x={1560} y={430} bad start={L(1, 0.65)} end={L(2, 0)} />

      <CardTitle start={L(2, 0)} end={L(4, 0)}>Choice D ✗</CardTitle>
      {f >= L(2, 0) && f < L(4, 0) && (
        <>
          {sD.map((t, i) => <Bead key={i} x={half(i)} y={310} t={t} r={50} />)}
          <div style={{ position: 'absolute', left: 970 - 3, top: 220, width: 6, height: 180, background: RED, borderRadius: 3, opacity: ease(f, L(2, 0.3), 10) }} />
        </>
      )}
      <Eq x={960} y={450} tex={T`\text{even ambers in 4 beads: }\dfrac{3^4+1}{2}=41`} start={L(2, 0.4)} end={L(3, 0)} size={52} />
      <Eq x={960} y={600} tex={T`41\times41=1681`} start={L(2, 0.75)} end={L(3, 0)} size={64} color={RED} />
      <Lbl x={half(1) + 70} y={420} w={500} center size={44} color="#c47d00" start={L(3, 0.1)} end={L(4, 0)}>2 ambers ✓</Lbl>
      <Lbl x={half(5) + 20} y={420} w={500} center size={44} color="#2563d4" start={L(3, 0.3)} end={L(4, 0)}>2 blues ✓</Lbl>
      <Lbl x={960} y={540} w={1500} center size={52} color={RED} start={L(3, 0.62)} end={L(4, 0)}>whole string: 3 ambers ✗, 3 blues ✗</Lbl>

      <CardTitle start={L(4, 0)} end={L(5, 0)}>Choice A ✗</CardTitle>
      <Eq x={960} y={240} tex={T`\text{places: }1+28+70+28+1=128`} start={L(4, 0.2)} end={L(5, 0)} size={56} />
      <Eq x={960} y={380} tex={T`128\times8=1024`} start={L(4, 0.6)} end={L(5, 0)} size={64} color={RED} />

      <CardTitle start={L(5, 0)}>colorings per place</CardTitle>
      {[128, 32, 8, 2, 1].map((n, i) => (
        <Tile key={n} x={320 + 320 * i - 130} y={300} w={270} color={n === 8 ? OK : C.line} start={L(5, 0.1 + i * 0.08)} glow={n === 8 ? 1 : 0} size={60}>{n}</Tile>
      ))}
      {[0, 2, 4, 6, 8].map((n, i) => <Lbl key={n} x={320 + 320 * i} y={410} w={270} center size={40} color={MUT} start={L(5, 0.1 + i * 0.08)}>{n} clear</Lbl>)}
      <Lbl x={960} y={500} w={1400} center size={46} color={OK} start={L(5, 0.5)}>only 4 clear gives 8</Lbl>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, width: 1600, top: 110, textAlign: 'center', fontSize: 62, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, 0) }}>
        <QMark on={L(0, 0.35)}>7 beads</QMark>, each A, B or C.<br />Even ambers, even blues.
      </div>
      {range(7).map((i) => <Bead key={i} x={480 + 160 * i} y={520} t="" glow={pulse(f, L(0, 0.35) + i * 6, L(0, 0.35) + i * 6 + 30)} op={ease(f, 8 + i * 3, 10)} />)}
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 160, width: 1600, top: 100, textAlign: 'center', fontSize: 58, fontWeight: 800, lineHeight: 1.35 }}>7 beads, each A, B or C.<br />Even ambers, even blues.</div>
    <Lbl x={960} y={280} w={1200} center size={60} color={VIO} weight={900} start={5}>How many strings?</Lbl>
    {range(7).map((i) => <Bead key={i} x={480 + 160 * i} y={430} t="" r={50} />)}
    <Countdown scene={scene} seconds={5} x={960} y={770} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = (i: number) => 385 + 90 * i;
  const ns = [1, 3, 5, 7];
  const sumAt = L(4, 0.2);
  return (
    <>
      <Eq x={960} y={120} tex={T`7-\text{even}-\text{even}=\text{odd}`} start={L(0, 0.2)} size={58} />
      {ns.map((n, i) => <Tile key={n} x={360 + 320 * i - 130} y={210} w={270} h={80} color={VIO} start={L(0, 0.55 + i * 0.1)} size={44}>{n} clear</Tile>)}
      <Header y={300} start={L(0, 0.9)} />
      {ns.map((n, i) => <Cell key={n} c={0} y={Y(i)} tex={String(n)} start={L(0, 0.9)} size={50} />)}
      <Cell c={1} y={Y(0)} tex="7" start={L(1, 0.25)} size={50} /><Cell c={2} y={Y(0)} tex={T`2^5=32`} start={L(1, 0.4)} size={50} /><Cell c={3} y={Y(0)} tex="224" start={L(1, 0.8)} size={50} />
      <Cell c={1} y={Y(1)} tex="35" start={L(2, 0.35)} size={50} />
      <Eq x={960} y={740} tex={T`7\cdot6\cdot5\div(3\cdot2\cdot1)=35`} start={L(2, 0.3)} end={L(3, 0)} size={50} />
      <Cell c={2} y={Y(1)} tex={T`2^3=8`} start={L(2, 0.55)} size={50} /><Cell c={3} y={Y(1)} tex="280" start={L(2, 0.9)} size={50} />
      <Cell c={1} y={Y(2)} tex="21" start={L(3, 0.2)} size={50} />
      <Eq x={960} y={740} tex={T`\text{choose the 2 that aren't clear: }7\cdot6\div2=21`} start={L(3, 0.1)} end={L(4, 0)} size={48} />
      <Cell c={2} y={Y(2)} tex={T`2^1=2`} start={L(3, 0.4)} size={50} /><Cell c={3} y={Y(2)} tex="42" start={L(3, 0.55)} size={50} />
      <Cell c={1} y={Y(3)} tex="1" start={L(3, 0.75)} size={50} /><Cell c={3} y={Y(3)} tex="1" start={L(3, 0.85)} size={50} />
      <Eq x={760} y={760} tex={T`224+280+42+1=547`} start={sumAt} size={58} color={OK} />
      <Pillx x={1450} y={767} color={OK} size={50} start={L(4, 0.35)}>547 ✓</Pillx>
      <Chime start={L(4, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tile x={260} y={170} w={600} color={AMB} start={L(0, 0.15)} size={50}>ambers even</Tile>
      <Lbl x={960} y={180} w={100} center size={70} color={VIO} weight={900} start={L(0, 0.25)}>+</Lbl>
      <Tile x={1060} y={170} w={600} color={BLU} start={L(0, 0.3)} size={50}>blues even</Tile>
      <Lbl x={960} y={290} w={200} center size={90} color={VIO} weight={900} start={L(0, 0.45)}>↓</Lbl>
      <Tile x={260} y={420} w={1400} h={220} color={VIO} start={L(0, 0.55)} size={54}>
        <div style={{ textAlign: 'center', lineHeight: 1.4, whiteSpace: 'normal' }}>clears: forced even (8 beads)<br />forced odd (7 beads)</div>
      </Tile>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-clear': Clear,
  'sol1-fill': Fill,
  'sol1-places': Places,
  'sol1-cases': Cases,
  'sol2-swap': Swap,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the string A B C A A C B A as beads in two rows of four on one curved thread, a twin face under each end. */
export const Thumb: React.FC = () => {
  const row = (ts: string[], y: number) => ts.map((t, i) => <Bead key={`${y}${i}`} x={80 + i * 150} y={y} t={t} r={64} />);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fair for', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>Twins?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 600 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={620} height={600} viewBox="0 0 620 600">
          <path d="M10 120 L560 120 Q620 120 600 190 Q580 250 300 250 Q30 250 20 300 Q10 360 60 360 L560 360" stroke="#cfd4e1" strokeWidth={10} fill="none" strokeLinecap="round" />
        </svg>
        {row(['A', 'B', 'C', 'A'], 120)}
        {row(['A', 'C', 'B', 'A'], 360)}
        <Face x={80} y={520} r={52} />
        <Face x={530} y={520} r={52} color="#f8d0c0" />
      </div>
    </ThumbFrame>
  );
};
