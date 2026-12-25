import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-lopsided-spinner-abc';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = '#0cc281'; // A
const V = '#7b61ff'; // B
const AM = '#f59e0b'; // C
const GR = '#9aa1b0';
const RED = C.red;
const LC: Record<string, string> = { A: G, B: V, C: AM };

// ---------- geometry ----------
const rad = (a: number) => (a * Math.PI) / 180;
/** Point at clockwise angle a (degrees from 12 o'clock) and radius r around (cx, cy). */
const pt = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a))];
const wedge = (cx: number, cy: number, R: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, R, a0);
  const [x1, y1] = pt(cx, cy, R, a1);
  return `M ${cx} ${cy} L ${x0} ${y0} A ${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};

type Sec = { a0: number; a1: number; L: string };
const Q4: Sec[] = [{ a0: 0, a1: 90, L: 'A' }, { a0: 90, a1: 180, L: 'A' }, { a0: 180, a1: 270, L: 'B' }, { a0: 270, a1: 360, L: 'C' }];
const S3: Sec[] = [{ a0: 0, a1: 180, L: 'A' }, { a0: 180, a1: 270, L: 'B' }, { a0: 270, a1: 360, L: 'C' }];
const E3: Sec[] = [{ a0: 0, a1: 120, L: 'A' }, { a0: 120, a1: 240, L: 'B' }, { a0: 240, a1: 360, L: 'C' }];
const F5: Sec[] = [0, 72, 144, 216, 288].map((a, i) => ({ a0: a, a1: a + 72, L: i < 3 ? 'A' : i === 3 ? 'B' : 'C' }));

/** Letter tile: coloured (collected) or white with a coloured letter (on the spinner). */
const Tile: React.FC<{ cx: number; cy: number; s: number; L: string; o?: number; white?: boolean; ring?: boolean; scale?: number }> = ({ cx, cy, s, L, o = 1, white, ring, scale = 1 }) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
    {ring && <rect x={cx - s / 2 - 9} y={cy - s / 2 - 9} width={s + 18} height={s + 18} rx={s * 0.26} fill="none" stroke={RED} strokeWidth={7} />}
    <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.2} fill={white ? '#fff' : LC[L]} fillOpacity={white ? 0.92 : 1} />
    <text x={cx} y={cy + 2} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.62} fill={white ? LC[L] : '#fff'} textAnchor="middle" dominantBaseline="central">{L}</text>
  </g>
);

type SpinP = {
  cx: number; cy: number; R: number; secs?: Sec[]; cut?: number; lit?: number[]; grey?: number; ring?: number[];
  arrow?: number | null; letters?: number; o?: number; lsz?: number; fmt?: 'mid';
};
const Spinner: React.FC<SpinP> = ({ cx, cy, R, secs = S3, cut = 0, lit, grey = 0, ring, arrow = null, letters = 1, o = 1, lsz }) => {
  const col = (L: string) => LC[L];
  const ls = lsz ?? R * 0.3;
  const cutMode = cut > 0;
  const sections = cutMode ? Q4 : secs;
  return (
    <g opacity={o}>
      {sections.map((s, i) => {
        const l = lit ? lit[i] ?? 0 : 1;
        const g = lit ? grey : 0;
        const d = wedge(cx, cy, R, s.a0, s.a1);
        return (
          <g key={i}>
            {ring && ring[i] > 0 && <path d={d} fill="none" stroke={col(s.L)} strokeOpacity={0.45 * ring[i]} strokeWidth={26} strokeLinejoin="round" />}
            {lit && l > 0.5 && <path d={d} fill="none" stroke={col(s.L)} strokeOpacity={0.4 * l} strokeWidth={22} strokeLinejoin="round" />}
            <path d={d} fill={GR} fillOpacity={0.35 * g * (1 - l)} />
            <path d={d} fill={col(s.L)} fillOpacity={1 - g * (1 - l)} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
          </g>
        );
      })}
      {cutMode && <line x1={cx} y1={cy} x2={cx + R * cut} y2={cy} stroke="#fff" strokeWidth={6} strokeDasharray="14 10" />}
      {letters > 0 && sections.map((s, i) => {
        const mid = (s.a0 + s.a1) / 2;
        let p: [number, number];
        if (secs === S3 && !cutMode) p = s.L === 'A' ? [cx + 0.55 * R, cy] : pt(cx, cy, 0.595 * R, mid);
        else if (cutMode) p = s.L === 'A' ? pt(cx, cy, 0.595 * R, mid) : pt(cx, cy, 0.595 * R, mid);
        else p = pt(cx, cy, 0.6 * R, mid);
        const l = lit ? lit[i] ?? 0 : 1;
        return <Tile key={i} cx={p[0]} cy={p[1]} s={ls} L={s.L} white o={letters * (lit ? 1 - grey * (1 - l) * 0.65 : 1)} />;
      })}
      {arrow !== null && (
        <g transform={`rotate(${arrow} ${cx} ${cy})`}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 0.66 * R} stroke={C.ink} strokeWidth={Math.max(6, R * 0.04)} strokeLinecap="round" />
          <path d={`M ${cx} ${cy - 0.84 * R} l ${-R * 0.09} ${R * 0.2} l ${R * 0.18} 0 Z`} fill={C.ink} />
          <circle cx={cx} cy={cy} r={R * 0.07} fill={C.ink} />
        </g>
      )}
    </g>
  );
};

const GAP = 1.35;
type Fill = { p: number; from?: [number, number] };
const slotX = (cx: number, s: number, k: number) => cx + (k - 1) * s * GAP;
/** Collected tray: slots A, B, C (dashed when empty, coloured letter tile when filled; flies in from `from`). */
const Tray: React.FC<{ cx: number; y: number; s: number; fill: Fill[]; o?: number }> = ({ cx, y, s, fill, o = 1 }) => (
  <g opacity={o}>
    {['A', 'B', 'C'].map((L, i) => {
      const x = slotX(cx, s, i);
      const fl = fill[i] ?? { p: 0 };
      const px = fl.from ? fl.from[0] + (x - fl.from[0]) * fl.p : x;
      const py = fl.from ? fl.from[1] + (y - fl.from[1]) * fl.p : y;
      return (
        <g key={i}>
          <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill="none" stroke={GR} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} />
          <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.5} fill={GR} opacity={0.4 * (1 - fl.p)} textAnchor="middle" dominantBaseline="central">{L}</text>
          {fl.p > 0 && <Tile cx={px} cy={py} s={s} L={L} o={fl.from ? 1 : fl.p} />}
        </g>
      );
    })}
  </g>
);

const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};
const At: React.FC<{ x: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Mid: React.FC<{ cx: number; y: number; tex: string; size: number; color?: string; style?: React.CSSProperties }> = ({ cx, y, tex, size, color, style }) => (
  <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lab: React.FC<{ cx: number; y: number; w?: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ cx, y, w = 700, size = 48, color = C.ink, weight = 900, style, children }) => (
  <Text x={cx} y={y} w={w} size={size} weight={weight} color={color} align="center" style={style}>{children}</Text>
);
const CPill: React.FC<{ y: number; color: string; x?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, color, x = 960, style, children }) => (
  <div style={{ position: 'absolute', left: x - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', ...style }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number; col: string; style?: React.CSSProperties; fill?: string }> = ({ x, y, w, h, col, style, fill = C.card }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `7px solid ${col}`, borderRadius: 30, background: fill, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }} />
);

/** Neutral choice row: grey round badges A-E (not the spinner's coloured letters). */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const vals = [T`\dfrac{11}{2}`, T`\dfrac{17}{3}`, T`\dfrac{35}{6}`, T`\dfrac{19}{3}`, T`\dfrac{13}{2}`];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {vals.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 22px 10px 14px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: C.line, color: C.muted, fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[i]}</div>
          <Tex tex={v} size={56} />
        </div>
      ))}
    </div>
  );
};

const Rule: React.FC<{ x: number; y: number; size?: number; inline?: boolean; style?: React.CSSProperties }> = ({ x, y, size = 46, inline, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${V}`, borderRadius: 24, padding: '8px 26px', whiteSpace: 'nowrap', ...style }}>
    <Tex tex={inline ? T`\text{average wait}=4\div\text{lucky quarters}` : T`\text{average wait}=\dfrac{4}{\text{lucky quarters}}`} size={size} />
  </div>
);

