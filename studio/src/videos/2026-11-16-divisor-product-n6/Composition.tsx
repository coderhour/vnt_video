import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-16-divisor-product-n6';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const GREEN = '#08a06f'; // pair arcs and their labels (a shade darker than brand green, for text)
const AMB = C.amber;
const P2 = C.blue;
const P3 = C.violet;
const P5 = C.amber;
const cl = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const red = (s: string) => cl(C.red, s);
const W = (a: number, b: number, f: number, d = 12) => ease(f, a, d) * (1 - ease(f, b, d)); // fade in at a, out at b

// ---------- small building blocks ----------
const Card: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, o = 1, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; w?: number; color?: string; size?: number; start: number; o?: number; children: React.ReactNode }> = ({ x, y, w, color = C.violet, size = 42, start, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; o?: number; strike?: boolean }> = ({ x, y, tex, size = 56, color = INK, start, o = 1, strike }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o, textDecoration: strike ? 'line-through' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; o?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w, size = 48, color = INK, start, o = 1, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      {children}
    </div>
  );
};

const CHOICES = [36, 48, 60, 72, 96];

/** The five choice chips in one row. `lit(i)` = frame chip i lights up; `ring(i)` = outline colour. */
const ChoiceRow: React.FC<{ x: number; y: number; show: number; lit?: (i: number) => number; ring?: (i: number) => string | undefined; ringAt?: number; size?: number }> = ({ x, y, show, lit, ring, ringAt = 0, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, show) }}>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 1;
        const rc = ring?.(i);
        const rp = rc ? ease(f, ringAt, 10) : 0;
        return (
          <div key={i} style={{ boxSizing: 'border-box', background: C.card, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, border: `6px solid ${rc && rp > 0.05 ? rc : lit && on > 0.5 ? C.primary : 'transparent'}`, opacity: 0.45 + 0.55 * on, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 38, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The question text with highlight sweeps `m` = [smallest, n > 1, product…, n^6] start frames. */
const QText: React.FC<{ m?: number[]; size: number }> = ({ m, size }) => {
  const g = (i: number) => (m ? m[i] : 1e9);
  return (
    <>
      What is the <Mark on={g(0)}>smallest</Mark> positive integer <Mark on={g(1)}>n &gt; 1</Mark> for which the <Mark on={g(2)}>product of all the positive divisors</Mark> of n is equal to{' '}
      <Mark on={g(3)}>
        <Tex tex="n^6" size={size * 1.1} />
      </Mark>
      ?
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- divisor chips and pairing arcs (SVG, inside <Stage>) ----------
const DChip: React.FC<{ cx: number; cy: number; d: number; label: string | number; start: number; font?: number; stroke?: string; fill?: string; o?: number }> = ({ cx, cy, d, label, start, font = 52, stroke = '#b9c0d0', fill = '#fff', o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <g opacity={p * o} transform={`translate(0 ${(1 - p) * 14})`}>
      <circle cx={cx} cy={cy} r={d / 2} fill={fill} stroke={stroke} strokeWidth={5} />
      <text x={cx} y={cy + font * 0.35} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={font} fill={INK}>
        {label}
      </text>
    </g>
  );
};

/** Arc over a row of chips, from x1 to x2, peaking `ph` px above `top`. Draws itself from `start`. */
const Arc: React.FC<{ x1: number; x2: number; top: number; ph: number; start: number; label?: string; size?: number; color?: string; w?: number; pulse?: number; dur?: number }> = ({ x1, x2, top, ph, start, label, size = 46, color = C.primary, w = 8, pulse = 0, dur = 16 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const H = (ph * 4) / 3;
  return (
    <g>
      <path d={`M ${x1} ${top} C ${x1} ${top - H}, ${x2} ${top - H}, ${x2} ${top}`} fill="none" stroke={color} strokeWidth={w + pulse * 5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {label && (
        <text x={(x1 + x2) / 2} y={top - ph - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color === C.primary ? GREEN : color} opacity={ease(f, start + dur - 4, 10)}>
          {label}
        </text>
      )}
    </g>
  );
};

const pulseAt = (f: number, a: number, b: number) => (f >= a && f < b ? Math.max(0, Math.sin(((f - a) / 20) * Math.PI)) : 0);

/** Marks that a count is right or wrong: coloured circle with the count, plus a tick or cross. */
const CountBadge: React.FC<{ cx: number; cy: number; value: number; ok: boolean; start: number }> = ({ cx, cy, value, ok, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const col = ok ? C.green : C.red;
  return (
    <g opacity={p} transform={`translate(${(1 - p) * -16} 0)`}>
      <circle cx={cx} cy={cy} r={46} fill={col} />
      <text x={cx} y={cy + 17} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">
        {value}
      </text>
      {ok ? <path d={`M${cx + 66} ${cy + 2} l16 18 l32 -38`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M${cx + 66} ${cy - 18} l38 38 M${cx + 104} ${cy - 18} l-38 38`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" />}
    </g>
  );
};

// ---------- the key card (pairs -> 12 divisors) ----------
const KeyCard: React.FC<{ x: number; y: number; w: number; start: number; size: number; a?: number; b?: number; c?: number }> = ({ x, y, w, start, size, a = start, b = start, c = start }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} color={C.primary} style={{ padding: '14px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.4, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
        <span style={{ opacity: ease(f, a, 10) }}>
          <Tex tex="n^6" size={size * 1.2} />
        </span>
        <span style={{ opacity: ease(f, b, 10) }}>
          <Tex tex="\Rightarrow" size={size * 1.1} />
        </span>
        <span style={{ opacity: ease(f, b, 10) }}>6 pairs</span>
        <span style={{ opacity: ease(f, c, 10) }}>
          <Tex tex="\Rightarrow" size={size * 1.1} />
        </span>
        <span style={{ opacity: ease(f, c, 10), color: GREEN }}>12 divisors</span>
      </div>
    </Card>
  );
};

// ---------- intro ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; m?: number[]; o?: number }> = ({ x, y, w, size, start = -20, m, o }) => (
  <Card x={x} y={y} w={w} start={start} o={o} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
    <QText m={m} size={size} />
  </Card>
);

const HookPanel: React.FC<{ scene: Scene; fadeOut?: number; live?: boolean }> = ({ scene, fadeOut = 0, live = true }) => {
  const f = useCurrentFrame();
  const tCheck = live ? at(scene, 0, 0.18) : -30;
  const tStamp = live ? at(scene, 0, 0.62) : -30;
  const stamp = ease(f, tStamp, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, fadeOut, 14) }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <circle cx={330} cy={650} r={118} fill="#fff" stroke={P3} strokeWidth={8} />
        <text x={330} y={690} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={120} fill={INK}>
          72
        </text>
      </svg>
      <TexAt x={600} y={590} tex={`\\text{product of divisors of } 72 = 72^6`} size={58} start={tCheck} />
      <Tag x={600} y={700} color={C.green} size={46} start={tCheck + 10}>
        ✓ works
      </Tag>
      <div style={{ position: 'absolute', left: 330 - 230, top: 650 - 56, width: 460, height: 112, boxSizing: 'border-box', border: `9px solid ${C.red}`, borderRadius: 18, background: 'rgba(255,255,255,0.85)', color: C.red, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(-10deg) scale(${1.4 - 0.4 * stamp})`, opacity: stamp }}>
        wrong answer
      </div>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={130} y={140} w={1660} size={48} />
      <ChoiceRow x={130} y={355} show={-20} ring={(i) => (i === 3 ? C.red : undefined)} ringAt={at(scene, 0, 0.62)} />
      <HookPanel scene={scene} fadeOut={1e6} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={130} y={140} w={1660} size={48} m={[at(scene, 3, 0.2), at(scene, 1, 0.4), at(scene, 2, 0.15), at(scene, 3, 0.55)]} />
    <ChoiceRow x={130} y={355} show={-20} lit={(i) => at(scene, 4, 0.08 + i * 0.17)} />
    <HookPanel scene={scene} fadeOut={0} live={false} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const old = 1 - ease(f, at(scene, 1, 0.8), 14);
  const tag = at(scene, 0, 0.3);
  return (
    <Bg>
      <QCard x={130} y={125} w={1660} size={36} start={-20} m={[at(scene, 1, 0.97), 1e9, 1e9, 1e9]} />
      <div style={{ position: 'absolute', inset: 0, opacity: old }}>
        <Stage>
          <DChip cx={250} cy={470} d={130} label={10} start={at(scene, 0, 0.3)} font={64} stroke={P3} />
          {[1, 2, 5, 10].map((v, i) => (
            <DChip key={v} cx={560 + i * 190} cy={470} d={110} label={v} start={at(scene, 0, 0.55 + i * 0.1)} font={52} />
          ))}
        </Stage>
        <Tag x={430} y={330} color={P3} size={40} start={tag}>
          divides with no remainder
        </Tag>
        <TexAt x={190} y={570} tex={`1 \\times 2 \\times 5 \\times 10 = 100 = 10^2`} size={64} start={at(scene, 1, 0.35)} />
        <TexAt x={190} y={680} tex={`\\text{not } ${red('\\cancel{10^6}')}`} size={64} start={at(scene, 1, 0.75)} />
      </div>
      <Card x={250} y={430} w={1420} start={at(scene, 1, 0.88)} color={C.primary} style={{ textAlign: 'center', padding: '30px 30px' }}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>
          Find the <Mark on={at(scene, 1, 0.97)}>smallest</Mark> n with
        </div>
        <div style={{ marginTop: 6 }}>
          <Tex tex={`\\text{product of divisors} = n^6`} size={72} />
        </div>
      </Card>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={110} y={150} w={1040} size={46} start={-20} />
    <ChoiceRow x={110} y={560} show={-20} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={110} y={200} w={1040} start={-20} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 34px' }}>
      What&apos;s the smallest n &gt; 1 whose divisors multiply to <Tex tex="n^4" size={62} />?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: pair up ----------
const X12 = (i: number) => 305 + i * 270;
const CY12 = 520;
const TOP12 = CY12 - 46 - 6;
const ph12 = (a: number, b: number) => 50 + 0.17 * (X12(b) - X12(a));

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = pulseAt(f, at(scene, 4, 0.5), at(scene, 5, 0));
  const vals = [1, 2, 3, 4, 6, 12];
  const l6 = at(scene, 5, 0);
  const l7 = at(scene, 6, 0);
  const noteO = W(at(scene, 5, 0.1), l7, f);
  return (
    <Bg>
      <Words x={960} y={170} w={1200} size={84} weight={900} align="center" start={at(scene, 0, 0.25)} o={1 - ease(f, at(scene, 1, 0), 10)}>
        Pair them up!
      </Words>
      <Stage>
        {vals.map((v, i) => (
          <DChip key={v} cx={X12(i)} cy={CY12} d={92} label={v} start={at(scene, 1, 0.5 + i * 0.07)} font={46} />
        ))}
        <Arc x1={X12(0)} x2={X12(5)} top={TOP12} ph={ph12(0, 5)} start={at(scene, 2, 0.45)} label="1 × 12 = 12" pulse={pul} />
        <Arc x1={X12(1)} x2={X12(4)} top={TOP12} ph={ph12(1, 4)} start={at(scene, 3, 0.1)} label="2 × 6 = 12" pulse={pul} />
        <Arc x1={X12(2)} x2={X12(3)} top={TOP12} ph={ph12(2, 3)} start={at(scene, 3, 0.55)} label="3 × 4 = 12" pulse={pul} />
      </Stage>
      {/* L5 rule card */}
      <Card x={230} y={665} w={1460} start={at(scene, 4, 0.3)} o={1 - ease(f, l6, 10)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50, padding: '12px 24px', whiteSpace: 'nowrap' }}>
        <Tex tex={`12 \\div 2 = 6`} size={56} />
        <Tex tex={`12 \\div 3 = 4`} size={56} />
        <span style={{ fontSize: 40, fontWeight: 800, color: GREEN }}>divide by a divisor, get its partner</span>
      </Card>
      {/* L6 counting */}
      <TexAt x={230} y={655} tex={`1\\cdot2\\cdot3\\cdot4\\cdot6\\cdot12 = 12 \\times 12 \\times 12 = 12^3`} size={58} start={at(scene, 5, 0.4)} o={1 - ease(f, l7, 10)} />
      <Tag x={230} y={745} color={C.primary} size={42} start={l6 + 6} o={1 - ease(f, l7, 10)}>
        6 divisors → 3 pairs
      </Tag>
      {/* L7 key card, L8 warning */}
      <KeyCard x={210} y={680} w={1500} start={l7 + 4} size={54} a={at(scene, 6, 0.1)} b={at(scene, 6, 0.4)} c={at(scene, 6, 0.65)} />
      <div style={{ display: 'none' }}>{noteO}</div>
    </Bg>
  );
};

// ---------- sol1-check ----------
const CX = (i: number) => 360 + i * 118;
const ROWS = [
  { n: 36, vals: [1, 2, 3, 4, 6, 9, 12, 18, 36], cy: 320, line: 0 },
  { n: 48, vals: [1, 2, 3, 4, 6, 8, 12, 16, 24, 48], cy: 490, line: 1 },
  { n: 60, vals: [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60], cy: 660, line: 2 },
];

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 3, 0);
  const l6 = at(scene, 4, 0.7);
  const fadeOld = 1 - ease(f, at(scene, 3, 0.05), 14);
  const win = ease(f, l6 - 10, 12);
  return (
    <Bg>
      <Words x={120} y={150} size={44} start={-20}>
        List the divisors, smallest choice first
      </Words>
      <KeyCard x={1250} y={125} w={620} start={-20} size={34} />
      <Stage>
        {ROWS.map((r, ri) => {
          const o = ri < 2 ? fadeOld : 1;
          const last = r.vals.length - 1;
          const isWin = ri === 2;
          return (
            <g key={r.n} opacity={o}>
              <DChipLabel n={r.n} cy={r.cy} start={at(scene, r.line, 0.02)} />
              {r.vals.map((v, i) => (
                <DChip key={v} cx={CX(i)} cy={r.cy} d={92} label={v} font={46} start={at(scene, r.line, 0.18 + (0.62 * i) / r.vals.length)} stroke={isWin && win > 0.5 ? C.green : '#b9c0d0'} fill={isWin && win > 0.5 ? 'rgba(33,196,93,0.12)' : '#fff'} />
              ))}
              {ri === 0 && <CountBadge cx={CX(last) + 110} cy={r.cy} value={9} ok={false} start={at(scene, 0, 0.82)} />}
              {ri === 1 && <CountBadge cx={CX(last) + 110} cy={r.cy} value={10} ok={false} start={at(scene, 1, 0.86)} />}
              {ri === 2 && <CountBadge cx={CX(last) + 110} cy={r.cy} value={12} ok start={l5 + 14} />}
            </g>
          );
        })}
        {range(6).map((i) => {
          const a = CX(i);
          const b = CX(11 - i);
          return <Arc key={i} x1={a} x2={b} top={660 - 46 - 6} ph={28 + 0.09 * (b - a)} start={at(scene, 3, 0.5 + i * 0.08)} w={6} dur={14} />;
        })}
      </Stage>
      <TexAt x={350} y={745} tex={`\\text{product} = 60^6`} size={58} start={at(scene, 3, 0.82)} />
      {win > 0 && <Confetti x={1660} y={790} start={l6 - 4} seed={7} />}
      <AnswerC x={1660} y={786} start={l6 - 4} />
      <Card x={840} y={745} w={600} start={at(scene, 5, 0.3)} color={C.violet} style={{ padding: '10px 26px' }}>
        <div style={{ fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>below 60? → Solution 2</div>
      </Card>
    </Bg>
  );
};

const DChipLabel: React.FC<{ n: number; cy: number; start: number }> = ({ n, cy, start }) => {
  const f = useCurrentFrame();
  return (
    <text x={118} y={cy + 20} fontFamily={NUNITO} fontWeight={900} fontSize={62} fill={INK} opacity={ease(f, start, 10)}>
      {n}:
    </text>
  );
};

const AnswerC: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x - 170, top: y - 52, width: 340, height: 104, borderRadius: 34, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: `scale(${0.7 + 0.3 * p})`, opacity: p, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          C · 60
        </div>
      )}
    </>
  );
};

// ---------- Solution 2: recipe ----------
const OptBox: React.FC<{ x: number; y: number; w: number; color: string; title: React.ReactNode; opts: string[]; start: number; ways: string; waysAt: number }> = ({ x, y, w, color, title, opts, start, ways, waysAt }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} color={color} style={{ padding: '16px 22px' }}>
      <div style={{ fontSize: 44, fontWeight: 900, color, textAlign: 'center', whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 14 }}>
        {opts.map((o, i) => (
          <div key={o} style={{ fontSize: 42, fontWeight: 800, border: `4px solid ${color}`, borderRadius: 16, padding: '4px 18px', opacity: ease(f, start + 10 + i * 8, 8) }}>
            {o}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 44, fontWeight: 900, color, textAlign: 'center', marginTop: 12, opacity: ease(f, waysAt, 10) }}>{ways}</div>
    </Card>
  );
};

const RuleCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1190} y={125} w={680} start={start} color={C.violet} style={{ padding: '14px 24px' }}>
    <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.25, textAlign: 'center' }}>
      for each prime:
      <br />
      <span style={{ color: C.violet }}>(times it appears + 1)</span>,
      <br />
      then multiply
    </div>
  </Card>
);

