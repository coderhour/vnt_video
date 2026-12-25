import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ava-bo-cy-races';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const AVA = '#0cc281';
const BO = '#7b61ff';
const CY = '#f59e0b';
const X0 = 360; // start of a full-size track
const LEN = 1200; // 200 m at 6 px per metre

/** Frame near the end of line i (chimes go here, after the spoken number). */
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in when said. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean }  & { children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- race tracks ----------
type Dot = {
  n: string; c: string; x: number | ((f: number) => number); from?: number; tag?: 'up' | 'down' | 'none'; ghost?: boolean; trail?: boolean; glow?: number; size?: number; tagText?: string; tagAfter?: [string, number];
};
type Gap = { x1: number; x2: number; text: string; from: number; color?: string; end?: number; dy?: number; right?: boolean };

const RaceRow: React.FC<{ y: number; x0?: number; len?: number; start?: number; end?: number; dots: Dot[]; gaps?: Gap[]; flag?: boolean; name?: string; nameX?: number }> = ({
  y, x0 = X0, len = LEN, start = 0, end = INF, dots, gaps = [], flag = true, name, nameX = 60,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {name && <div style={{ position: 'absolute', left: nameX, top: y - 30, fontSize: 44, fontWeight: 900, color: C.muted }}>{name}</div>}
      <div style={{ position: 'absolute', left: x0, top: y - 7, width: len, height: 14, borderRadius: 7, background: '#dfe3ee' }} />
      {flag && (
        <>
          <div style={{ position: 'absolute', left: x0 + len - 8, top: y - 24, width: 16, height: 48, background: 'repeating-conic-gradient(#222 0% 25%, #fff 0% 50%) 0 0 / 16px 16px', border: '2px solid #444' }} />
        </>
      )}
      {dots.map((d, i) => {
        const ds = d.from ?? start;
        if (f < ds) return null;
        const x = typeof d.x === 'number' ? d.x : d.x(f);
        const sz = d.size ?? 46;
        const gl = d.glow !== undefined && f >= d.glow ? Math.sin(Math.PI * Math.min(1, (f - d.glow) / 40)) : 0;
        const tag = d.tag ?? 'up';
        return (
          <div key={i}>
            {d.trail && <div style={{ position: 'absolute', left: x0, top: y - 6, width: x - x0, height: 12, borderRadius: 6, background: d.c, opacity: 0.55 }} />}
            <div style={{ position: 'absolute', left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, boxSizing: 'border-box', borderRadius: '50%', background: d.ghost ? '#fff' : d.c, border: d.ghost ? `5px dashed ${d.c}` : '4px solid #fff', boxShadow: `0 0 ${14 * gl}px ${10 * gl}px ${d.c}`, transform: `scale(${(d.ghost ? 1 : pop(f, ds)) * (1 + 0.25 * gl)})` }} />
            {tag !== 'none' && (
              <div style={{ position: 'absolute', left: x - 160, width: 320, textAlign: 'center', top: tag === 'up' ? y - 78 : y + 30, fontSize: 48, fontWeight: 900, color: d.c, opacity: ease(f, ds, 8), transform: `scale(${1 + 0.2 * gl})` }}>{d.tagAfter && f >= d.tagAfter[1] ? d.tagAfter[0] : d.tagText ?? d.n}</div>
            )}
          </div>
        );
      })}
      {gaps.map((g, i) => {
        if (f < g.from || f >= (g.end ?? INF)) return null;
        const gy = g.right ? y - 4 : y + (g.dy ?? 70);
        const col = g.color ?? C.ink;
        const w = (g.x2 - g.x1) * ease(f, g.from, 12);
        return (
          <div key={i} style={{ opacity: 1 - ease(f, (g.end ?? INF) - 7, 7) }}>
            <div style={{ position: 'absolute', left: g.x1, top: gy, width: w, height: 8, borderRadius: 4, background: col }} />
            <div style={{ position: 'absolute', left: g.x1 - 4, top: gy - 14, width: 8, height: 36, background: col, borderRadius: 4 }} />
            <div style={{ position: 'absolute', left: g.x1 + w - 4, top: gy - 14, width: 8, height: 36, background: col, borderRadius: 4 }} />
            {g.right
              ? <div style={{ position: 'absolute', left: g.x2 + 50, top: gy - 28, fontSize: 52, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, g.from + 4, 8) }}>{g.text}</div>
              : <div style={{ position: 'absolute', left: (g.x1 + g.x2) / 2 - 150, width: 300, textAlign: 'center', top: gy + 14, fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, g.from + 4, 8) }}>{g.text}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the choices ----------
const QCard: React.FC<{ w: number; y?: number; sz?: number }> = ({ w, y = 140, sz = 42 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In a 200 m race, <b style={{ color: BO }}>Bo</b> is 40 m behind when <b style={{ color: AVA }}>Ava</b> finishes. In another 200 m race, <b style={{ color: CY }}>Cy</b> is 25 m behind when <b style={{ color: BO }}>Bo</b> finishes. Each runner always runs at the same speed. In a 200 m race between <b style={{ color: AVA }}>Ava</b> and <b style={{ color: CY }}>Cy</b>, how many meters behind is Cy when Ava finishes?
    </div>
  );
};
const CHOICES = ['50', '55', '60', '65', '140'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; greenAt?: number; reds?: Record<number, number>; col?: boolean }> = ({ x, y, size = 52, start = 0, greenAt = INF, reds = {}, col = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', alignItems: 'flex-start', gap: col ? 6 : 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const red = reds[i] !== undefined && f >= reds[i];
        const green = i === 2 && f >= greenAt;
        const p = green ? Math.min(1.12, pop(f, greenAt)) : red ? 1 + 0.15 * Math.sin(Math.PI * Math.min(1, (f - reds[i]) / 20)) : 1;
        const col = green ? OK : red ? RED : C.ink;
        return (
          <div key={i} style={{ background: green ? OK : red ? '#fde8e8' : C.card, color: green ? '#fff' : col, border: `4px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${p})` }}>
            {'ABCDE'[i]}  {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const names: [string, string, number][] = [['Ava', AVA, 560], ['Bo', BO, 960], ['Cy', CY, 1360]];
  const a = at(scene, 0, 0.62);
  return (
    <>
      {names.map(([n, c, x], i) => (
        <div key={n} style={{ position: 'absolute', left: x - 90, top: 440, width: 180, textAlign: 'center', opacity: ease(f, 3 + i * 3, 8), transform: `scale(${pop(f, 3 + i * 3)})` }}>
          <div style={{ width: 130, height: 130, borderRadius: '50%', background: c, margin: '0 auto', border: '6px solid #fff', boxShadow: '0 8px 24px rgba(30,40,80,0.18)' }} />
          <div style={{ fontSize: 60, fontWeight: 900, color: c, marginTop: 14 }}>{n}</div>
        </div>
      ))}
      <Label x={760} y={455} start={at(scene, 0, 0.12)} size={110} color={C.muted}>&gt;</Label>
      <Label x={1160} y={455} start={at(scene, 0, 0.32)} size={110} color={C.muted}>&gt;</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 560 420 Q 960 130 1360 420" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={1100} strokeDashoffset={1100 * (1 - ease(f, a, 24))} />
      </svg>
      <Label x={960} y={190} start={a + 14} size={150} color={RED} weight={900}>?</Label>
    </>
  );
};

// ---------- the three off-scale races (question, asked) ----------
const YS = [465, 565, 665];
const OffScale: React.FC<{ scene: Scene; l: number[]; glowAt?: [number, number]; gapQ?: number; flagGlow?: number }> = ({ l, glowAt, gapQ, flagGlow }) => (
  <>
    <Label x={60} y={372} start={l[0]} size={38} color={C.muted} weight={700} center={false}>not to scale</Label>
    <RaceRow y={YS[0]} start={l[0]} name="Race 1" dots={[
      { n: 'Ava', c: AVA, x: X0 + LEN },
      { n: 'Bo', c: BO, x: X0 + LEN - 300, glow: glowAt?.[0] },
    ]} gaps={[{ x1: X0 + LEN - 300, x2: X0 + LEN, text: '40 m', from: l[0] + 16, color: C.ink, right: true }]} />
    <RaceRow y={YS[1]} start={l[1]} name="Race 2" dots={[
      { n: 'Bo', c: BO, x: X0 + LEN, glow: glowAt?.[1] },
      { n: 'Cy', c: CY, x: X0 + LEN - 240 },
    ]} gaps={[{ x1: X0 + LEN - 240, x2: X0 + LEN, text: '25 m', from: l[1] + 16, color: C.ink, right: true }]} />
    <RaceRow y={YS[2]} start={l[2]} name="Race 3" dots={[
      { n: 'Ava', c: AVA, x: X0 + LEN, tag: 'up' },
      { n: 'Cy', c: CY, x: X0 + LEN - 600, tag: 'up' },
    ]} gaps={gapQ === undefined ? [] : [{ x1: X0 + LEN - 600, x2: X0 + LEN, text: 'gap = ?', from: gapQ, color: RED, right: true }]} />
    {flagGlow !== undefined && <FlagGlow y={YS[2]} start={flagGlow} />}
  </>
);
const FlagGlow: React.FC<{ y: number; start: number }> = ({ y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = 0.6 + 0.4 * Math.sin((f - start) / 6);
  return <div style={{ position: 'absolute', left: X0 + LEN - 22, top: y - 36, width: 44, height: 72, borderRadius: 20, border: `6px solid ${AVA}`, opacity: ease(f, start, 8) * g }} />;
};

const Question: SceneComponent = ({ scene }) => {
  const l = [at(scene, 1, 0.55), at(scene, 2, 0.35), at(scene, 3, 0.6)];
  return (
    <>
      <QCard w={1800} />
      <OffScale scene={scene} l={l} gapQ={at(scene, 4, 0.2)} />
      <Chip x={420} y={380} start={at(scene, 3, 0.1)} color={VIO} size={44} soft>same speed every time</Chip>
      <ChoiceRow x={60} y={725} start={at(scene, 5, 0)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <OffScale scene={scene} l={[0, 0, 0]} glowAt={[at(scene, 0, 0.12), at(scene, 0, 0.28)]} gapQ={at(scene, 1, 0.5)} flagGlow={at(scene, 1, 0.1)} />
    <ChoiceRow x={60} y={725} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={200} y={380} col size={44} />
    <Countdown scene={scene} seconds={5} x={1300} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: one big race, to scale ----------
const LY = [330, 450, 570];
const Frozen: React.FC<{ scene: Scene; showCy?: number; cardEnd?: number; run: number; stop: number; avaT?: [string, number]; boT?: [string, number]; cyT?: [string, number] }> = ({ showCy, cardEnd = INF, run, stop, avaT, boT, cyT }) => {
  const f = useCurrentFrame();
  const p = ease(f, run, stop - run);
  const card = f < cardEnd;
  return (
    <>
      <Label x={60} y={150} start={0} size={38} color={C.muted} weight={700} center={false}>to scale · one big race</Label>
      <RaceRow y={LY[0]} start={0} name="Ava" dots={[{ n: 'Ava', c: AVA, x: X0 + LEN * p, trail: true, tagAfter: avaT }]} />
      <RaceRow y={LY[1]} start={0} name="Bo" dots={[{ n: 'Bo', c: BO, x: X0 + 960 * p, trail: true, tagAfter: boT }]} />
      <RaceRow y={LY[2]} start={0} name="Cy" dots={showCy === undefined ? [] : [{ n: 'Cy', c: CY, x: X0 + 840, from: showCy, trail: true, tagAfter: cyT }]} />
      {card && (
        <div style={{ position: 'absolute', left: X0 - 20, top: LY[2] - 44, width: LEN + 60, height: 88, boxSizing: 'border-box', background: '#fff', border: `6px dashed ${CY}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: CY, opacity: ease(f, 0, 10) * (1 - ease(f, cardEnd - 8, 8)) }}>?</div>
      )}
    </>
  );
};

const Freeze: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Frozen scene={scene} run={at(scene, 0, 0.3)} stop={at(scene, 0, 0.8)} avaT={['Ava 200 m', L2 + 6]} boT={['Bo 160 m', L2 + 30]} />
      <Chip x={1480} y={160} start={at(scene, 0, 0.82)} color={VIO} size={48}>Freeze!</Chip>
      <Eq x={960} y={690} center start={L2 + 20} tex={T`200 - 40 = 160`} />
      <PulseQ start={L3} />
    </>
  );
};
const PulseQ: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = 1 + 0.08 * Math.sin((f - start) / 5);
  return <div style={{ position: 'absolute', left: X0 + 560, top: LY[2] - 50, width: 100, height: 100, transform: `scale(${s})`, borderRadius: '50%', border: `6px solid ${RED}`, opacity: ease(f, start, 8) }} />;
};

const SolCy: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4, l5, l6, l7] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const cyAt = at(scene, 4, 0.55);
  const end = endOf(scene, 6);
  const f = useCurrentFrame();
  const nb = 20;
  return (
    <>
      <Frozen scene={scene} run={0} stop={1} showCy={cyAt} cardEnd={cyAt} avaT={['Ava 200 m', 0]} boT={['Bo 160 m', 0]} cyT={['Cy 140 m', cyAt + 10]} />
      {/* L1-L2: race 2 */}
      <RaceRow y={780} x0={X0} len={800} start={l1} end={l3} name="Race 2" dots={[
        { n: 'Bo', c: BO, x: X0 + 800, tag: 'up' },
        { n: 'Cy', c: CY, x: X0 + 700, tag: 'up' },
      ]} />
      <Eq x={1260} y={745} start={l1 + 24} end={l2} tex={T`200 - 25 = 175`} />
      <Eq x={1260} y={745} start={l2 + 6} end={l3} tex={T`200 : 175 = 8 : 7`} />
      {/* L3: blocks of 8 and 7 */}
      <Blocks start={l3} end={l4} />
      {/* L4: 20 groups of 8 on Bo's trail */}
      {Array.from({ length: nb }, (_, k) => {
        const s = l4 + 4 + k * 4;
        if (f < s) return null;
        return <div key={k} style={{ position: 'absolute', left: X0 + k * 48 + 3, top: LY[1] + 4, width: 42, height: 34, borderRadius: 8, border: `4px solid #fff`, background: k < 20 ? 'rgba(255,255,255,0.0)' : 'none', boxShadow: `inset 0 0 0 3px ${VIO}`, opacity: ease(f, s, 6) }} />;
      })}
      <Chip x={960} y={700} center start={l4 + 20} end={l5} color={BO} size={52}>{`20 groups of 8 m`}</Chip>
      {/* L5 */}
      <Eq x={960} y={690} center start={l5 + 8} end={l7} tex={T`160 - 20 = 140`} />
      {/* L6 bracket */}
      <BracketQ start={l6 + 8} end={l7} />
      {/* L7 answer */}
      <Chip x={960} y={700} center start={l7} color={OK} size={110}>60 m</Chip>
      <Chip x={1640} y={700} start={l7 + 18} color={OK} soft size={64}>C ✓</Chip>
      <Confetti x={960} y={760} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};
const BracketQ: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = X0 + 840, x2 = X0 + LEN;
  return (
    <div style={{ opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }}>
      <div style={{ position: 'absolute', left: x1, top: LY[2] + 52, width: (x2 - x1) * ease(f, start, 14), height: 8, background: RED, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x1 + 200 - 40, top: LY[2] + 64, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: RED }}>?</div>
    </div>
  );
};
const Blocks: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const row = (n: number, col: string, y: number, lost: boolean) => (
    <>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: X0 + 100 + k * 68, top: y, width: 60, height: 56, borderRadius: 12, background: col, opacity: ease(f, start + 4 + k * 3, 6) }} />
      ))}
      {lost && <div style={{ position: 'absolute', left: X0 + 100 + 7 * 68, top: y, width: 60, height: 56, boxSizing: 'border-box', borderRadius: 12, border: `5px dashed ${RED}`, opacity: ease(f, start + 34, 8) }} />}
    </>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 120, top: 692, fontSize: 48, fontWeight: 900, color: BO }}>Bo</div>
      <div style={{ position: 'absolute', left: 120, top: 774, fontSize: 48, fontWeight: 900, color: CY }}>Cy</div>
      {row(8, BO, 690, false)}
      {row(7, CY, 772, true)}
      <Label x={X0 + 100 + 8 * 68 + 150} y={764} start={start + 34} size={48} color={RED} center={false}>1 lost</Label>
    </div>
  );
};

// ---------- solution 2: fractions ----------
const Bar: React.FC<{ y: number; w: number; color: string; start: number; text: string }> = ({ y, w, color, start, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: w * ease(f, start, 16), height: 60, borderRadius: 14, background: color, overflow: 'hidden', whiteSpace: 'nowrap' }}>
      <span style={{ position: 'absolute', right: 20, top: 2, fontSize: 48, fontWeight: 900, color: '#fff' }}>{text}</span>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  return (
    <>
      <Bar y={170} w={1000} color={AVA} start={l[0] + 6} text="200 m" />
      <Bar y={240} w={800} color={BO} start={l[0] + 40} text="160 m" />
      <EqSplit x={1200} y={170} parts={[[T`\dfrac{160}{200}`, l[1] + 4], [T`= \dfrac{4}{5}`, l[1] + 22]]} />
      <Bar y={340} w={1000} color={BO} start={l[2] + 6} text="200 m" />
      <Bar y={410} w={875} color={CY} start={l[2] + 30} text="175 m" />
      <EqSplit x={1200} y={340} parts={[[T`\dfrac{175}{200}`, l[2] + 40], [T`= \dfrac{7}{8}`, l[2] + 62]]} />
      <EqSplit x={120} y={500} parts={[[T`\dfrac{7}{8} \times \dfrac{4}{5}`, l[3] + 20], [T`= \dfrac{28}{40}`, l[4] + 8], [T`= \dfrac{7}{10}`, l[4] + 60]]} lastColor={OK} />
      <EqSplit x={120} y={675} parts={[[T`\dfrac{7}{10} \times 200 = 140`, l[5] + 6]]} />
      <EqSplit x={980} y={720} parts={[[T`200 - 140 = 60`, l[5] + 100]]} />
      <Chip x={860} y={520} start={l[6] + 40} color={VIO} soft size={48}>Longer chain? Multiply them all</Chip>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4, l5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const reds = { 3: l1 + 6, 4: l3 + 6, 0: at(scene, 3, 0.25), 1: at(scene, 3, 0.6) };
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <ChoiceRow x={60} y={160} reds={reds} />
      {/* D: 65 */}
      <Win from={l1 + 20} to={l2 - 4}>
        <Eq x={960} y={400} center start={l1 + 20} tex={T`40 + 25 = 65`} size={72} />
      </Win>
      <Win from={l2} to={l3}>
        <Label x={60} y={300} start={l2} size={44} color={RED} center={false}>Race 2: Bo ran 200 m, so Cy lost 25 m</Label>
        <RaceRow y={430} start={l2} dots={[{ n: 'Bo', c: BO, x: X0 + LEN }, { n: 'Cy', c: CY, x: X0 + 1050 }]} gaps={[{ x1: X0 + 1050, x2: X0 + LEN, text: '25 m', from: l2 + 20, color: C.ink, right: true }]} />
        <Label x={60} y={540} start={at(scene, 1, 0.5)} size={44} color={RED} center={false}>Our race: Bo has run only 160 m</Label>
        <RaceRow y={670} start={at(scene, 1, 0.5)} dots={[{ n: 'Bo', c: BO, x: X0 + 960 }]} />
      </Win>
      {/* E: 140 */}
      <Win from={l3} to={l4}>
        <RaceRow y={520} x0={X0} len={1200} start={l3} dots={[{ n: 'Ava', c: AVA, x: X0 + LEN }, { n: 'Cy', c: CY, x: X0 + 840, trail: true }]} />
        <Label x={X0 + 420} y={580} start={l3 + 30} size={52} color={CY}>Cy has run 140 m</Label>
        <Label x={960} y={720} start={at(scene, 2, 0.6)} size={48} color={RED}>The question asks how far BEHIND</Label>
      </Win>
      {/* A, B */}
      <RaceRow y={540} start={l4} dots={[
        { n: 'Ava', c: AVA, x: X0 + LEN },
        { n: 'Bo', c: BO, x: X0 + 960 },
        { n: 'Cy', c: CY, x: X0 + 900, ghost: true, from: at(scene, 3, 0.2), tag: 'none' },
        { n: 'Cy', c: CY, x: X0 + 870, ghost: true, from: at(scene, 3, 0.55), tag: 'none' },
        { n: 'Cy', c: CY, x: X0 + 840, from: l5 + 30, tag: 'up', tagText: 'Cy', trail: false },
      ]} gaps={[{ x1: X0 + 840, x2: X0 + 960, text: '20 m', from: l5 + 60, color: RED, dy: 40 }]} />
      <Label x={X0 + 900} y={620} start={at(scene, 3, 0.2)} end={l5} size={48} color={CY}>10 m behind Bo</Label>
      <Label x={X0 + 870} y={690} start={at(scene, 3, 0.55)} end={l5} size={48} color={CY}>15 m behind Bo</Label>
      <Label x={960} y={780} start={l5 + 20} size={48} color={C.ink}>1 lost in every 8 → 20 in 160</Label>
    </>
  );
};

// ---------- variant ----------
const VX0 = 300, VLEN = 900;
const VarRaces: React.FC<{ start: number }> = ({ start }) => (
  <>
    <Chip x={60} y={150} start={start} color={VIO} size={52}>Your turn! 100 m races</Chip>
    <Label x={60} y={236} start={start} size={38} color={C.muted} weight={700} center={false}>not to scale</Label>
    <RaceRow y={400} x0={VX0} len={VLEN} start={start} name="Race 1" nameX={60} dots={[{ n: 'Abe', c: AVA, x: VX0 + VLEN }, { n: 'Dee', c: BO, x: VX0 + VLEN - 230 }]} gaps={[{ x1: VX0 + VLEN - 230, x2: VX0 + VLEN, text: '10 m', from: start + 14, right: true }]} />
    <RaceRow y={550} x0={VX0} len={VLEN} start={start + 10} name="Race 2" nameX={60} dots={[{ n: 'Dee', c: BO, x: VX0 + VLEN }, { n: 'Eli', c: CY, x: VX0 + VLEN - 230 }]} gaps={[{ x1: VX0 + VLEN - 230, x2: VX0 + VLEN, text: '20 m', from: start + 24, right: true }]} />
    <RaceRow y={700} x0={VX0} len={VLEN} start={start + 20} name="Race 3" nameX={60} dots={[{ n: 'Abe', c: AVA, x: VX0 + VLEN, tag: 'up' }, { n: 'Eli', c: CY, x: VX0 + VLEN - 450, tag: 'up' }]} gaps={[{ x1: VX0 + VLEN - 450, x2: VX0 + VLEN, text: '?', from: start + 34, color: RED, right: true }]} />
  </>
);
const Variant: SceneComponent = () => <VarRaces start={4} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarRaces start={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </>
);

const VX = 12; // px per metre, true scale
const VarAnswer: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4, l5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = endOf(scene, 4);
  return (
    <>
      <Label x={60} y={150} start={0} size={38} color={C.muted} weight={700} center={false}>to scale · one race</Label>
      <RaceRow y={330} start={0} dots={[
        { n: 'Abe', c: AVA, x: X0 + 100 * VX },
        { n: 'Dee', c: BO, x: X0 + 90 * VX, from: l1 + 8, tag: 'down', tagAfter: ['Dee 90 m', l1 + 8] },
        { n: 'Eli', c: CY, x: X0 + 72 * VX, from: l3 + 50 },
      ]} gaps={[
        { x1: X0 + 72 * VX, x2: X0 + 100 * VX, text: '?', from: l4 + 20, color: RED, end: l5, right: true },
        { x1: X0 + 72 * VX, x2: X0 + 100 * VX, text: '28 m', from: l5, color: OK, right: true },
      ]} />
      <EqSplit x={120} y={480} parts={[[T`\dfrac{80}{100} = \dfrac{8}{10}`, l2 + 10]]} />
      <EqSplit x={120} y={650} parts={[[T`\dfrac{8}{10} \times 90 = 72`, l3 + 10]]} />
      <EqSplit x={1000} y={680} parts={[[T`100 - 72 = ?`, l4 + 10]]} end={l5} />
      <Chip x={1100} y={670} start={l5} color={OK} size={110}>28 m</Chip>
      <Confetti x={1300} y={500} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const [l1, l2, l3] = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win from={0} to={l2 - 4}>
        <Chip x={560} y={380} center start={l1 + 6} color={BO} size={96}>40 m</Chip>
        <Label x={960} y={380} start={l1 + 20} size={110} color={C.muted}>+</Label>
        <Chip x={1360} y={380} center start={l1 + 30} color={CY} size={96}>25 m</Chip>
        <Strike x={380} y={487} w={1160} start={l1 + 80} />
      </Win>
      <Win from={l2} to={l3 + 400}>
        <Chip x={300} y={400} center start={l2} color={AVA} size={72}>Ava</Chip>
        <Label x={640} y={390} start={l2 + 20} size={72} color={BO}>× 4/5</Label>
        <Chip x={960} y={400} center start={l2 + 36} color={BO} size={72}>Bo</Chip>
        <Label x={1300} y={390} start={l2 + 60} size={72} color={CY}>× 7/8</Label>
        <Chip x={1620} y={400} center start={l2 + 80} color={CY} size={72}>Cy</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="On your marks!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-freeze': Freeze,
  'sol1-cy': SolCy,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two off-scale races and a third track with "?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['3 Runners,', <span key="u" style={{ color: RED }}>2 Races</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      <RaceRow y={100} start={-100} x0={60} len={380} dots={[{ n: 'Ava', c: AVA, x: 440, size: 56 }, { n: 'Bo', c: BO, x: 320, size: 56 }]} gaps={[{ x1: 320, x2: 440, text: '40 m', from: -100, right: true }]} />
      <RaceRow y={260} start={-100} x0={60} len={380} dots={[{ n: 'Bo', c: BO, x: 440, size: 56 }, { n: 'Cy', c: CY, x: 340, size: 56 }]} gaps={[{ x1: 340, x2: 440, text: '25 m', from: -100, right: true }]} />
      <RaceRow y={420} start={-100} x0={60} len={380} dots={[{ n: 'Ava', c: AVA, x: 440, size: 56 }, { n: 'Cy', c: CY, x: 250, tag: 'up', size: 56 }]} gaps={[{ x1: 250, x2: 440, text: '?', from: -100, color: RED, right: true }]} />
    </div>
  </ThumbFrame>
);

void [Eq];
export type { Scene };