const Cross: React.FC<{ x0: number; y0: number; x1: number; y1: number; p: number }> = ({ x0, y0, x1, y1, p }) =>
  p > 0 ? (
    <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={p}>
      <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} />
      <line x1={x1} y1={y0} x2={x1 - (x1 - x0) * p} y2={y0 + (y1 - y0) * p} />
    </g>
  ) : null;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cross = ease(f, l(0, 0.8), 10);
  const half = l(1, 0.62);
  const pulse = f > half ? 0.5 + 0.5 * Math.sin((f - half) * 0.45) : 0;
  const hl = ease(f, half, 8);
  const bars = [0, 1, 2].map((i) => ease(f, l(1, 0.02 + 0.08 * i), 14));
  return (
    <>
      <Stage>
        <Spinner cx={600} cy={420} R={270} ring={[pulse * hl, pulse * hl, 0]} />
        <Cross x0={1010} y0={215} x1={1580} y1={420} p={cross} />
        {['A', 'B', 'C'].map((L, i) => (
          <g key={L} opacity={bars[i]}>
            <rect x={1010} y={520 + i * 95} width={560 * (L === 'A' ? 1 + 0.0 * hl : 1)} height={70} rx={16} fill={LC[L]} fillOpacity={0.85} stroke={L === 'A' && hl > 0.5 ? C.ink : 'none'} strokeWidth={L === 'A' ? 6 * pulse : 0} />
            <Tile cx={1010 + 280} cy={555 + i * 95} s={54} L={L} white />
          </g>
        ))}
      </Stage>
      <At x={1010} y={190} tex={T`\dfrac{11}{2}`} size={130} style={fu(f, l(0, 0.1))} />
      <Text x={1250} y={250} w={500} size={86} weight={900} style={fu(f, l(0, 0.2))}>spins?</Text>
      <Text x={1600} y={535} w={280} size={52} weight={900} color={RED} style={{ opacity: ease(f, l(1, 0.2), 10) }}>equal?</Text>
      <At x={885} y={380} tex={T`\dfrac12`} size={90} color={G} style={{ opacity: hl }} />
    </>
  );
};