const Sol2Recipe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 0, 0.5);
  return (
    <Bg>
      <TexAt x={130} y={170} tex={`60 = ${cl(P2, '2')} \\times ${cl(P2, '2')} \\times ${cl(P3, '3')} \\times ${cl(P5, '5')}`} size={74} start={at(scene, 0, 0.3)} />
      <TexAt x={130} y={290} tex={`60 = ${cl(P2, '2^2')} \\cdot ${cl(P3, '3')} \\cdot ${cl(P5, '5')}`} size={74} start={t1 + 20} />
      <OptBox x={130} y={450} w={560} color={P2} title="how many 2s?" opts={['none', 'one', 'two']} start={at(scene, 1, 0.15)} ways="3 ways" waysAt={at(scene, 1, 0.75)} />
      <OptBox x={720} y={450} w={410} color={P3} title="how many 3s?" opts={['none', 'one']} start={at(scene, 2, 0.05)} ways="2 ways" waysAt={at(scene, 2, 0.45)} />
      <OptBox x={1160} y={450} w={410} color={P5} title="how many 5s?" opts={['none', 'one']} start={at(scene, 2, 0.55)} ways="2 ways" waysAt={at(scene, 2, 0.85)} />
      <TexAt x={130} y={725} tex={`3 \\times 2 \\times 2 = 12`} size={68} start={at(scene, 3, 0.05)} />
      <Tag x={750} y={735} color={C.green} size={44} start={at(scene, 3, 0.5)}>
        ✓ matches the list
      </Tag>
      <RuleCard start={at(scene, 4, 0.1)} />
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- sol2-shapes ----------
const STRIP_Y = [300, 408, 516, 624];
const STRIPS = [
  { label: '12', tex: `${cl(P2, '2^{11}')} = 2048`, line: 1 },
  { label: '6 × 2', tex: `${cl(P2, '2^5')} \\cdot ${cl(P3, '3')} = 32 \\times 3 = 96`, line: 2 },
  { label: '4 × 3', tex: `${cl(P2, '2^3')} \\cdot ${cl(P3, '3^2')} = 8 \\times 9 = 72`, line: 3 },
  { label: '3 × 2 × 2', tex: `${cl(P2, '2^2')} \\cdot ${cl(P3, '3')} \\cdot ${cl(P5, '5')} = 4 \\times 3 \\times 5 = 60`, line: 4 },
];

const Sol2Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = at(scene, 6, 0.05);
  const l8 = at(scene, 7, 0);
  const sideO = 1 - ease(f, l7, 10);
  return (
    <Bg>
      <Words x={120} y={165} size={48} start={at(scene, 0, 0.5)}>
        ways to split 12
      </Words>
      <RuleCard start={-20} />
      {STRIPS.map((s, i) => {
        const win = i === 3 ? ease(f, l7, 14) : 0;
        const dim = i === 3 ? 1 : 1 - 0.65 * ease(f, l7, 14);
        return (
          <div key={s.label} style={{ opacity: dim }}>
            <Card x={120} y={STRIP_Y[i]} w={330} start={at(scene, 0, 0.55 + i * 0.1)} color={win > 0.3 ? C.green : undefined} style={{ height: 92, padding: '0 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, boxShadow: win > 0.3 ? '0 0 0 10px rgba(33,196,93,0.25)' : undefined }}>
              {s.label}
            </Card>
            <TexAt x={500} y={STRIP_Y[i] + 4} tex={s.tex} size={54} start={at(scene, s.line, 0.35)} />
          </div>
        );
      })}
      <Tag x={1000} y={STRIP_Y[0] + 12} color={C.red} size={42} start={at(scene, 1, 0.75)}>
        huge!
      </Tag>
      {/* L6: swapping the powers */}
      <div style={{ opacity: sideO }}>
        <TexAt x={130} y={738} tex={`${cl(P3, '3^3')} \\cdot ${cl(P2, '2^2')} = 27 \\times 4 = ${red('108 > 72')}`} size={56} start={at(scene, 5, 0.55)} />
        <Tag x={1010} y={748} color={P2} size={38} start={at(scene, 5, 0.1)}>
          biggest power on 2
        </Tag>
      </div>
      {/* L7: sort */}
      <TexAt x={130} y={738} tex={`60 < 72 < 96 < 2048`} size={62} start={l7 + 6} o={1 - ease(f, l8, 10)} />
      <Tag x={1030} y={750} color={C.green} size={48} start={l7 + 18} o={1 - ease(f, l8, 10)}>
        smallest: C
      </Tag>
      {/* L8: when? */}
      <Card x={560} y={735} w={720} start={l8 + 6} color={C.violet} style={{ textAlign: 'center', padding: '12px 24px' }}>
        <div style={{ fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>answer too big to list</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; n: number; start: number; children: React.ReactNode; o?: number }> = ({ x, y, w, h, letter, n, start, children, o = 1 }) => (
  <Card x={x} y={y} w={w} start={start} color={C.red} o={o} style={{ height: h, padding: '14px 28px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 900 }}>
      <span style={{ background: C.red, color: '#fff', borderRadius: 14, padding: '0 16px' }}>{letter}</span>
      {n}
    </div>
    {children}
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = at(scene, 6, 0);
  const dimmed = 1 - 0.88 * ease(f, l7, 14);
  const t36 = (i: number) => CX36(i);
  return (
    <Bg>
      <TrapCard x={100} y={135} w={870} h={325} letter="D" n={72} start={at(scene, 0, 0.05)} o={dimmed}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 4 }}>
          <Tex tex={`12 \\text{ divisors} \\to 72^6`} size={54} />
          <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>✓ works</span>
        </div>
        <div style={{ opacity: ease(f, at(scene, 1, 0.3), 12), marginTop: 8 }}>
          <div style={{ fontSize: 40, fontWeight: 800 }}>
            4 × 3 split only, missed <span style={{ color: C.red }}>3 × 2 × 2</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 4, opacity: ease(f, at(scene, 1, 0.7), 12) }}>
            <Tex tex={`72 > 60`} size={50} color={C.red} />
            <span style={{ color: C.red, fontSize: 40, fontWeight: 900 }}>✗ not smallest</span>
          </div>
        </div>
      </TrapCard>
      <TrapCard x={990} y={135} w={830} h={325} letter="E" n={96} start={at(scene, 2, 0.05)} o={dimmed}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 4 }}>
          <Tex tex={`12 \\text{ divisors} \\to 96^6`} size={54} />
          <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 900 }}>✓ works</span>
        </div>
        <div style={{ opacity: ease(f, at(scene, 2, 0.45), 12), marginTop: 8 }}>
          <div style={{ fontSize: 40, fontWeight: 800 }}>6 × 2 split</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 4 }}>
            <Tex tex={`96 > 72 > 60`} size={50} color={C.red} />
            <span style={{ color: C.red, fontSize: 40, fontWeight: 900 }}>✗</span>
          </div>
        </div>
      </TrapCard>
      <TrapCard x={100} y={480} w={600} h={372} letter="B" n={48} start={at(scene, 3, 0.05)} o={dimmed}>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 10, opacity: ease(f, at(scene, 3, 0.2), 12) }}>10 divisors → 5 pairs</div>
        <div style={{ marginTop: 8, opacity: ease(f, at(scene, 3, 0.5), 12) }}>
          <Tex tex={`48^5`} size={72} />
        </div>
        <div style={{ marginTop: 10, opacity: ease(f, at(scene, 3, 0.72), 12) }}>
          <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 42, fontWeight: 900 }}>one pair short</span>
        </div>
      </TrapCard>
      <TrapCard x={730} y={480} w={1090} h={372} letter="A" n={36} start={at(scene, 4, 0.05)} o={dimmed}>
        <div />
      </TrapCard>
      <div style={{ position: 'absolute', inset: 0, opacity: dimmed }}>
        <Stage>
          {[1, 2, 3, 4, 6, 9, 12, 18, 36].map((v, i) => (
            <DChip key={v} cx={t36(i)} cy={665} d={80} label={v} font={42} start={at(scene, 4, 0.3 + i * 0.04)} stroke={v === 6 ? AMB : '#b9c0d0'} fill={v === 6 ? 'rgba(245,159,10,0.18)' : '#fff'} />
          ))}
          {/* self-loop on the middle 6 */}
          <path d={`M ${t36(4) - 16} ${665 - 40} C ${t36(4) - 70} ${665 - 118}, ${t36(4) + 70} ${665 - 118}, ${t36(4) + 16} ${665 - 40}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, at(scene, 4, 0.6), 14)} />
          {[0, 1, 2, 3].map((i) => (
            <Arc key={i} x1={t36(i)} x2={t36(8 - i)} top={665 - 46} ph={40 + [30, 20, 10, 0][i]} start={at(scene, 5, 0.25 + i * 0.12)} w={6} dur={12} />
          ))}
          <text x={t36(4)} y={665 + 78} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={42} fill={AMB} opacity={ease(f, at(scene, 4, 0.75), 12)}>
            6 × 6 = 36
          </text>
        </Stage>
        <TexAt x={850} y={762} tex={`36^4 \\times 6 \\;\\neq\\; ${red('\\cancel{36^6}')}`} size={54} start={at(scene, 5, 0.6)} />
      </div>
      <Card x={290} y={365} w={1340} start={l7 + 6} color={C.violet} style={{ textAlign: 'center', padding: '30px 34px' }}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.25 }}>
          Smallest? One that works isn&apos;t enough.
          <br />
          <span style={{ color: C.violet }}>Try every split!</span>
        </div>
      </Card>
    </Bg>
  );
};
const CX36 = (i: number) => 830 + i * 110;

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={190} y={330} w={1540} start={at(scene, 0, 0.05)} color={C.violet} style={{ whiteSpace: 'nowrap', fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '34px 40px' }}>
      Smallest n &gt; 1 whose divisors multiply to <Tex tex="n^4" size={74} />?
    </Card>
  </Bg>
);

// ---------- variant-answer ----------
const SplitCard: React.FC<{ x: number; y: number; w: number; label: string; start: number; color?: string; children?: React.ReactNode; o?: number }> = ({ x, y, w, label, start, color, children, o = 1 }) => (
  <Card x={x} y={y} w={w} start={start} color={color} o={o} style={{ height: 250, textAlign: 'center', boxShadow: color === C.green ? '0 0 0 10px rgba(33,196,93,0.25)' : undefined }}>
    <div style={{ fontSize: 66, fontWeight: 900 }}>{label}</div>
    <div style={{ marginTop: 14 }}>{children}</div>
  </Card>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 4, 0.78);
  const win = ease(f, l5, 12);
  return (
    <Bg>
      <div>
        <KeyRow start={at(scene, 0, 0.15)} a={at(scene, 0, 0.15)} b={at(scene, 0, 0.4)} c={at(scene, 0, 0.7)} />
        <SplitCard x={130} y={330} w={520} label="8" start={at(scene, 1, 0.2)} />
        <SplitCard x={700} y={330} w={520} label="4 × 2" start={at(scene, 1, 0.45)} color={win > 0.3 ? C.green : undefined} />
        <SplitCard x={1270} y={330} w={520} label="2 × 2 × 2" start={at(scene, 1, 0.7)} />
        <TexAt x={190} y={470} tex={`${cl(P2, '2^7')} = 128`} size={60} start={at(scene, 2, 0.35)} o={dimOf(win, 0)} />
        <TexAt x={745} y={470} tex={`${cl(P2, '2^3')} \\cdot ${cl(P3, '3')} = 24`} size={60} start={at(scene, 2, 0.8)} />
        <TexAt x={1305} y={470} tex={`2 \\cdot 3 \\cdot 5 = 30`} size={60} start={at(scene, 3, 0.4)} o={dimOf(win, 0)} />
        <Tag x={1190} y={625} w={640} color={C.amber} size={38} start={l5 + 6}>
          3 primes: not smallest this time
        </Tag>
        {win > 0.4 && (
          <div style={{ position: 'absolute', left: 1130, top: 345, width: 70, height: 70, borderRadius: 35, background: C.green, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win }}>
            ✓
          </div>
        )}
      </div>
      <Sequence from={l5} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </Bg>
  );
};
const dimOf = (win: number, _: number) => 1 - 0.5 * win;

const KeyRow: React.FC<{ start: number; a: number; b: number; c: number }> = ({ start, a, b, c }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 130, top: 150, display: 'flex', alignItems: 'center', gap: 28, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex="n^4" size={80} />
      <span style={{ opacity: ease(f, b, 10) }}>
        <Tex tex="\Rightarrow" size={70} />
      </span>
      <span style={{ opacity: ease(f, b, 10) }}>4 pairs</span>
      <span style={{ opacity: ease(f, c, 10) }}>
        <Tex tex="\Rightarrow" size={70} />
      </span>
      <span style={{ opacity: ease(f, c, 10), color: GREEN }}>8 divisors</span>
      <span style={{ display: 'none' }}>{a}</span>
    </div>
  );
};

// ---------- recap ----------
const MiniPairs: React.FC = () => (
  <svg width={250} height={170} viewBox="0 0 250 170">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={22 + i * 41} cy={130} r={16} fill="#fff" stroke="#b9c0d0" strokeWidth={4} />
    ))}
    {[
      [0, 5, 100],
      [1, 4, 70],
      [2, 3, 40],
    ].map(([a, b, h]) => (
      <path key={a} d={`M ${22 + a * 41} 112 C ${22 + a * 41} ${112 - h * 1.33}, ${22 + b * 41} ${112 - h * 1.33}, ${22 + b * 41} 112`} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 40, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 250, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={160} start={at(scene, 0, 0.1)} icon={<MiniPairs />}>
      Divisors pair up: each pair = n
    </RecapRow>
    <RecapRow y={385} start={at(scene, 1, 0.1)} icon={<Tex tex="n^6" size={84} />}>
      <Tex tex="\Rightarrow" size={56} /> 6 pairs <Tex tex="\Rightarrow" size={56} /> <span style={{ color: GREEN }}>12 divisors</span>
    </RecapRow>
    <RecapRow y={610} start={at(scene, 1, 0.55)} icon={<Tex tex="12" size={90} />}>
      Try every split of 12
    </RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Sol1Pairs,
  'sol1-check': Sol1Check,
  'sol2-recipe': Sol2Recipe,
  'sol2-shapes': Sol2Shapes,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the six divisors of 12 with three pairing arcs (no 60, no answer) ----------
export const Thumb: React.FC = () => {
  const x = (i: number) => 70 + i * 104;
  const top = 430 - 42 - 4;
  const arcs: [number, number, number][] = [
    [0, 5, 300],
    [1, 4, 215],
    [2, 3, 130],
  ];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: C.red }}>72</span> works.</span>, 'Still', 'wrong?']}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Tex tex={`\\text{product} = n^6\\,?`} size={64} />
        <svg viewBox="0 0 640 480" style={{ width: 640, height: 480 }}>
          {arcs.map(([a, b, h]) => (
            <g key={a}>
              <path d={`M ${x(a)} ${top} C ${x(a)} ${top - h * 1.333}, ${x(b)} ${top - h * 1.333}, ${x(b)} ${top}`} fill="none" stroke={C.primary} strokeWidth={10} strokeLinecap="round" />
              <text x={(x(a) + x(b)) / 2} y={top - h - 12} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={GREEN}>
                = 12
              </text>
            </g>
          ))}
          {[1, 2, 3, 4, 6, 12].map((v, i) => (
            <g key={v}>
              <circle cx={x(i)} cy={430} r={42} fill="#fff" stroke="#b9c0d0" strokeWidth={5} />
              <text x={x(i)} y={430 + 16} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={INK}>
                {v}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </ThumbFrame>
  );
};

