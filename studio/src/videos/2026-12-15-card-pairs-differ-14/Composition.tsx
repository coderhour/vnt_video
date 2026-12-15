import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-15-card-pairs-differ-14';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = '#7b61ff'; // smalls
const GRN = '#0cc281'; // bigs
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const AMB = C.amber;
const T = String.raw;
const LATE = 1e9;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
/** A KaTeX row that fades in at frame t (and out at `out`). x is the centre when `center`. */
const Rw: React.FC<{ x: number; y: number; t: number; out?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, t, out, tex, size = 60, color = INK, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </H>
);
/** A row that steps through several equations (no tween). */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return <Rw x={x} y={y} t={steps[0][0]} out={out} tex={cur} size={size} color={color} center={center} />;
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, textAlign: center ? 'center' : undefined, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Pl: React.FC<{ x: number; y: number; t: number; out?: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, t, out, bg, size = 52, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: bg, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
/** A white pill holding maths (running totals). */
const TotalPill: React.FC<{ x: number; y: number; t: number; out?: number; tex: string; size?: number; border?: string }> = ({ x, y, t, out, tex, size = 64, border = AMB }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', background: C.card, border: `6px solid ${border}`, borderRadius: 999, padding: '4px 40px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} />
    </div>
  </H>
);
const Chime: React.FC<{ at: number; vol?: number }> = ({ at: s, vol = 0.3 }) => (
  <Sequence from={Math.max(0, s)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Cross: React.FC<{ x: number; y: number; r?: number; color?: string; w?: number }> = ({ x, y, r = 22, color = RED, w = 9 }) => (
  <path d={`M ${x - r} ${y - r} L ${x + r} ${y + r} M ${x + r} ${y - r} L ${x - r} ${y + r}`} stroke={color} strokeWidth={w} strokeLinecap="round" />
);
const Panel: React.FC<{ x: number; y: number; w: number; h: number; t: number; out?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, h, t, out, border, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', flexDirection: 'column', gap: 6, padding: '0 28px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);

// ---------- cards ----------
type CS = 'n' | 'sm' | 'bg' | 'red';
const Card: React.FC<{ n: number | string; x: number; y: number; s?: number; st?: CS; o?: number; glow?: number }> = ({ n, x, y, s = 1, st = 'n', o = 1, glow = 0 }) => {
  const col = st === 'sm' ? PUR : st === 'bg' ? GRN : st === 'red' ? RED : INK;
  const bg = st === 'sm' ? '#ece8ff' : st === 'bg' ? '#dcf7ec' : st === 'red' ? '#fde8e8' : '#fff';
  return (
    <div
      style={{
        position: 'absolute', left: x - 55, top: y - 75, width: 110, height: 150, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${col}`, background: bg, color: st === 'n' ? INK : col,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1, opacity: o,
        transform: `scale(${s * (1 + 0.14 * glow)})`, boxShadow: glow > 0 ? `0 0 ${34 * glow}px ${col}` : '0 4px 12px rgba(30,40,80,0.10)',
      }}
    >
      {n}
    </div>
  );
};
const Ghost: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <div style={{ position: 'absolute', left: x - 55, top: y - 75, width: 110, height: 150, boxSizing: 'border-box', borderRadius: 18, border: '3px dashed #cdd3e0', opacity: 0.6, transform: `scale(${s})` }} />
);
const bump = (f: number, t: number, w = 14) => Math.max(0, 1 - Math.abs(f - t) / w);

type Pair = [number, number]; // [small, big]
const ROWX = [330, 760, 1190, 1620];
const deckX = (v: number) => 300 + 190 * (v - 1);
const DECKY = 275;
const geo = (mode: 'row' | 'grid', i: number) =>
  mode === 'row' ? { cx: ROWX[i], top: 430, sc: 1 } : { cx: i % 2 ? 660 : 310, top: i < 2 ? 130 : 480, sc: 0.85 };

/** Four pair boxes. A card flies from the deck row into its box on frame fly[i] (small first, big 5 frames later). */
const Board: React.FC<{
  pairs: Pair[]; mode?: 'row' | 'grid'; deck?: boolean; fly?: number[]; chips?: number[]; chipTx?: string[]; color?: number; labels?: number; flash?: number[]; o?: number;
}> = ({ pairs, mode = 'row', deck, fly, chips, chipTx, color, labels, flash = [], o = 1 }) => {
  const f = useCurrentFrame();
  const glow = Math.max(0, ...flash.map((t) => bump(f, t)));
  return (
    <div style={{ opacity: o }}>
      {deck && range(8).map((j) => <Ghost key={j} x={deckX(j + 1)} y={DECKY} />)}
      {pairs.map((pr, i) => {
        const { cx, top, sc } = geo(mode, i);
        const t0 = fly ? fly[i] : -100;
        const boxO = fly ? ease(f, t0 - 2, 10) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - 170 * sc, top, width: 340 * sc, height: 270 * sc, boxSizing: 'border-box', borderRadius: 30 * sc, background: '#fff', border: '3px solid #d5dae6', boxShadow: '0 6px 18px rgba(30,40,80,0.07)', opacity: boxO }} />
            <div style={{ position: 'absolute', left: cx - 40, top: top + sc * 135 - 40, width: 80, textAlign: 'center', fontSize: 64 * sc, fontWeight: 900, color: C.muted, lineHeight: '80px', opacity: ease(f, t0 + 24, 8) }}>−</div>
            {[0, 1].map((side) => {
              const v = pr[side];
              const sx = cx + sc * (side ? 95 : -95);
              const sy = top + sc * 135;
              const p = fly ? ease(f, t0 + side * 5, 20) : 1;
              const st: CS = color !== undefined && f >= color + i * 6 ? (side ? 'bg' : 'sm') : 'n';
              const lab = labels !== undefined ? ease(f, labels + i * 6, 10) : 0;
              return (
                <div key={side}>
                  <Card n={v} x={lerp(deckX(v), sx, p)} y={lerp(DECKY, sy, p)} s={lerp(1, sc, p)} st={st} glow={glow} />
                  {lab > 0 && <div style={{ position: 'absolute', left: sx - 80 * sc, top: top + sc * 218, width: 160 * sc, textAlign: 'center', fontSize: 40 * sc, fontWeight: 900, color: side ? GRN : PUR, opacity: lab }}>{side ? 'big' : 'small'}</div>}
                </div>
              );
            })}
            {chips && f >= chips[i] && (
              <div style={{ position: 'absolute', left: cx - 60 * sc, top: top + sc * 288, width: 120 * sc, height: 64 * sc, borderRadius: 999, background: '#eef0f7', border: '3px solid #cfd5e3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 * sc, fontWeight: 900, transform: `scale(${pop(f, chips[i])})` }}>
                {chipTx ? chipTx[i] : pr[1] - pr[0]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question ----------
const CHOICES = [T`\dfrac{2}{35}`, T`\dfrac{3}{35}`, T`\dfrac{6}{35}`, T`\dfrac{8}{35}`, T`\dfrac{2}{5}`];
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: [number, number, number] }> = ({ x, y, w, size, marks = [LATE, LATE, LATE] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 38px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>
    Eight cards numbered <Tex tex={T`1, 2, \ldots, 8`} size={size} /> are randomly divided into 4 pairs of 2 cards each, with all <Mark on={marks[0]}>105</Mark> pairings equally likely. What is the probability that the sum of the{' '}
    <Mark on={marks[1]}>positive differences</Mark> of the 4 pairs is equal to <Mark on={marks[2]}>14</Mark>?
  </div>
);
const ChoiceRow: React.FC<{ y: number; size: number; starts: number[]; x?: number; green?: number; greenAt?: number }> = ({ y, size, starts, x, green = -1, greenAt = LATE }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x ?? 0, top: y, width: x === undefined ? 1920 : undefined, display: 'flex', gap: 22, justifyContent: x === undefined ? 'center' : 'flex-start' }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i], 10);
        const g = i === green && f >= greenAt;
        const pl = g ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${g ? 0.85 + 0.15 * pl : 1})`, background: g ? OK : C.card, color: g ? '#fff' : INK, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: g ? '0 10px 30px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size + 4} color={g ? '#fff' : INK} />
            {g && <span style={{ marginLeft: 12 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const pairs: Pair[] = [[1, 5], [2, 8], [3, 4], [6, 7]];
  const st = k(0, 0.74);
  const sp = pop(f, st);
  const out = 1 - ease(f, k(1, 0), 8);
  return (
    <>
      <Board pairs={pairs} deck fly={[0.06, 0.13, 0.2, 0.27].map((t) => k(0, t))} chips={[0.45, 0.5, 0.55, 0.6].map((t) => k(0, t))} />
      {sp > 0 && out > 0 && (
        <div style={{ position: 'absolute', left: 960 - 420, width: 840, top: 62, textAlign: 'center', opacity: out, transform: `scale(${sp}) rotate(-3deg)` }}>
          <span style={{ display: 'inline-block', color: RED, border: `8px solid ${RED}`, borderRadius: 24, padding: '4px 36px', fontSize: 68, fontWeight: 900, background: '#fff', whiteSpace: 'nowrap' }}>Total: never odd!</span>
        </div>
      )}
      <TotalPill x={760} y={64} t={k(1, 0.1)} tex={T`\text{Total}=14\ ?`} size={64} />
      <TotalPill x={1260} y={64} t={k(1, 0.6)} tex={T`P=\ ?`} size={64} border={PUR} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(8).map((j) => <Card key={j} n={j + 1} x={deckX(j + 1)} y={480} glow={bump(f, k(2, 0.45), 40) * 0} />)}
      <H t={k(0, 0.3)}>
        <QCard x={110} y={120} w={1700} size={42} marks={[k(2, 0.35), k(3, 0.5), k(4, 0.6)]} />
      </H>
      <Tag x={960} y={590} t={k(3, 0.45)} size={56} color={AMB} center>bigger − smaller</Tag>
      <ChoiceRow y={680} size={50} starts={[k(5, 0.08), k(5, 0.38), k(5, 0.68), k(6, 0.08), k(6, 0.5)]} />
    </>
  );
};

// ---------- asked ----------
const EX: Pair[] = [[1, 4], [2, 6], [3, 7], [5, 8]];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const fac = [[7, 0.42], [5, 0.62], [3, 0.78], [1, 0.9]] as const;
  const row = fac.map(([v], i) => (f >= k(0, fac[i][1]) ? v : null));
  const shown = fac.filter((_, i) => row[i] !== null).map(([v]) => v);
  const tex = shown.length ? shown.join(T`\times `) + (shown.length === 4 ? '=105' : '') : '';
  const flyT = [0.17, 0.38, 0.58, 0.78].map((t) => k(1, t));
  return (
    <>
      <Board pairs={EX} deck fly={flyT} chips={[0.2, 0.3, 0.42, 0.58].map((t) => k(2, t))} />
      <Tag x={960} y={420} t={k(0, 0.04)} out={k(1, 0)} size={80} color={INK} center>Why 105?</Tag>
      {tex && <Rw x={960} y={530} t={k(0, 0.42)} out={k(1, 0)} tex={tex} size={100} center />}
      <TotalPill x={960} y={64} t={k(2, 0.76)} tex={T`3+4+4+3=14\ \checkmark`} size={64} border={OK} />
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={130} w={1250} size={40} />
    <ChoiceRow x={110} y={560} size={48} starts={[0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1640} y={580} tick={TICK} />
  </>
);

// ---------- bigs ----------
const Bigs: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const X = 1000;
  const outD = k(3, 0);
  const outAll = k(6, 0);
  return (
    <>
      <Board pairs={EX} mode="grid" chips={[0, 0, 0, 0]} color={k(0, 0.42)} labels={k(0, 0.5)} flash={[k(3, 0.35)]} />
      <Rw x={X} y={130} t={k(1, 0.45)} out={outAll} tex={T`\text{Total}=\color{#0cc281}\text{bigs}\color{#333}-\color{#7b61ff}\text{smalls}`} size={64} />
      <Rw x={X} y={260} t={k(2, 0.3)} out={outD} tex={T`\color{#0cc281}\text{bigs: }4+6+7+8=25`} size={58} />
      <Rw x={X} y={360} t={k(2, 0.5)} out={outD} tex={T`\color{#7b61ff}\text{smalls: }1+2+3+5=11`} size={58} />
      <Rw x={X} y={470} t={k(2, 0.75)} out={outD} tex={T`25-11=14\ \color{#21c45d}\checkmark`} size={64} />
      <TS x={X - 110} y={262} out={outAll} size={50} steps={[
        [k(3, 0.3), T`\color{#0cc281}\text{bigs}\color{#333}+\color{#7b61ff}\text{smalls}\color{#333}=1+2+\cdots+8`],
        [k(3, 0.78), T`\color{#0cc281}\text{bigs}\color{#333}+\color{#7b61ff}\text{smalls}\color{#333}=36`],
      ]} />
      <Rw x={X} y={380} t={k(4, 0.1)} out={outAll} tex={T`\color{#0cc281}\text{bigs}\color{#333}=36-\color{#7b61ff}\text{smalls}`} size={58} />
      <TS x={X} y={490} out={outAll} size={58} steps={[
        [k(4, 0.45), T`\text{Total}=(36-\text{smalls})-\text{smalls}`],
        [k(4, 0.72), T`\text{Total}=36-2\times\color{#7b61ff}\text{smalls}`],
      ]} />
      <Panel x={X} y={620} w={820} h={130} t={k(5, 0.45)} out={outAll} border={RED}>
        <span>36 − even = even → <span style={{ color: RED }}>never odd</span></span>
      </Panel>
      <Rw x={X} y={170} t={k(6, 0.05)} tex={T`36-2\times\text{smalls}=14`} size={68} />
      <Rw x={X} y={310} t={k(6, 0.4)} tex={T`2\times\text{smalls}=22`} size={68} />
      <Rw x={X} y={450} t={k(6, 0.75)} tex={T`\boxed{\color{#7b61ff}\text{smalls}=11}`} size={80} />
    </>
  );
};

// ---------- smalls ----------
const Smalls: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const L = 40;
  // clash windows: card j shows j+1 in red with its neighbour
  const clashes = [0, 1, 2].map((j) => [k(1, 0.25 + j * 0.12), k(1, 0.34 + j * 0.12)] as const);
  const swap = k(1, 0.7);
  const l3 = k(2, 0.05);
  const cards = range(8).map((j) => {
    const v = j + 1;
    let st: CS = 'n';
    let lift = 0;
    let n: number = v;
    const l1 = k(0, 0.4 + (j < 4 ? j * 0.05 : 0));
    if (v <= 4 && f >= l1) { st = 'sm'; lift = L * ease(f, l1, 10); }
    if (f >= swap) {
      if (v === 4) { st = 'n'; lift = 0; }
      if (v === 5) { st = 'sm'; lift = L * ease(f, swap, 10); }
    }
    let glow = 0;
    clashes.forEach(([a, b], c) => {
      if (f >= a && f < b) {
        if (v === c + 1) { st = 'red'; n = c + 2; glow = 0.6; }
        if (v === c + 2) { st = 'red'; }
      }
    });
    if (f >= l3 && v >= 4 && v !== 5) st = 'bg';
    if (f >= l3 && v === 4) lift = 0;
    return <Card key={v} n={n} x={deckX(v)} y={DECKY - lift} st={st} glow={glow} />;
  });
  const clashNow = clashes.findIndex(([a, b]) => f >= a && f < b);
  return (
    <>
      {range(8).map((j) => <Ghost key={j} x={deckX(j + 1)} y={DECKY} />)}
      {cards}
      {clashNow >= 0 && <div style={{ position: 'absolute', left: deckX(clashNow + 1) + 95 - 120, width: 240, top: 372, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED }}>clash!</div>}
      <Rw x={960} y={470} t={k(0, 0.55)} out={l3} tex={T`1+2+3+4=10`} size={76} center />
      <Tag x={1400} y={488} t={k(0, 0.78)} out={l3} size={46} color={AMB}>least possible</Tag>
      <Rw x={960} y={590} t={k(1, 0.1)} out={l3} tex={T`\text{need }11=10+1`} size={72} center />
      <Rw x={960} y={700} t={k(1, 0.82)} out={l3} tex={T`1+2+3+5=11\ \color{#21c45d}\checkmark`} size={84} center />
      <Panel x={400} y={430} w={1120} h={340} t={k(2, 0.1)} border={AMB}>
        <div style={{ fontSize: 40, color: AMB, fontWeight: 900 }}>the only set that works</div>
        <Tex tex={T`\color{#7b61ff}\text{smalls: }1,\ 2,\ 3,\ 5`} size={78} />
        <Tex tex={T`\color{#0cc281}\text{bigs: }4,\ 6,\ 7,\ 8`} size={78} />
      </Panel>
    </>
  );
};

// ---------- count (also used by sol2-count) ----------
const SROW: Record<number, number> = { 1: 0, 2: 1, 3: 2, 5: 3 };
const BROW: Record<number, number> = { 4: 0, 6: 1, 7: 2, 8: 3 };
const RY = [270, 410, 550, 690];
const SX = 520;
const BX = 1000;
const yS = (n: number) => RY[SROW[n]];
const yB = (n: number) => RY[BROW[n]];
const Cols: React.FC<{ glow?: Record<number, number>; st?: Record<number, CS>; o?: number }> = ({ glow = {}, st = {}, o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: 'absolute', left: SX - 120, width: 240, top: 122, textAlign: 'center', fontSize: 48, fontWeight: 900, color: PUR }}>smalls</div>
    <div style={{ position: 'absolute', left: BX - 120, width: 240, top: 122, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>bigs</div>
    {[1, 2, 3, 5].map((n) => <Card key={n} n={n} x={SX} y={yS(n)} s={0.8} st={st[n] ?? 'sm'} glow={glow[n] ?? 0} />)}
    {[4, 6, 7, 8].map((n) => <Card key={n} n={n} x={BX} y={yB(n)} s={0.8} st={st[n] ?? 'bg'} glow={glow[n] ?? 0} />)}
  </div>
);
const Ln: React.FC<{ a: number; b: number; t: number; out?: number; color?: string; w?: number; dash?: boolean }> = ({ a, b, t, out, color = GRN, w = 9, dash }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10) * (out === undefined ? 1 : fadeTo(f, out, 0, 8));
  if (o <= 0) return null;
  return (
    <Svg>
      <line x1={SX + 50} y1={yS(a)} x2={BX - 50} y2={yB(b)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '20 14' : undefined} opacity={o} />
    </Svg>
  );
};
const XMark: React.FC<{ a: number; b: number; t: number; out?: number }> = ({ a, b, t, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 8) * (out === undefined ? 1 : fadeTo(f, out, 0, 8));
  if (o <= 0) return null;
  const x = (SX + 50 + BX - 50) / 2;
  const y = (yS(a) + yB(b)) / 2;
  return (
    <Svg>
      <g opacity={o}>
        <circle cx={x} cy={y} r={34} fill="#fff" stroke={RED} strokeWidth={7} />
        <Cross x={x} y={y} r={16} w={8} />
      </g>
    </Svg>
  );
};

const PX = 1250;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const glow: Record<number, number> = {};
  if (f >= k(1, 0.1) && f < k(2, 0)) glow[5] = 0.6;
  if (f >= k(2, 0.1) && f < k(3, 0)) [1, 2, 3].forEach((n) => (glow[n] = 0.5));
  const l3 = k(2, 0);
  return (
    <>
      <Cols glow={glow} o={ease(f, 0, 14)} />
      <Rw x={PX} y={130} t={k(0, 0.3)} tex={T`\text{each small}<\text{its big}`} size={52} />
      {/* L2 */}
      <Ln a={5} b={4} t={k(1, 0.25)} out={l3} color={RED} dash />
      <XMark a={5} b={4} t={k(1, 0.3)} out={l3} />
      {[6, 7, 8].map((b, i) => <Ln key={b} a={5} b={b} t={k(1, 0.5 + i * 0.08)} out={l3} />)}
      <Rw x={PX} y={230} t={k(1, 0.3)} tex={T`4<5\ \color{#ef4343}\times`} size={64} color={RED} />
      <Pl x={PX + 190} y={350} t={k(1, 0.7)} bg={GRN}>3 choices</Pl>
      {/* L3 */}
      <Tag x={PX} y={440} t={k(2, 0.3)} size={50} color={PUR}>1, 2, 3 &lt; every big</Tag>
      {/* L4: one example matching */}
      <Ln a={5} b={7} t={k(3, 0.05)} />
      <Ln a={1} b={8} t={k(3, 0.2)} />
      <Ln a={2} b={4} t={k(3, 0.38)} />
      <Ln a={3} b={6} t={k(3, 0.55)} />
      <TS x={PX} y={540} size={80} steps={[
        [k(3, 0.14), T`\color{#7b61ff}3`],
        [k(3, 0.3), T`\color{#7b61ff}3\color{#333}\times2`],
        [k(3, 0.48), T`\color{#7b61ff}3\color{#333}\times2\times1`],
        [k(3, 0.72), T`\color{#7b61ff}3\color{#333}\times2\times1=6`],
      ]} />
      <Rw x={PX} y={670} t={k(4, 0.3)} tex={T`\color{#7b61ff}3\color{#333}\times\color{#0cc281}6\color{#333}=18`} size={96} />
      <Tag x={PX} y={790} t={k(4, 0.6)} size={44} color={C.muted}>good pairings</Tag>
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  const chime = k(1, 0.88);
  return (
    <>
      <TS x={960} y={200} center size={92} steps={[
        [k(0, 0.08), T`P=\dfrac{18}{105}`],
        [k(0, 0.52), T`P=\dfrac{18}{105}=\dfrac{18\div3}{105\div3}=\dfrac{6}{35}`],
      ]} />
      <ChoiceRow y={540} size={62} starts={[0, 0, 0, 0, 0].map((_, i) => k(0, 0.75) + i * 4)} green={2} greenAt={chime} />
      <Chime at={chime} />
    </>
  );
};

// ---------- sol2 ----------
const PAIRS_TOP: Pair[] = [[1, 5], [2, 6], [3, 7], [4, 8]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const boardO = ease(f, k(2, 0) - 2, 4) * (1 - ease(f, k(3, 0), 10));
  // L5 swap graphic
  const sx = (j: number) => 650 + 190 * j;
  const sw = ease(f, k(4, 0.25), 30);
  const swapped = sw > 0.5;
  const fin = range(8).map((j) => {
    const v = j + 1;
    const top = v <= 4;
    let x = sx(top ? j : j - 4);
    let y = top ? 270 : 480;
    let st: CS = top ? 'sm' : 'bg';
    if (v === 4) { x = lerp(sx(3), sx(0), sw); y = lerp(270, 480, sw); st = swapped ? 'bg' : 'sm'; }
    if (v === 5) { x = lerp(sx(0), sx(3), sw); y = lerp(480, 270, sw); st = swapped ? 'sm' : 'bg'; }
    return <Card key={v} n={v} x={x} y={y} st={st} glow={v === 4 || v === 5 ? bump(f, k(4, 0.2), 10) * 0.6 : 0} />;
  });
  return (
    <>
      <Tag x={960} y={440} t={k(0, 0.12)} out={k(1, 0)} size={100} color={PUR} center>Start from the top</Tag>
      <Rw x={960} y={150} t={k(1, 0.02)} out={k(2, 0)} tex={T`\text{Total}=36-2\times\text{smalls}`} size={56} color={C.muted} center />
      <Rw x={960} y={300} t={k(1, 0.18)} out={k(2, 0)} tex={T`\color{#7b61ff}\text{smalls}\color{#333}\ge1+2+3+4=10`} size={84} center />
      <Rw x={960} y={460} t={k(1, 0.55)} out={k(2, 0)} tex={T`\text{Total}\le36-20=16`} size={92} center />
      <Board pairs={PAIRS_TOP} deck color={k(2, 0.05)} fly={[0.3, 0.45, 0.6, 0.75].map((t) => k(2, t))} chips={[0.45, 0.6, 0.75, 0.88].map((t) => k(2, t))} o={boardO} />
      <Pl x={960} y={80} t={k(2, 0.9)} out={k(3, 0)} bg={AMB} size={56}>top score: 16</Pl>
      {/* L4 ladder */}
      <Panel x={410} y={170} w={1100} h={140} t={k(3, 0.1)} out={k(4, 0)} border={AMB}>
        <Tex tex={T`\color{#7b61ff}\text{smalls}=10\ \color{#333}\to\ \text{total}=16`} size={64} />
      </Panel>
      <H t={k(3, 0.4)} out={k(4, 0)}>
        <Svg>
          <path d="M 960 322 L 960 488" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d="M 936 462 L 960 492 L 984 462" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
        <div style={{ position: 'absolute', left: 1010, top: 378, fontSize: 60, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>+1 → −2</div>
      </H>
      <Panel x={410} y={500} w={1100} h={140} t={k(3, 0.55)} out={k(4, 0)} border={OK}>
        <Tex tex={T`\color{#7b61ff}\text{smalls}=11\ \color{#333}\to\ \text{total}=14`} size={64} />
      </Panel>
      {/* L5 */}
      <H t={k(4, 0)}>
        {fin}
        <div style={{ position: 'absolute', left: 250, width: 240, top: 245, fontSize: 50, fontWeight: 900, color: PUR, textAlign: 'center' }}>smalls</div>
        <div style={{ position: 'absolute', left: 250, width: 240, top: 455, fontSize: 50, fontWeight: 900, color: GRN, textAlign: 'center' }}>bigs</div>
      </H>
      <Rw x={960} y={640} t={k(4, 0.72)} tex={T`\color{#7b61ff}\text{smalls: }1,\ 2,\ 3,\ 5`} size={84} center />
    </>
  );
};

// ---------- sol2-count ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const l5 = k(4, 0);
  const four: CS = f >= k(1, 0.35) ? 'sm' : 'bg';
  const X = 1180;
  return (
    <>
      <Cols o={1 - ease(f, l5, 10)} st={{ 4: four }} glow={{ 4: f >= k(1, 0.35) && f < k(2, 0) ? 0.6 : 0, 5: f >= k(1, 0.1) && f < k(2, 0) ? 0.5 : 0 }} />
      <TS x={X} y={190} size={62} out={l5} steps={[
        [k(0, 0.5), T`4`],
        [k(0, 0.6), T`4\times3`],
        [k(0, 0.7), T`4\times3\times2`],
        [k(0, 0.8), T`4\times3\times2\times1`],
        [k(0, 0.92), T`4\times3\times2\times1=24`],
      ]} />
      <Ln a={5} b={4} t={k(1, 0.2)} out={l5} color={RED} w={11} />
      <XMark a={5} b={4} t={k(1, 0.3)} out={l5} />
      <Tag x={X} y={300} t={k(1, 0.4)} out={l5} size={48} color={PUR}>now 4 is the small!</Tag>
      <Rw x={X} y={370} t={k(1, 0.7)} out={l5} tex={T`\text{total }16\ \color{#ef4343}\times`} size={64} color={RED} />
      {[[1, 6], [2, 7], [3, 8]].map(([a, b], i) => <Ln key={a} a={a} b={b} t={k(2, 0.45 + i * 0.1)} out={l5} color={AMB} w={6} />)}
      <Rw x={X} y={470} t={k(2, 0.5)} out={l5} tex={T`3\times2\times1=6`} size={62} />
      <Pl x={1775} y={480} t={k(2, 0.75)} out={l5} bg={RED} size={40}>6 bad</Pl>
      <Rw x={X} y={570} t={k(3, 0.3)} out={l5} tex={T`24-6=18\ \color{#21c45d}\checkmark`} size={68} />
      <Rw x={X} y={660} t={k(3, 0.7)} out={l5} tex={T`\to\ \color{#21c45d}\dfrac{6}{35}`} size={64} />
      <Panel x={180} y={250} w={720} h={330} t={k(4, 0.1)} border={PUR}>
        <div style={{ color: PUR, fontSize: 56 }}>Count directly</div>
        <div style={{ fontWeight: 700 }}>simple rule</div>
      </Panel>
      <Panel x={1020} y={250} w={720} h={330} t={k(4, 0.4)} border={AMB}>
        <div style={{ color: AMB, fontSize: 56 }}>Subtract</div>
        <div style={{ fontWeight: 700 }}>bad cases easy to spot</div>
      </Panel>
    </>
  );
};

// ---------- traps ----------
const TRAPS: { l: string; tex: string; a: string; b?: string }[] = [
  { l: 'A', tex: T`\dfrac{2}{35}=\dfrac{6}{105}`, a: "only 3! = 6 (forgot 5's ×3)" },
  { l: 'B', tex: T`\dfrac{3}{35}=\dfrac{9}{105}`, a: '3 × 3 instead of 3! = 6' },
  { l: 'D', tex: T`\dfrac{8}{35}=\dfrac{24}{105}`, a: 'all 4! = 24, 5–4 included', b: '5–4 → total 16 (6 pairings)' },
  { l: 'E', tex: T`\dfrac{2}{5}=\dfrac{42}{105}`, a: '18 + 24 = 42', b: 'adds all 24 total-16 pairings' },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {TRAPS.map((tr, i) => {
        const t1 = k(2 * i, 0.05);
        const t2 = k(2 * i + 1, 0.12);
        const p = ease(f, t1, 12);
        const q = ease(f, t2, 12);
        const t3 = i === 2 ? k(5, 0.5) : i === 3 ? k(7, 0.4) : LATE;
        const r = ease(f, t3, 12);
        return (
          <div key={tr.l} style={{ position: 'absolute', left: 150, top: 110 + i * 160, width: 1640, height: 148, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.09)' }}>
            <div style={{ color: RED, fontSize: 56, fontWeight: 900, width: 60 }}>{tr.l}</div>
            <div style={{ width: 500, whiteSpace: 'nowrap' }}><Tex tex={tr.tex} size={50} /></div>
            <div style={{ flex: 1, fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>
              <div style={{ opacity: q, transform: `translateY(${(1 - q) * 12}px)` }}>{tr.a}</div>
              {tr.b && <div style={{ opacity: r, color: RED, marginTop: 4 }}>{tr.b}</div>}
            </div>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q }}>✗</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const vx = (j: number) => 450 + 200 * j;
const Variant: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(6).map((j) => <Card key={j} n={j + 1} x={vx(j)} y={DECKY} />)}
      <Tag x={960} y={420} t={k(0, 0.32)} size={64} color={PUR} center>3 random pairs</Tag>
      <Rw x={960} y={510} t={k(0, 0.72)} tex={T`5\times3\times1=15\ \text{pairings}`} size={88} center />
      <Rw x={960} y={680} t={k(1, 0.3)} tex={T`P(\text{differences add to }7)=\ ?`} size={80} center />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    {range(6).map((j) => <Card key={j} n={j + 1} x={400 + 190 * j} y={215} />)}
    <Rw x={700} y={440} t={0} tex={T`P(\text{differences add to }7)=\ ?`} size={72} center />
    <Countdown scene={scene} seconds={5} x={1640} y={580} tick={TICK} />
  </>
);

// ---------- variant-ans ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const L = 40;
  const l1 = k(1, 0.45);
  const sw = k(1, 0.74);
  const l3 = k(2, 0.1);
  const cards = range(6).map((j) => {
    const v = j + 1;
    let st: CS = 'n';
    let lift = 0;
    if (f >= l1 && v <= 3) { st = 'sm'; lift = L * ease(f, l1 + j * 4, 10); }
    if (f >= sw) {
      if (v === 3) { st = 'n'; lift = 0; }
      if (v === 4) { st = 'sm'; lift = L * ease(f, sw, 10); }
    }
    if (f >= l3) {
      const sm = [1, 2, 4].includes(v);
      st = sm ? 'sm' : 'bg';
      lift = sm ? L : 0;
    }
    return <Card key={v} n={v} x={vx(j)} y={240 - lift} st={st} />;
  });
  const chime = k(4, 0.9);
  const outA = k(2, 0);
  const outB = k(3, 0);
  const outC = k(4, 0);
  return (
    <>
      {cards}
      <Rw x={960} y={370} t={k(0, 0.15)} out={outA} tex={T`1+2+\cdots+6=21`} size={68} center />
      <Rw x={960} y={475} t={k(0, 0.6)} out={outA} tex={T`\text{Total}=21-2\times\text{smalls}`} size={68} center />
      <Rw x={960} y={580} t={k(1, 0.12)} out={outA} tex={T`21-2\times\text{smalls}=7\ \Rightarrow\ \text{smalls}=7`} size={62} center />
      <TS x={960} y={690} out={outA} center size={72} steps={[
        [k(1, 0.45), T`1+2+3=6`],
        [k(1, 0.74), T`1+2+4=7\ \color{#21c45d}\checkmark`],
      ]} />
      <Rw x={960} y={400} t={k(2, 0.2)} out={outB} tex={T`\color{#7b61ff}\text{smalls: }1,\ 2,\ 4`} size={88} center />
      <Rw x={960} y={540} t={k(2, 0.55)} out={outB} tex={T`\color{#0cc281}\text{bigs: }3,\ 5,\ 6`} size={88} center />
      <Rw x={960} y={370} t={k(3, 0.12)} out={outC} tex={T`4\to5\text{ or }6:\ 2\text{ choices}`} size={76} center />
      <Pl x={960} y={500} t={k(3, 0.3)} out={outC} bg={RED} size={50}>4 with 3? 3 is smaller ✗</Pl>
      <Rw x={960} y={620} t={k(3, 0.6)} out={outC} tex={T`1,\ 2:\ 2\text{ ways}`} size={76} center />
      <Rw x={960} y={370} t={k(4, 0.2)} tex={T`2\times2=4`} size={96} center />
      <Rw x={960} y={540} t={k(4, 0.55)} tex={T`P=\color{#21c45d}\dfrac{4}{15}`} size={120} center />
      <Chime at={chime} />
    </>
  );
};

// ---------- recap ----------
const RULES: { tex?: string; node?: React.ReactNode; col: string }[] = [
  { tex: T`\sum\text{differences}=\color{#0cc281}\text{bigs}\color{#333}-\color{#7b61ff}\text{smalls}`, col: GRN },
  { col: PUR, node: <span>bigs + smalls = fixed → <span style={{ color: PUR }}>the total tells the smalls</span> </span> },
  { col: AMB, node: <span>find the smalls → match each to a <span style={{ color: GRN }}>bigger</span> card</span> },
];
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {RULES.map((r, i) => {
        const p = ease(f, k(i, 0.1), 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 190, top: 150 + i * 220, width: 1540, height: 170, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 30, borderLeft: `14px solid ${r.col}`, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', padding: '0 44px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' }}>
            {r.tex ? <Tex tex={r.tex} size={66} /> : r.node}
          </div>
        );
      })}
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  bigs: Bigs,
  smalls: Smalls,
  count: Count,
  reveal: Reveal,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four pair boxes (1,5)(2,8)(3,4)(6,7), smalls purple / bigs green, "?" difference chips. No answer.
export const Thumb: React.FC = () => {
  const P: Pair[] = [[1, 5], [2, 8], [3, 4], [6, 7]];
  const cw = 100;
  const ch = 136;
  const Cd: React.FC<{ n: number; x: number; y: number; col: string; bg: string }> = ({ n, x, y, col, bg }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${col}`, background: bg, color: col, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Never', <span key="o" style={{ color: RED }}>Odd?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        {P.map(([s, b], i) => {
          const x0 = (i % 2) * 330;
          const y0 = Math.floor(i / 2) * 250;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x0, top: y0, width: 310, height: 176, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: '4px solid #d5dae6', boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }} />
              <Cd n={s} x={x0 + 22} y={y0 + 20} col={PUR} bg="#ece8ff" />
              <Cd n={b} x={x0 + 188} y={y0 + 20} col={GRN} bg="#dcf7ec" />
              <div style={{ position: 'absolute', left: x0 + 130, top: y0 + 58, width: 50, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted }}>−</div>
              <div style={{ position: 'absolute', left: x0 + 120, top: y0 + 184, width: 70, height: 46, borderRadius: 999, background: '#eef0f7', border: '3px solid #cfd5e3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900 }}>?</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 120, top: 540, width: 400, height: 86, borderRadius: 999, background: AMB, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Total = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