const QLINE1 = 'A spinner has three sections labeled A, B, and C. A comes up with probability';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const CX = 330;
  const CY = 575;
  const R = 150;
  const pulseL = (k: number) => {
    const s = l(0, 0.35 + 0.18 * k);
    return f > s && f < s + 14 ? 1 : 0;
  };
  const probs = [0, 1, 2].map((k) => ease(f, l(1, 0.15 + 0.4 * k), 10));
  const spin = ease(f, l(2, 0.05), 50);
  const arrow = f >= l(2, 0.05) ? 135 - 720 * (1 - spin) : null;
  const tray = ease(f, l(2, 0.5), 12);
  const lp: [number, number][] = [[CX + 0.55 * R, CY], pt(CX, CY, 0.595 * R, 225), pt(CX, CY, 0.595 * R, 315)];
  return (
    <>
      <Box x={110} y={95} w={1700} h={300} col={C.line} style={{ borderWidth: 0 }} />
      <div style={{ position: 'absolute', left: 140, top: 112, width: 1640, fontSize: 46, fontWeight: 700, lineHeight: 1.3, color: C.ink }}>
        {QLINE1} <Tex tex={T`\tfrac12`} size={46} />, and B and C each come up with probability <Tex tex={T`\tfrac14`} size={46} />. The spinner is spun again and again. What is the{' '}
        <Mark on={l(2, 0.35)}>expected number of spins</Mark> until all three letters have appeared?
      </div>
      <Stage>
        <Spinner cx={CX} cy={CY} R={R} arrow={arrow} lsz={50} />
        {[0, 1, 2].map((k) => pulseL(k) > 0 && <circle key={k} cx={lp[k][0]} cy={lp[k][1]} r={44} fill="none" stroke={C.ink} strokeWidth={6} />)}
        <Tray cx={1000} y={560} s={110} fill={[{ p: 0 }, { p: 0 }, { p: 0 }]} o={tray} />
      </Stage>
      <At x={CX + R + 20} y={CY - 45} tex={T`\tfrac12`} size={60} color={G} style={{ opacity: probs[0] }} />
      <At x={CX - R - 75} y={CY + 55} tex={T`\tfrac14`} size={60} color={V} style={{ opacity: probs[1] }} />
      <At x={CX - R - 75} y={CY - 125} tex={T`\tfrac14`} size={60} color={AM} style={{ opacity: probs[2] }} />
      <Lab cx={1000} y={460} w={500} size={44} weight={800} color={C.muted} style={{ opacity: tray }}>collected</Lab>
      <div style={{ position: 'absolute', left: 250, top: 735 }}>
        <ChoiceRow x={0} y={0} start={(i) => l(3, 0.3 + i * 0.1)} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const o1 = ease(f, l(1, 0.05), 12);
  const G1 = ['A', 'A', 'C', 'A', 'B'];
  const G2 = ['B', 'C', 'B', 'A'];
  const tx = (i: number) => 760 + i * 170;
  const row = (seq: string[], y: number, t0: number) => (
    <>
      {seq.map((L, i) => {
        const o = ease(f, l(1, t0 + 0.1 * i), 8);
        return (
          <g key={i}>
            <Tile cx={tx(i)} cy={y} s={100} L={L} o={o} />
            {i < seq.length - 1 && <path d={`M ${tx(i) + 62} ${y} l 42 0 m -14 -13 l 14 13 l -14 13`} stroke={GR} strokeWidth={7} fill="none" strokeLinecap="round" opacity={o} />}
          </g>
        );
      })}
    </>
  );
  // tray fills as game 1 first shows A (tile 1), C (tile 3), B (tile 5)
  const fl = [ease(f, l(1, 0.12), 12), ease(f, l(1, 0.52), 12), ease(f, l(1, 0.32), 12)];
  const stop1 = ease(f, l(1, 0.62), 8);
  const stop2 = ease(f, l(1, 0.78), 8);
  return (
    <>
      <Text x={960} y={110} w={1700} size={58} weight={800} align="center" style={fadeUp(f, 4)}>
        expected = the <Mark on={l(0, 0.3)}>average</Mark> over many games
      </Text>
      <Stage>
        <Tray cx={330} y={430} s={100} fill={fl.map((p) => ({ p }))} o={o1} />
        {row(G1, 380, 0.05)}
        {row(G2, 560, 0.4)}
      </Stage>
      <Lab cx={330} y={320} w={400} size={44} weight={800} color={C.muted} style={{ opacity: o1 }}>collected</Lab>
      <Text x={tx(4) + 90} y={352} w={300} size={46} weight={900} color={RED} style={{ opacity: stop1 }}>stop</Text>
      <Text x={tx(3) + 90} y={532} w={300} size={46} weight={900} color={RED} style={{ opacity: stop2 }}>stop</Text>
      <CPill y={700} color={V} style={fu(f, l(1, 0.8))}>repeats are OK</CPill>
    </>
  );
};

const makePause = (withChoices: boolean, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {!variant && (
        <>
          <Text x={110} y={130} w={1200} size={46} weight={700} style={fadeUp(f, 6)}>
            A spinner: A comes up <Tex tex={T`\tfrac12`} size={46} /> of the time, B and C <Tex tex={T`\tfrac14`} size={46} /> each.
          </Text>
          <Text x={110} y={290} w={1150} size={50} weight={700} style={fadeUp(f, 10)}>Spin until all three letters have appeared.</Text>
          <Text x={110} y={400} w={1150} size={52} weight={900} color={V} style={fadeUp(f, 14)}>Expected number of spins?</Text>
        </>
      )}
      {variant && (
        <>
          <Stage><Spinner cx={360} cy={420} R={190} secs={F5} lsz={60} /></Stage>
          <Text x={640} y={140} w={700} size={50} weight={700} style={fadeUp(f, 6)}>Five equal slices: three say A, one B, one C.</Text>
          <Text x={640} y={340} w={700} size={52} weight={900} color={V} style={fadeUp(f, 12)}>Expected number of spins?</Text>
        </>
      )}
      {withChoices && <div style={{ position: 'absolute', left: 110, top: 560 }}><ChoiceRow x={0} y={0} start={() => 8} /></div>}
      <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
    </>
  );
};
const Try1 = makePause(true, false);
const Try2 = makePause(false, true);

// ---- solution 1 ----
const Wait: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cut = ease(f, l(0, 0.05), 20);
  const nums = fadeTo(f, l(1, 0.3), 0, 10);
  const grey = ease(f, l(1, 0.2), 12);
  const lit2 = ease(f, l(6, 0.1), 12);
  const lit: number[] = [0, 0, lit2, 1];
  const leftFade = fadeTo(f, l(6, 0), 0, 10);
  const loop = ease(f, l(3, 0.15), 30);
  const miss = ease(f, l(3, 0.05), 12);
  const cx = 480;
  const cy = 395;
  const R = 225;
  return (
    <>
      <Text x={660} y={40} w={800} size={46} weight={800} style={fadeUp(f, l(1, 0.1))}>Tool: waiting for a <span style={{ color: AM }}>lucky quarter</span></Text>
      <Stage>
        <Spinner cx={cx} cy={cy} R={R} cut={cut} lit={f >= l(1, 0) ? lit : undefined} grey={grey} />
        {Q4.map((s, i) => {
          const [x, y] = pt(cx, cy, 1.2 * R, (s.a0 + s.a1) / 2);
          const k = ease(f, l(0, 0.35 + 0.15 * i), 8);
          return (
            <g key={i} opacity={k * nums}>
              <circle cx={x} cy={y} r={28} fill={C.ink} />
              <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={36} fill="#fff" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
            </g>
          );
        })}
        <g opacity={leftFade}>
          <g opacity={miss}>
            <circle cx={300} cy={745} r={48} fill={C.card} stroke={C.ink} strokeWidth={7} />
            <circle cx={660} cy={745} r={48} fill={C.card} stroke={GR} strokeWidth={7} />
            <path d="M 360 745 L 598 745 m -20 -16 l 20 16 l -20 16" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
            <g fontFamily={NUNITO} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.ink}>
              <text x={300} y={745} fontSize={30}>start</text>
              <text x={660} y={745} fontSize={30}>miss</text>
            </g>
          </g>
          <path d="M 660 796 C 660 855, 300 855, 300 796" fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loop} opacity={loop > 0 ? 1 : 0} />
          {loop > 0.98 && <path d="M 300 798 l -16 -24 M 300 798 l 24 -12" stroke={RED} strokeWidth={7} strokeLinecap="round" fill="none" />}
        </g>
      </Stage>
      <Text x={480} y={668} w={300} size={38} weight={900} color={RED} align="center" style={{ opacity: miss * leftFade }}>miss: 3/4</Text>
      {/* column 1 */}
      <Text x={880} y={115} w={800} size={44} weight={800} color={V} style={fu(f, l(2, 0.1))}>W = average wait</Text>
      <At x={880} y={170} tex={T`W=1+\phantom{\dfrac34W}`} size={60} style={fu(f, l(2, 0.5))} />
      <At x={880} y={170} tex={T`W=1+\dfrac34W`} size={60} style={{ opacity: ease(f, l(3, 0.4), 10) }} />
      <Text x={1000} y={278} w={170} size={32} weight={800} color={C.muted} style={fu(f, l(2, 0.7))}>this spin</Text>
      <At x={880} y={325} tex={T`W-\dfrac34W=1`} size={60} style={fu(f, l(4, 0.3))} />
      <At x={880} y={465} tex={T`\dfrac14W=1`} size={60} style={fu(f, l(4, 0.65))} />
      <At x={880} y={615} tex={T`W=4`} size={72} color={C.green} style={fu(f, l(5, 0.45))} />
      <Text x={880} y={705} w={480} size={34} weight={800} color={C.green} style={fu(f, l(5, 0.6))}>spins on average</Text>
      {/* column 2: two lucky quarters */}
      <At x={1400} y={170} tex={T`W=1+\dfrac24W`} size={60} style={fu(f, l(6, 0.3))} />
      <At x={1400} y={325} tex={T`\dfrac12W=1`} size={60} style={fu(f, l(6, 0.6))} />
      <At x={1400} y={615} tex={T`W=2`} size={72} color={C.green} style={fu(f, l(6, 0.85))} />
      <Text x={1400} y={705} w={480} size={34} weight={800} color={C.green} style={fu(f, l(6, 0.9))}>spins on average</Text>
      <Rule inline x={130} y={750} size={48} style={fu(f, l(7, 0.45))} />
    </>
  );
};

/** Column heading + small spinner helper for the stage columns. */
const COLS = [380, 960, 1540];
const Case: React.FC<{ title: string; col: string; split?: boolean; f: number }> = ({ title, col, split, f }) => (
  <>
    <Box x={50} y={100} w={1820} h={740} col={col} fill="rgba(255,255,255,0.4)" style={split ? { borderImage: `linear-gradient(90deg, ${V}, ${AM}) 1`, borderRadius: 0 } : undefined} />
    <Text x={960} y={112} w={1200} size={46} weight={900} color={col} align="center" style={fadeUp(f, 4)}>{title}</Text>
  </>
);

const AFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const R = 100;
  const SY = 285;
  const TY = 700;
  const s1 = ease(f, l(0, 0.05), 10);
  const fly1 = ease(f, l(0, 0.55), 22);
  const c2 = ease(f, l(1, 0), 12);
  const c3 = ease(f, l(2, 0), 12);
  const fromA: [number, number] = pt(COLS[0], SY, 0.5 * R, 45);
  return (
    <>
      <Case title="A first (half the time)" col={G} f={f} />
      <Stage>
        <Spinner cx={COLS[0]} cy={SY} R={R} arrow={45} o={s1} />
        <Tray cx={COLS[0]} y={TY} s={70} fill={[{ p: fly1, from: fromA }, { p: 0 }, { p: 0 }]} o={s1} />
        <g opacity={c2}>
          <Spinner cx={COLS[1]} cy={SY} R={R} cut={1} lit={[0, 0, 1, 1]} grey={1} />
          <Tray cx={COLS[1]} y={TY} s={70} fill={[{ p: 1 }, { p: 0 }, { p: 0 }]} />
        </g>
        <g opacity={c3}>
          <Spinner cx={COLS[2]} cy={SY} R={R} cut={1} lit={[0, 0, 0, 1]} grey={1} />
          <Tray cx={COLS[2]} y={TY} s={70} fill={[{ p: 1 }, { p: 1 }, { p: 0 }]} />
        </g>
      </Stage>
      <Mid cx={COLS[0]} y={420} tex={T`1`} size={84} style={fu(f, l(0, 0.3))} />
      <Lab cx={COLS[0]} y={535} w={500} size={36} color={C.muted} weight={800} style={fu(f, l(0, 0.4))}>this spin</Lab>
      <Mid cx={COLS[1]} y={420} tex={T`\dfrac42=2`} size={64} style={fu(f, l(1, 0.35))} />
      <Lab cx={COLS[1]} y={598} w={500} size={36} color={C.green} weight={800} style={fu(f, l(1, 0.5))}>spins on average</Lab>
      <Lab cx={COLS[2]} y={405} w={560} size={34} color={C.muted} weight={800} style={fu(f, l(2, 0.15))}>B came, C is missing</Lab>
      <Mid cx={COLS[2]} y={462} tex={T`\dfrac41=4`} size={64} style={fu(f, l(2, 0.35))} />
      <Lab cx={COLS[2]} y={615} w={600} size={32} color={C.muted} weight={800} style={fu(f, l(2, 0.6))}>or C came, B missing: also 4</Lab>
      <Mid cx={960} y={738} tex={T`1+2+4=7`} size={76} color={C.green} style={fu(f, l(3, 0.55))} />
    </>
  );
};

const BFirst: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const R = 90;
  const SY = 275;
  const TY = 420;
  const X2 = 830;
  const s1 = ease(f, l(0, 0.05), 10);
  const fly1 = ease(f, l(0, 0.55), 22);
  const c2 = ease(f, l(1, 0), 12);
  const c3 = ease(f, l(3, 0), 12);
  const slide = ease(f, l(2, 0.1), 24);
  const fadeCols = fadeTo(f, l(4, 0), 0.04, 10);
  const eq1 = ease(f, l(4, 0.1), 10) * fadeTo(f, l(5, 0), 0, 10);
  const swap = ease(f, l(6, 0.1), 26);
  const fromB: [number, number] = pt(COLS[0], SY, 0.5 * R, 225);
  const ang = [45, 135, 315];
  const tileX = (i: number) => X2 - 100 + i * 100;
  const TLY = 495;
  return (
    <>
      <Case title="B or C first (half the time)" col={V} split f={f} />
      <Stage>
        <g opacity={fadeCols}>
          <Spinner cx={COLS[0]} cy={SY} R={R} arrow={225} o={s1} />
          <Tray cx={COLS[0]} y={TY} s={64} fill={[{ p: 0 }, { p: fly1, from: fromB }, { p: 0 }]} o={s1} />
          <g opacity={c2}>
            <Spinner cx={X2} cy={SY} R={R} cut={1} lit={[1, 1, 0, 1]} grey={1} />
            <Tray cx={X2} y={TY - 20} s={0.1} fill={[{ p: 0 }]} o={0} />
            {['A', 'A', 'C'].map((L, i) => {
              const [px, py] = pt(X2, SY, 0.595 * R, ang[i]);
              return <Tile key={i} cx={px + (tileX(i) - px) * slide} cy={py + (TLY - py) * slide} s={slide > 0 ? 70 : 0.1} L={L} o={slide} />;
            })}
          </g>
          <g opacity={c3}>
            <Spinner cx={1390} cy={260} R={65} cut={1} lit={[0, 0, 0, 1]} grey={1} letters={0.8} lsz={26} />
            <Spinner cx={1390} cy={520} R={65} cut={1} lit={[1, 1, 0, 0]} grey={1} letters={0.8} lsz={26} />
          </g>
        </g>
      </Stage>
      <Mid cx={COLS[0]} y={470} tex={T`1`} size={84} style={fu(f, l(0, 0.3), fadeCols)} />
      <At x={X2 + 125} y={190} tex={T`\dfrac43`} size={60} style={fu(f, l(1, 0.4), fadeCols)} />
      <Text x={X2 + 125} y={340} w={330} size={32} weight={800} color={C.green} style={fu(f, l(1, 0.55), fadeCols)}>spins on average</Text>
      <Mid cx={tileX(0) + 50} y={535} tex={T`\dfrac23`} size={48} style={fu(f, l(2, 0.5), fadeCols)} />
      <Mid cx={tileX(2)} y={535} tex={T`\dfrac13`} size={48} style={fu(f, l(2, 0.7), fadeCols)} />
      <Lab cx={1630} y={205} w={400} size={32} color={C.muted} weight={800} style={fu(f, l(3, 0.15), c3 * fadeCols)}>A came, need C</Lab>
      <Mid cx={1670} y={262} tex={T`\dfrac41=4`} size={52} style={fu(f, l(3, 0.2), c3 * fadeCols)} />
      <Lab cx={1630} y={465} w={400} size={32} color={C.muted} weight={800} style={fu(f, l(3, 0.5), c3 * fadeCols)}>C came, need A</Lab>
      <Mid cx={1670} y={522} tex={T`\dfrac42=2`} size={52} style={fu(f, l(3, 0.55), c3 * fadeCols)} />
      <Mid cx={960} y={300} tex={T`\dfrac23\cdot 4+\dfrac13\cdot 2`} size={56} style={fu(f, l(4, 0.1), eq1)} />
      <Mid cx={960} y={490} tex={T`\dfrac83+\dfrac23=\dfrac{10}{3}`} size={56} style={fu(f, l(4, 0.6), eq1)} />
      <Mid cx={960} y={300} tex={T`1+\dfrac43+\dfrac{10}{3}`} size={56} style={fu(f, l(5, 0.1))} />
      <Mid cx={960} y={490} tex={T`\dfrac33+\dfrac43+\dfrac{10}{3}=\dfrac{17}{3}`} size={56} color={C.green} style={fu(f, l(5, 0.55))} />
      <Stage>
        <g opacity={ease(f, l(6, 0), 10)}>
          <Tile cx={640 + 120 * swap} cy={805} s={52} L="B" />
          <Tile cx={760 - 120 * swap} cy={805} s={52} L="C" />
        </g>
      </Stage>
      <Text x={880} y={778} w={800} size={46} weight={900} color={C.green} style={fu(f, l(6, 0.5))}>same 17/3</Text>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const NX = (k: number) => 360 + 280 * k;
  const NY = 670;
  const mid = ease(f, l(2, 0.6), 8);
  return (
    <>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 150 + i * 860, top: 125, width: 760, height: 290, border: `7px solid ${i === 0 ? G : V}`, borderRadius: 30, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fu(f, l(0, 0.1 + 0.3 * i)) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 12, fontSize: 36, fontWeight: 800, color: C.muted, display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center' }}>
            <Tex tex={T`\tfrac12`} size={44} /> of the games
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 85, fontSize: 56, fontWeight: 900, color: i === 0 ? G : V, whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
            {i === 0 ? <>A first: <Tex tex={T`7`} size={66} color={G} /></> : <>B or C first: <Tex tex={T`\dfrac{17}{3}`} size={66} color={V} /></>}
          </div>
        </div>
      ))}
      <Text x={150} y={430} w={1670} size={34} weight={800} color={C.muted} align="left" style={fu(f, l(0, 0.5))}>spins on average</Text>
      <At x={150} y={470} tex={T`7=\dfrac{21}{3}`} size={56} style={fu(f, l(1, 0.5))} />
      <At x={760} y={472} tex={T`\dfrac12\cdot\dfrac{17}{3}+\dfrac12\cdot\dfrac{21}{3}=\dfrac{19}{3}`} size={50} style={fu(f, l(2, 0.72))} />
      <Stage>
        <g opacity={ease(f, l(1, 0.65), 12)}>
          <line x1={NX(0)} y1={NY} x2={NX(4)} y2={NY} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {range(5).map((k) => <line key={k} x1={NX(k)} y1={NY - 24} x2={NX(k)} y2={NY + 24} stroke={k === 2 && mid > 0.5 ? C.green : C.ink} strokeWidth={8} strokeLinecap="round" />)}
        </g>
      </Stage>
      <Mid cx={NX(0)} y={NY + 40} tex={T`\dfrac{17}{3}`} size={52} color={V} style={fu(f, l(1, 0.7))} />
      <Mid cx={NX(4)} y={NY + 40} tex={T`\dfrac{21}{3}`} size={52} color={G} style={fu(f, l(1, 0.8))} />
      <Text x={NX(2)} y={NY + 40} w={120} size={72} weight={900} color={RED} align="center" style={{ opacity: ease(f, l(1, 0.85), 8) * (1 - mid) }}>?</Text>
      <Mid cx={NX(2)} y={NY + 40} tex={T`\dfrac{19}{3}`} size={52} color={C.green} style={{ opacity: mid }} />
      <Answer x={1700} y={720} value="D" start={l(2, 0.93)} chime={CHIME} />
    </>
  );
};

// ---- solution 2 ----
const Chase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const grey = ease(f, l(0, 0.1), 14);
  const tray = ease(f, l(2, 0), 12);
  const fB = ease(f, l(2, 0.1), 14);
  const fC = ease(f, l(2, 0.75), 14);
  const tick = ease(f, l(3, 0.1), 8) * fadeTo(f, l(3, 0.5), 0, 8);
  const aLast = ease(f, l(3, 0.55), 10);
  const TX = 1350;
  const TY = 705;
  return (
    <>
      <Rule inline x={130} y={745} size={48} />
      <Stage>
        <Spinner cx={470} cy={440} R={250} cut={1} lit={[aLast, aLast, 1 - fB, 1 - fC]} grey={grey} />
        <Tray cx={TX} y={TY} s={100} fill={[{ p: 0 }, { p: fB }, { p: fC }]} o={tray} />
        {tick > 0 && (
          <g opacity={tick}>
            <circle cx={slotX(TX, 100, 0) + 42} cy={TY - 42} r={28} fill={C.green} />
            <path d={`M ${slotX(TX, 100, 0) + 31} ${TY - 42} l 9 10 l 16 -19`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Stage>
      <At x={1000} y={150} tex={T`\dfrac42=2`} size={66} style={fu(f, l(1, 0.35))} />
      <Text x={1230} y={190} w={620} size={36} weight={800} color={C.green} style={fu(f, l(1, 0.5))}>spins on average</Text>
      <At x={1000} y={335} tex={T`\dfrac41=4`} size={66} style={fu(f, l(2, 0.35))} />
      <At x={1000} y={500} tex={T`2+4=6`} size={80} color={C.green} style={fu(f, l(2, 0.7))} />
      <Text x={1430} y={522} w={440} size={36} weight={800} color={C.green} style={fu(f, l(2, 0.8))}>B and C both in</Text>
      <Lab cx={TX} y={620} w={500} size={34} weight={800} color={C.muted} style={{ opacity: tray }}>collected</Lab>
      <Lab cx={slotX(TX, 100, 0)} y={765} w={420} size={32} color={C.green} weight={800} style={{ opacity: tick }}>usually here already</Lab>
      <Lab cx={TX + 100} y={765} w={800} size={40} color={RED} weight={900} style={{ opacity: aLast }}>A last? <Tex tex={T`\tfrac42=2`} size={44} color={RED} /> more</Lab>
    </>
  );
};

const Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const RX = 1010;
  return (
    <>
      <Box x={70} y={95} w={880} h={310} col={V} />
      <Text x={100} y={108} w={800} size={38} weight={900} color={V} style={fu(f, l(0, 0.05))}>Step 1: the first spin is B or C</Text>
      <Box x={70} y={430} w={880} h={330} col={AM} style={{ opacity: ease(f, l(1, 0), 10) }} />
      <Text x={100} y={443} w={800} size={38} weight={900} color={AM} style={fu(f, l(1, 0.05))}>Step 2: say B is in</Text>
      <Stage>
        <Spinner cx={250} cy={275} R={100} cut={1} lit={[0, 0, 1, 1]} grey={ease(f, l(0, 0.15), 12)} o={ease(f, l(0, 0.1), 10)} lsz={36} />
        {['A', 'A', 'C'].map((L, i) => (
          <Tile key={i} cx={190 + i * 120} cy={610} s={80} L={L} o={ease(f, l(1, 0.15 + 0.12 * i), 10)} />
        ))}
        {f >= l(1, 0.5) && <rect x={190 + 240 - 50} y={610 - 50} width={100} height={100} rx={20} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, l(1, 0.5), 8)} />}
      </Stage>
      <At x={470} y={215} tex={T`\dfrac12`} size={72} color={V} style={fu(f, l(0, 0.5))} />
      <At x={620} y={530} tex={T`\dfrac13`} size={72} color={AM} style={fu(f, l(1, 0.6))} />
      <Text x={700} y={590} w={240} size={30} weight={800} color={C.muted} style={fu(f, l(1, 0.7))}>C before A</Text>
      <Text x={RX + 420} y={185} w={420} size={34} weight={800} color={C.muted} style={fu(f, l(2, 0.05))}>A is last</Text>
      <At x={RX} y={135} tex={T`\dfrac12\cdot\dfrac13=\dfrac16`} size={72} style={fu(f, l(2, 0.35))} />
      <At x={RX} y={335} tex={T`\dfrac16\cdot 2=\dfrac13`} size={72} style={fu(f, l(3, 0.4))} />
      <Text x={RX + 440} y={385} w={420} size={32} weight={800} color={C.muted} style={fu(f, l(3, 0.6))}>extra spins on average</Text>
      <At x={RX - 30} y={525} tex={T`6+\dfrac13=\dfrac{18}{3}+\dfrac13=\dfrac{19}{3}`} size={54} color={C.green} style={fu(f, l(4, 0.3))} />
      <Check x={RX} y={680} start={l(4, 0.7)}>same answer</Check>
      <CPill x={1450} y={745} color={V} style={fu(f, l(5, 0.2))}>one common thing, the rest rare</CPill>
    </>
  );
};

// ---- traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const wins = [
    { s: l(0, 0), e: l(2, 0), tag: '' },
    { s: l(2, 0), e: l(3, 0), tag: 'A 11/2' },
    { s: l(3, 0), e: l(4, 0), tag: 'B 17/3' },
    { s: l(4, 0), e: l(5, 0), tag: 'C 35/6' },
    { s: l(5, 0), e: 1e9, tag: 'E 13/2' },
  ];
  const vis = (i: number) => ease(f, wins[i].s, 8) * fadeTo(f, wins[i].e, 0, 8);
  const head = (letter: string, val: string) => (
    <div style={{ position: 'absolute', left: 150, top: 135, display: 'flex', alignItems: 'center', gap: 18, fontSize: 76, fontWeight: 900, color: RED }}>{letter} · <Tex tex={val} size={72} color={RED} /></div>
  );
  const vals = [T`\dfrac{11}{2}=5.5`, T`\dfrac{17}{3}\approx 5.67`, T`\dfrac{35}{6}\approx 5.83`];
  return (
    <>
      {wins.slice(1, 4).map((w, i) => (
        <div key={i} style={{ position: 'absolute', left: 420 + i * 270, top: 18, width: 240, height: 72, border: `5px solid ${RED}`, borderRadius: 20, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: RED, opacity: ease(f, w.e, 10) }}>{w.tag}</div>
      ))}
      <Box x={110} y={110} w={1700} h={730} col={RED} />
      {/* general check */}
      <div style={{ opacity: vis(0) }}>
        <At x={190} y={150} tex={T`2+4=6`} size={96} />
        <Text x={760} y={190} w={1000} size={48} weight={900} color={V} style={fu(f, l(0, 0.5))}>A can still come last: answer {'>'} 6</Text>
        {vals.map((v, i) => <At key={i} x={190} y={320 + i * 175} tex={v} size={56} style={fu(f, l(1, 0.1 + 0.2 * i))} />)}
        <Stage>{vals.map((_, i) => {
          const p = ease(f, l(1, 0.35 + 0.15 * i), 10);
          return p > 0 ? <line key={i} x1={170} y1={398 + i * 175} x2={170 + 640 * p} y2={398 + i * 175} stroke={RED} strokeWidth={9} strokeLinecap="round" /> : null;
        })}</Stage>
        <Text x={1050} y={540} w={700} size={52} weight={900} color={RED} style={fu(f, l(1, 0.5))}>all below 6</Text>
      </div>
      {/* A: equal sections */}
      <div style={{ opacity: vis(1) }}>
        {head('A', T`\tfrac{11}{2}`)}
        <Stage>
          <Spinner cx={430} cy={640} R={150} secs={E3} lsz={52} />
        </Stage>
        <At x={760} y={270} tex={T`1+\dfrac32+3=\dfrac{11}{2}`} size={72} style={fu(f, l(2, 0.5))} />
        <Text x={760} y={500} w={950} size={44} weight={800} color={C.muted} style={fu(f, l(2, 0.35))}>three equal sections: 3 lucky, then 2, then 1</Text>
        <Text x={760} y={590} w={950} size={46} weight={900} color={RED} style={fu(f, l(2, 0.7))}>but ours are not equal</Text>
      </div>
      {/* B: forgot A first */}
      <div style={{ opacity: vis(2) }}>
        {head('B', T`\tfrac{17}{3}`)}
        {[0, 1].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 190 + i * 800, top: 320, width: 700, height: 230, border: `6px solid ${i === 0 ? GR : V}`, borderRadius: 26, background: C.card, opacity: i === 0 ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: i === 0 ? GR : V, gap: 14 }}>
            {i === 0 ? <>A first: <Tex tex={T`7`} size={64} color={GR} /></> : <>B or C first: <Tex tex={T`\dfrac{17}{3}`} size={64} color={V} /></>}
          </div>
        ))}
        <Text x={540} y={580} w={700} size={52} weight={900} color={RED} align="center" style={fu(f, l(3, 0.5))}>forgotten!</Text>
        <Text x={1340} y={585} w={700} size={42} weight={800} color={C.muted} align="center" style={fu(f, l(3, 0.35))}>only this half</Text>
      </div>
      {/* C: forgot the first spin */}
      <div style={{ opacity: vis(3) }}>
        {head('C', T`\tfrac{35}{6}`)}
        <div style={{ position: 'absolute', left: 190, top: 290, width: 110, height: 110, border: `7px dashed ${RED}`, borderRadius: 24, ...fu(f, l(4, 0.1)) }} />
        <Text x={190} y={410} w={420} size={34} weight={800} color={RED} style={fu(f, l(4, 0.15))}>first spin forgotten</Text>
        <At x={340} y={290} tex={T`+\,2+4=6`} size={84} style={fu(f, l(4, 0.3))} />
        <At x={190} y={510} tex={T`\dfrac12\cdot 6+\dfrac12\cdot\dfrac{17}{3}=\dfrac{35}{6}`} size={64} style={fu(f, l(4, 0.65))} />
      </div>
      {/* E: A right after */}
      <div style={{ opacity: vis(4) }}>
        {head('E', T`\tfrac{13}{2}`)}
        <At x={190} y={265} tex={T`1+1+4=6`} size={76} style={fu(f, l(5, 0.15))} />
        <Text x={800} y={290} w={950} size={38} weight={800} color={C.muted} style={fu(f, l(5, 0.2))}>B or C first, then A at once, then the last</Text>
        <At x={190} y={390} tex={T`\dfrac12\cdot 7+\dfrac12\cdot 6=\dfrac{13}{2}`} size={64} style={fu(f, l(5, 0.6))} />
        <Stage>
          <Tile cx={300} cy={700} s={90} L="B" o={ease(f, l(6, 0.05), 8)} />
          <Tile cx={450} cy={700} s={90} L="B" o={ease(f, l(6, 0.3), 8)} />
          <Tile cx={600} cy={700} s={90} L="C" o={ease(f, l(6, 0.55), 8)} />
          <path d="M 360 700 l 30 0 m -10 -10 l 10 10 l -10 10 M 510 700 l 30 0 m -10 -10 l 10 10 l -10 10" stroke={GR} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, l(6, 0.3), 8)} />
        </Stage>
        <Text x={225} y={757} w={300} size={32} weight={800} color={RED} style={fu(f, l(6, 0.5))}>nothing new</Text>
        <Text x={560} y={757} w={500} size={32} weight={800} color={RED} style={fu(f, l(6, 0.7))}>A is still missing</Text>
      </div>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, l(0, 0.25), 12);
  const tray = ease(f, l(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Spinner cx={400} cy={430} R={240} secs={F5} lsz={74} o={a} />
        <Tray cx={1250} y={650} s={110} fill={[{ p: 0 }, { p: 0 }, { p: 0 }]} o={tray} />
      </Stage>
      <Text x={780} y={140} w={1050} size={54} weight={800} style={fu(f, l(0, 0.3))}>Five equal slices: three say <span style={{ color: G }}>A</span>, one says <span style={{ color: V }}>B</span>, one says <span style={{ color: AM }}>C</span>.</Text>
      <Text x={780} y={360} w={1050} size={54} weight={900} color={C.violet} style={fu(f, l(1, 0.1))}>Expected number of spins until all three letters have appeared?</Text>
      <Lab cx={1250} y={545} w={500} size={40} weight={800} color={C.muted} style={{ opacity: tray }}>collected</Lab>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const end = l(4, 0.93);
  const aLit = ease(f, l(3, 0.1), 12);
  return (
    <>
      <Sequence from={end} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Stage>
        <Spinner cx={245} cy={400} R={150} secs={F5} lsz={46} lit={[aLit, aLit, aLit, 1 - aLit, 1 - aLit]} grey={ease(f, l(1, 0.1), 12)} />
        {['A', 'A', 'A', 'C'].map((L, i) => (
          <Tile key={i} cx={1250 + i * 100} cy={500} s={70} L={L} o={ease(f, l(2, 0.45 + 0.08 * i), 8)} />
        ))}
        {f >= l(2, 0.7) && <rect x={1250 + 300 - 44} y={500 - 44} width={88} height={88} rx={18} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, l(2, 0.7), 8)} />}
      </Stage>
      <Text x={500} y={92} w={1350} size={42} weight={800} color={V} style={fu(f, l(0, 0.15))}>5 slices, so average wait = 5 ÷ lucky slices</Text>
      <At x={500} y={140} tex={T`\dfrac52+\dfrac51=\dfrac{15}{2}`} size={48} style={fu(f, l(1, 0.4))} />
      <Text x={1100} y={180} w={600} size={34} weight={800} color={C.green} style={fu(f, l(1, 0.6))}>spins on average</Text>
      <Text x={500} y={330} w={400} size={38} weight={800} color={C.muted} style={fu(f, l(2, 0.15))}>B or C first</Text>
      <At x={740} y={285} tex={T`\dfrac25`} size={48} style={fu(f, l(2, 0.25))} />
      <Text x={960} y={330} w={470} size={32} weight={800} color={C.muted} style={fu(f, l(2, 0.5))}>the other rare one beats A</Text>
      <At x={1450} y={285} tex={T`\dfrac14`} size={48} color={AM} style={fu(f, l(2, 0.75))} />
      <At x={500} y={430} tex={T`\dfrac25\cdot\dfrac14=\dfrac{1}{10}`} size={48} style={fu(f, l(2, 0.85))} />
      <At x={500} y={575} tex={T`\dfrac53`} size={48} style={fu(f, l(3, 0.15))} />
      <Text x={600} y={625} w={500} size={32} weight={800} color={C.muted} style={fu(f, l(3, 0.25))}>three lucky slices</Text>
      <At x={1000} y={575} tex={T`\dfrac{1}{10}\cdot\dfrac53=\dfrac16`} size={48} style={fu(f, l(3, 0.5))} />
      <At x={190} y={720} tex={T`\dfrac{15}{2}+\dfrac16=\dfrac{45}{6}+\dfrac16=\dfrac{46}{6}`} size={46} style={fu(f, l(4, 0.15))} />
      <At x={900} y={720} tex={T`=\dfrac{23}{3}`} size={50} color={C.green} style={fu(f, l(4, 0.6))} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ts = [0.15, 0.45, 0.8];
  const fills = ts.map((t) => ease(f, l(0, t), 14));
  const need = (txt: string, a: number, b: number, col = C.muted) => (
    <Lab cx={960} y={445} w={900} size={56} color={col} style={{ opacity: ease(f, a, 8) * fadeTo(f, b, 0, 8) }}>{txt}</Lab>
  );
  const fromA: [number, number] = [960, 150];
  return (
    <>
      <Text x={960} y={70} w={1700} size={68} weight={900} align="center" style={fadeUp(f, l(0, 0.02))}>Break the wait into stages</Text>
      <Stage>
        <Tray cx={960} y={300} s={140} fill={[{ p: fills[0], from: fromA }, { p: fills[1] }, { p: fills[2] }]} />
        <g opacity={ease(f, l(0, 0.45), 10) * fadeTo(f, l(1, 0), 0, 8)}>
          <Tile cx={1400} cy={300} s={90} L="C" o={0.45} />
          <text x={1295} y={305} fontFamily={NUNITO} fontWeight={800} fontSize={38} fill={C.muted} textAnchor="middle" dominantBaseline="central">or</text>
        </g>
      </Stage>
      {need('3 letters still needed', 4, l(0, ts[0]))}
      {need('2 still needed: B or C comes next', l(0, ts[0]), l(0, ts[1]) + 20)}
      {need('1 still needed', l(0, ts[1]) + 20, l(0, ts[2]))}
      {need('all collected: stop!', l(0, ts[2]), l(1, 0), C.green)}
      <Mid cx={960} y={500} tex={T`\dfrac12\cdot 7+\dfrac12\cdot\dfrac{17}{3}=\dfrac{19}{3}`} size={84} style={fu(f, l(1, 0.2))} />
      <Lab cx={960} y={740} w={1500} size={50} color={V} style={fu(f, l(1, 0.55))}>a case that happens more often counts more</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-wait': Wait,
  'sol1-a-first': AFirst,
  'sol1-b-first': BFirst,
  'sol1-add': Add,
  'sol2-chase': Chase,
  'sol2-last': Last,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lopsided spinner, arrow at 135 degrees. No 11/2, no 19/3, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['All 3', <span key="h" style={{ color: RED, whiteSpace: 'nowrap' }}>letters?</span>]}>
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      <Spinner cx={320} cy={320} R={300} arrow={135} lsz={110} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
