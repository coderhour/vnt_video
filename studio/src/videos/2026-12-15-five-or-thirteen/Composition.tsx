import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-12-15-five-or-thirteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // multiples of 5
const V = C.violet; // multiples of 13
const R = C.red; // traps
const B = C.blue;
const AM = C.amber;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const SOFT: Record<string, { bg: string; bd: string }> = {
  g: { bg: 'rgba(12,194,129,0.20)', bd: G },
  v: { bg: 'rgba(123,97,255,0.20)', bd: V },
  r: { bg: 'rgba(239,67,67,0.16)', bd: R },
  b: { bg: 'rgba(60,131,246,0.18)', bd: B },
  x: { bg: 'rgba(138,145,160,0.16)', bd: '#b7bcc8' },
};

// ---------- helpers ----------

const Pos: React.FC<{ x: number; y: number; w?: number; center?: boolean; start: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, center, start, out, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; w?: number; center?: boolean }> = ({ x, y, tex, start, out, size = 64, color = C.ink, w, center }) => (
  <Pos x={x} y={y} w={w} center={center} start={start} out={out}>
    <Tex tex={tex} size={size} color={color} />
  </Pos>
);

const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, out, color = G, size = 44, center, w = 700, children }) => (
  <Pos x={x} y={y} w={w} center={center} start={start} out={out}>
    <span style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>{children}</span>
  </Pos>
);

const Chip: React.FC<{ children: React.ReactNode; color?: string; grey?: boolean; glow?: boolean; size?: number }> = ({ children, color = C.ink, grey, glow, size = 64 }) => (
  <div
    style={{
      display: 'inline-block',
      background: glow ? SOFT.v.bg : C.card,
      border: `6px solid ${glow ? V : 'transparent'}`,
      borderRadius: 22,
      padding: '6px 28px',
      fontSize: size,
      fontWeight: 900,
      color: grey ? C.muted : color,
      opacity: grey ? 0.55 : 1,
      boxShadow: glow ? '0 0 30px rgba(123,97,255,0.55)' : '0 4px 14px rgba(30,40,80,0.08)',
    }}
  >
    {children}
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, out, border, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, border: border ? `8px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>
      {children}
    </div>
  );
};

const SvgLabel: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** An arc (hop) from x1 to x2 at height y; bulges up (or down). Draws itself from `start`. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; color: string; start: number; out?: number; dash?: boolean; down?: boolean; label?: string; lsize?: number }> = ({ x1, x2, y, h, color, start, out, dash, down, label, lsize = 48 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  const dir = down ? 1 : -1;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + dir * h * 2} ${x2} ${y}`;
  const mid = `ah-${color.replace('#', '')}`;
  return (
    <Stage>
      <defs>
        <marker id={mid} markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto" markerUnits="strokeWidth">
          <path d="M0 0 L8 4 L0 8 Z" fill={color} />
        </marker>
      </defs>
      <g opacity={o}>
        {dash ? (
          <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="16 14" opacity={p} markerEnd={`url(#${mid})`} />
        ) : (
          <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} markerEnd={p > 0.97 ? `url(#${mid})` : undefined} />
        )}
        {label && <SvgLabel x={(x1 + x2) / 2} y={y + dir * (h + 36)} text={label} color={color} size={lsize} o={p} />}
      </g>
    </Stage>
  );
};

/** One strip box (term value or remainder) with its n label below. */
const Cell: React.FC<{
  x: number; y: number; w: number; h: number; label?: string; text?: React.ReactNode; size?: number; start: number; textStart?: number;
  tint?: keyof typeof SOFT; tintAt?: number; glow?: boolean; out?: number; lsize?: number;
}> = ({ x, y, w, h, label, text, size = 56, start, textStart, tint, tintAt = 0, glow, out, lsize = 40 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tp = tint ? ease(f, tintAt, 10) : 0;
  const t = tint ? SOFT[tint] : SOFT.x;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, background: C.card, border: `5px solid ${C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', inset: 0, background: t.bg, border: `6px solid ${t.bd}`, borderRadius: 18, opacity: tp, boxShadow: glow ? `0 0 34px ${t.bd}` : undefined }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: tint === 'x' && tp > 0.5 ? C.muted : C.ink, opacity: ease(f, textStart ?? start, 10) }}>{text}</div>
      {label !== undefined && <div style={{ position: 'absolute', top: h + 6, left: 0, width: w, textAlign: 'center', fontSize: lsize, fontWeight: 800, color: C.muted }}>{label}</div>}
    </div>
  );
};

const VennG: React.FC<{ id: string; cx: number; cy: number; r: number; d: number; red?: number; q?: number; ls?: number; qs?: number }> = ({ id, cx, cy, r, d, red = 0, q = 0, ls = 52, qs = 110 }) => {
  const ax = cx - d / 2;
  const bx = cx + d / 2;
  const half = Math.min(d, 2 * r) / 2;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-c`}>
          <circle cx={ax} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={ax} cy={cy} r={r} fill="rgba(12,194,129,0.18)" stroke={G} strokeWidth={8} />
      <circle cx={bx} cy={cy} r={r} fill="rgba(123,97,255,0.18)" stroke={V} strokeWidth={8} />
      {red > 0 && <circle cx={bx} cy={cy} r={r} fill={R} opacity={0.55 * red} clipPath={`url(#${id}-c)`} />}
      <SvgLabel x={ax - r + half} y={cy} text="÷ 5" color={G} size={ls} />
      <SvgLabel x={bx + r - half} y={cy} text="÷ 13" color={V} size={ls} />
      {q > 0 && <SvgLabel x={cx} y={cy + 4} text="?" color={R} size={qs} o={q} />}
    </g>
  );
};

const RULE = 'a_{n+2} = 5a_{n+1} - 6a_n';
const REMS = [2, 5, 0, 9, 6, 2, 0, 1, 5, 6, 0, 3, 2, 5];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 0, 0.1), 16);
  const pulse = 0.55 + 0.45 * Math.sin(Math.max(0, f - at(scene, 1, 0)) / 6);
  const l1 = ease(f, at(scene, 1, 0), 12);
  return (
    <>
      <Eq x={960} y={120} w={1800} center start={-14} size={70} tex={`a_1 = 2,\\ a_2 = 5,\\ ${RULE}`} />
      <Pos x={960} y={270} w={1700} center start={-14}>
        <div style={{ display: 'inline-flex', gap: 22, alignItems: 'center' }}>
          {['2', '5', '13', '35', '97', '…'].map((c) => (
            <Chip key={c}>{c}</Chip>
          ))}
        </div>
      </Pos>
      <Stage>
        <VennG id="iv" cx={640} cy={580} r={170} d={240} red={l1 * pulse} q={l1} />
      </Stage>
      <Tag x={640} y={780} w={600} center start={at(scene, 1, 0.1)} color={R} size={46}>− overlap</Tag>
      <div style={{ position: 'absolute', left: 1130 + (1 - slide) * 700, top: 400, width: 600, height: 300, background: C.card, border: `10px solid ${R}`, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', opacity: slide, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: R }}>
        150?
        <svg width={90} height={90} viewBox="0 0 54 54" style={{ position: 'absolute', right: -30, top: -34 }}>
          <circle cx={27} cy={27} r={27} fill={R} />
          <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, background: C.card, borderRadius: 32, padding: '30px 56px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div>
          A sequence has <Mark on={at(scene, 1, 0.5)}><Tex tex="a_1 = 2,\ a_2 = 5" size={52} /></Mark>
        </div>
        <div>
          and <Mark on={at(scene, 2, 0.4)}><Tex tex={RULE} size={52} /></Mark>.
        </div>
        <div>
          For how many <Mark on={at(scene, 3, 0.35)}><Tex tex="1 \le n \le 240" size={52} /></Mark> is <Tex tex="a_n" size={52} /> divisible by{' '}
          <Mark on={at(scene, 3, 0.6)}>at least one of 5 and 13</Mark>?
        </div>
      </div>
      <Choices x={100} y={560} start={(i) => (i < 3 ? at(scene, 4, 0.1 + i * 0.28) : at(scene, 5, 0.05 + (i - 3) * 0.4))} items={['120', '140', '150', '160', '180']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const x0 = 160;
  const p = 240;
  const cx = (i: number) => x0 + i * p + 100;
  const y0 = 330;
  return (
    <>
      <Pos x={160} y={120} start={4} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>
        <Tex tex={RULE} size={52} color={C.muted} />
      </Pos>
      {[2, 5, 13, 35, 97].map((v, i) => {
        const st = i < 2 ? 6 + i * 6 : i === 2 ? at(scene, 0, 0.5) : i === 3 ? at(scene, 1, 0.45) : at(scene, 1, 0.8);
        return <Cell key={i} x={x0 + i * p} y={y0} w={200} h={130} label={`n = ${i + 1}`} text={v} start={st} />;
      })}
      <Arc x1={cx(1)} x2={cx(2)} y={y0} h={55} color={G} start={at(scene, 0, 0.15)} out={at(scene, 1, 0)} />
      <Arc x1={cx(0)} x2={cx(2) - 30} y={y0} h={95} color={B} start={at(scene, 0, 0.25)} out={at(scene, 1, 0)} />
      <Eq x={960} y={540} w={1700} center start={at(scene, 0, 0.1)} out={at(scene, 1, 0)} size={84} tex="5 \cdot 5 - 6 \cdot 2 = 13" />
      <Eq x={960} y={540} w={1700} center start={at(scene, 1, 0.05)} out={at(scene, 2, 0)} size={84} tex="5 \cdot 13 - 6 \cdot 5 = 35" />
      <Pos x={960} y={540} w={1700} center start={at(scene, 2, 0.05)} style={{ fontSize: 56, fontWeight: 800, color: C.ink }}>
        <span style={{ background: C.card, borderRadius: 999, padding: '12px 40px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          Which <Tex tex="n" size={56} /> give <Tex tex="5 \mid a_n" size={60} color={G} /> or <Tex tex="13 \mid a_n" size={60} color={V} />?
        </span>
      </Pos>
      <Pos x={960} y={690} w={1700} center start={at(scene, 2, 0.45)} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>
        <Tex tex="a_{240} = \ ?\!?\!?\ \dots" size={60} color={C.muted} /> <span style={{ marginLeft: 10 }}>(115 digits)</span>
      </Pos>
    </>
  );
};

const makePause = (prompt: React.ReactNode, items: string[], itemsTop = 520): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={230} w={1000} size={56} weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <div style={{ position: 'absolute', left: 100, top: itemsTop, display: 'flex', gap: 20, flexWrap: 'wrap', width: 1000 }}>
        {items.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, 14 + i * 4, 10), background: C.card, borderRadius: 20, padding: '12px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

const Sol1Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0);
  const b = ease(f, at(scene, 1, 0.3), 12);
  const vals = [2, 5, 13, 35, 97, 275, 793, 2315];
  const x0 = 60;
  const p = 225;
  const cx = (i: number) => x0 + i * p + 95;
  const y0 = 330;
  const evenAt = [at(scene, 4, 0.15), at(scene, 4, 0.4), at(scene, 4, 0.62), at(scene, 4, 0.84)];
  return (
    <>
      <Pos x={960} y={150} w={1800} center start={at(scene, 0, 0.2)} out={l4}>
        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
          <Tex tex="a_{n+2} =" size={96} />
          <div style={{ position: 'relative', border: `7px solid rgba(12,194,129,${b})`, borderRadius: 20, padding: '4px 18px', margin: '0 8px' }}>
            <Tex tex="5a_{n+1}" size={96} />
            <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 16, opacity: b, background: G, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 46, fontWeight: 900 }}>multiple of 5</div>
          </div>
          <Tex tex="- 6a_n" size={96} />
        </div>
      </Pos>
      <Eq x={960} y={440} w={1800} center start={at(scene, 2, 0.15)} out={l4} size={84} tex={`5 \\mid a_{n+2} \\iff 5 \\mid 6a_n`} />
      <Eq x={960} y={590} w={1800} center start={at(scene, 3, 0.15)} out={l4} size={72} tex={`6 \\text{ and } 5 \\text{ share no factor } \\Rightarrow\\ 5 \\mid a_n`} />
      {vals.map((v, i) => (
        <Cell
          key={i}
          x={x0 + i * p}
          y={y0}
          w={190}
          h={130}
          label={`n = ${i + 1}`}
          text={v}
          start={l4 + 4 + i * 2}
          tint={i % 2 === 1 ? 'g' : 'x'}
          tintAt={i === 1 ? evenAt[0] : i === 3 ? evenAt[1] : i === 5 ? evenAt[2] : i === 7 ? evenAt[3] : at(scene, 5, 0.35)}
          lsize={38}
        />
      ))}
      <Arc x1={cx(1)} x2={cx(3)} y={y0} h={60} color={G} start={at(scene, 4, 0.28)} label="+2" />
      <Arc x1={cx(3)} x2={cx(5)} y={y0} h={60} color={G} start={at(scene, 4, 0.5)} label="+2" />
      <Arc x1={cx(5)} x2={cx(7)} y={y0} h={60} color={G} start={at(scene, 4, 0.72)} label="+2" />
      <Stage>
        <SvgLabel x={cx(0)} y={285} text="✗" color={R} size={64} o={ease(f, at(scene, 5, 0.1), 10)} />
      </Stage>
      <Arc x1={cx(0)} x2={cx(2)} y={540} h={50} color="#9aa1b0" start={at(scene, 5, 0.4)} down label="+2" />
      <Arc x1={cx(2)} x2={cx(4)} y={540} h={50} color="#9aa1b0" start={at(scene, 5, 0.55)} down label="+2" />
      <Arc x1={cx(4)} x2={cx(6)} y={540} h={50} color="#9aa1b0" start={at(scene, 5, 0.7)} down label="+2" />
      <Pos x={200} y={690} start={at(scene, 6, 0.1)} style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <span style={{ background: G, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 46, fontWeight: 900 }}>even n from 1 to 240</span>
        <Tex tex="240 \div 2 = 120" size={90} color={G} />
      </Pos>
    </>
  );
};

const Sol1Thirteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = 110;
  const p = 124;
  const x0 = 92;
  const y0 = 300;
  const X = (i: number) => x0 + i * p;
  const cxm = (i: number) => X(i) + w / 2;
  const l4 = at(scene, 4, 0);
  const fillAt = (i: number): number => {
    if (i < 2) return 20 + i * 10;
    if (i === 2) return at(scene, 2, 0.8);
    if (i === 3) return at(scene, 3, 0.85);
    if (i < 12) return at(scene, 4, (i - 4) * 0.07);
    return at(scene, 4, 0.6 + (i - 12) * 0.12);
  };
  const back = ease(f, at(scene, 4, 0.8), 12);
  const br = ease(f, at(scene, 5, 0.1), 14);
  return (
    <>
      <Tag x={92} y={130} start={4} color={V} size={46} w={560}>remainder ÷ 13</Tag>
      {REMS.map((r, i) => (
        <Cell
          key={i}
          x={X(i)}
          y={y0}
          w={w}
          h={110}
          label={`${i + 1}`}
          text={r}
          start={i < 2 ? fillAt(i) : at(scene, 0, 0.55) + i * 3}
          textStart={fillAt(i)}
          tint={i === 2 || (i % 4 === 2 && i < 12) ? 'v' : i === 0 || i === 1 || i >= 12 ? 'b' : undefined}
          tintAt={i === 2 ? fillAt(2) : i === 6 || i === 10 ? at(scene, 6, 0.1) : at(scene, 4, 0.8)}
          glow={i === 6 || i === 10 || i === 2 ? f >= at(scene, 6, 0.1) || i === 2 : false}
          lsize={38}
        />
      ))}
      <Eq x={960} y={500} w={1800} center start={at(scene, 1, 0.3)} out={l4} size={58} tex={`\\text{new } r = 5 \\cdot (\\text{last}) - 6 \\cdot (\\text{one before}),\\ \\text{then the remainder}`} />
      <Eq x={960} y={620} w={1800} center start={at(scene, 2, 0.2)} out={at(scene, 3, 0)} size={84} tex={`5 \\cdot 5 - 6 \\cdot 2 = 13 \\ \\to\\ ${cl(V, '0')}`} />
      <Eq x={960} y={600} w={1800} center start={at(scene, 3, 0.05)} out={l4} size={80} tex="5 \cdot 0 - 6 \cdot 5 = -30" />
      <Eq x={960} y={710} w={1800} center start={at(scene, 3, 0.5)} out={l4} size={80} tex="-30 + 39 = 9" />
      <Eq x={1320} y={725} start={at(scene, 3, 0.55)} out={l4} size={56} color={C.muted} tex="39 = 3 \times 13" />
      {/* back to 2, 5 */}
      <Stage>
        <g opacity={back * (1 - ease(f, at(scene, 5, 0), 10))}>
          <path d={`M ${X(12)} 490 L ${X(12)} 515 L ${X(13) + w} 515 L ${X(13) + w} 490`} fill="none" stroke={B} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <SvgLabel x={(X(12) + X(13) + w) / 2 - 90} y={570} text="back to 2, 5!" color={B} size={56} />
        </g>
        <g opacity={br * (1 - ease(f, at(scene, 6, 0), 10))}>
          <path d={`M ${X(0)} 280 L ${X(0)} 255 L ${X(11) + w} 255 L ${X(11) + w} 280`} fill="none" stroke={B} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <SvgLabel x={(X(0) + X(11) + w) / 2} y={215} text="repeats every 12" color={B} size={58} />
        </g>
      </Stage>
      <Pos x={960} y={640} w={1800} center start={at(scene, 5, 0.5)} out={at(scene, 6, 0)} style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>
        next r uses only the two before it
      </Pos>
      <Arc x1={cxm(2)} x2={cxm(6)} y={y0} h={60} color={V} start={at(scene, 6, 0.3)} label="+4" />
      <Arc x1={cxm(6)} x2={cxm(10)} y={y0} h={60} color={V} start={at(scene, 6, 0.55)} label="+4" />
      <Pos x={960} y={540} w={1800} center start={at(scene, 7, 0.1)} style={{ fontSize: 80, fontWeight: 900 }}>
        <Tex tex="240 \div 12 = 20 \text{ blocks}" size={84} />
      </Pos>
      <Pos x={960} y={670} w={1800} center start={at(scene, 7, 0.5)} style={{ fontSize: 80, fontWeight: 900 }}>
        <Tex tex="20 \times 3 = 60" size={96} color={V} />
      </Pos>
    </>
  );
};

const Sol1Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = 120;
  const p = 136;
  const x0 = 144;
  const slideP = ease(f, at(scene, 1, 0.45), 30);
  const d = 240 + 240 * slideP;
  const end = at(scene, 2, 1);
  return (
    <>
      {range(12).map((i) => {
        const n = i + 1;
        const even = n % 2 === 0;
        const thirteen = n === 3 || n === 7 || n === 11;
        return (
          <div key={i}>
            <Cell x={x0 + i * p} y={160} w={w} h={100} text={n} size={52} start={4 + i} />
            {even && <Dot x={x0 + i * p + w / 2} y={320} color={G} start={at(scene, 0, 0.3 + i * 0.05)} />}
            {thirteen && <Dot x={x0 + i * p + w / 2} y={320} color={V} start={at(scene, 1, 0.1 + ((n - 3) / 4) * 0.2)} />}
          </div>
        );
      })}
      <Pos x={960} y={370} w={1800} center start={at(scene, 1, 0.1)} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>
        first 12 terms
      </Pos>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, at(scene, 0, 0.7), 14) }}>
        <Stage>
          <VennG id="cv" cx={480} cy={620} r={130} d={d} ls={46} />
        </Stage>
      </div>
      <Tag x={480} y={775} w={600} center start={at(scene, 1, 0.75)} color={G} size={46}>no overlap!</Tag>
      <Eq x={960} y={440} start={at(scene, 2, 0.05)} size={100} tex={`120 + 60`} />
      <Eq x={1440} y={440} start={at(scene, 2, 0.36)} size={100} tex={`= ${cl(C.green, '180')}`} />
      <Answer x={1580} y={730} value="E" start={end} chime={CHIME} />
      <Confetti x={1580} y={620} start={end + 4} seed={13} />
    </>
  );
};

const Dot: React.FC<{ x: number; y: number; color: string; start: number }> = ({ x, y, color, start }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 28, top: y - 28, width: 56, height: 56, borderRadius: '50%', background: color, transform: `scale(${s})` }} />;
};

const COLS = [360, 660, 960, 1260, 1560];

const Sol2Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const col = f >= l3 ? 1 : 0;
  const sums: [string, string][] = [['1', '1'], ['2', '3'], ['4', '9'], ['8', '27'], ['16', '81']];
  return (
    <>
      {[2, 5, 13, 35, 97].map((v, i) => (
        <Pos key={i} x={COLS[i]} y={150} w={240} center start={at(scene, 0, 0.15 + i * 0.12)} out={l4}>
          <Chip size={80}>{v}</Chip>
        </Pos>
      ))}
      {sums.map(([a, b], i) => (
        <Eq key={i} x={COLS[i]} y={290} w={280} center start={i < 3 ? at(scene, 1, 0.1 + i * 0.3) : at(scene, 2, 0.1 + (i - 3) * 0.4)} out={l4} size={66} tex={`${col ? cl(B, a) : a} + ${col ? cl(AM, b) : b}`} />
      ))}
      {range(5).map((i) => (
        <Eq key={i} x={COLS[i]} y={410} w={280} center start={at(scene, 3, 0.1 + i * 0.07)} out={l4} size={58} tex={`${cl(B, `2^{${i}}`)} + ${cl(AM, `3^{${i}}`)}`} />
      ))}
      <Eq x={960} y={560} w={1800} center start={at(scene, 3, 0.5)} out={l4} size={100} tex={`a_n = ${cl(B, '2^{n-1}')} + ${cl(AM, '3^{n-1}')}`} />
      <Eq x={960} y={150} w={1800} center start={l4 + 4} size={90} tex={`a_n = ${cl(B, '2^{n-1}')} + ${cl(AM, '3^{n-1}')}`} />
      <Eq x={960} y={340} w={1800} center start={at(scene, 4, 0.3)} size={90} tex={`${cl(B, '4 = 5 \\cdot 2 - 6')}`} />
      <Eq x={960} y={500} w={1800} center start={at(scene, 4, 0.55)} size={90} tex={`${cl(AM, '9 = 5 \\cdot 3 - 6')}`} />
    </>
  );
};

const Sol2Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l5 = at(scene, 5, 0);
  return (
    <>
      <Eq x={300} y={150} start={at(scene, 0, 0.15)} out={l3} size={78} tex={`${cl(B, '2^{n-1}')} \\xrightarrow{\\times 16} ${cl(B, '2^{n+3}')}`} />
      <Eq x={300} y={270} start={at(scene, 0, 0.5)} out={l3} size={78} tex={`${cl(AM, '3^{n-1}')} \\xrightarrow{\\times 81} ${cl(AM, '3^{n+3}')}`} />
      <Tag x={1300} y={200} start={at(scene, 0, 0.7)} out={l3} color={C.muted} size={44}>4 terms later</Tag>
      <Eq x={300} y={430} start={at(scene, 1, 0.1)} out={l3} size={78} tex={`16 = 13 + ${cl(R, '3')}`} />
      <Eq x={300} y={550} start={at(scene, 1, 0.45)} out={l3} size={78} tex={`81 = 78 + ${cl(R, '3')}`} />
      <Eq x={1050} y={565} start={at(scene, 1, 0.6)} out={l3} size={58} color={C.muted} tex="78 = 6 \times 13" />
      <Eq x={960} y={700} w={1800} center start={at(scene, 2, 0.2)} out={l3} size={64} tex={`a_{n+4} = 3a_n + 13\\left(2^{n-1} + 6 \\cdot 3^{n-1}\\right)`} />
      <Eq x={960} y={150} w={1800} center start={l3 + 4} size={64} tex={`a_{n+4} = 3a_n + 13\\left(2^{n-1} + 6 \\cdot 3^{n-1}\\right)`} />
      <Eq x={960} y={290} w={1800} center start={at(scene, 3, 0.2)} size={90} tex={`13 \\mid 3a_n \\iff 13 \\mid a_n`} />
      {[2, 5, 13, 35].map((v, i) => (
        <Pos key={i} x={510 + i * 300} y={440} w={240} center start={at(scene, 4, 0.1 + i * 0.07)} out={l5}>
          <Chip size={72} grey={i !== 2 && f >= at(scene, 4, 0.5)} glow={i === 2 && f >= at(scene, 4, 0.5)}>{v}</Chip>
        </Pos>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Pos key={i} x={510 + i * 300} y={560} w={240} center start={at(scene, 4, 0.1 + i * 0.07)} out={l5} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>
          n = {i + 1}
        </Pos>
      ))}
      {[0, 1, 3].map((i) => (
        <Pos key={i} x={510 + i * 300} y={630} w={240} center start={at(scene, 4, 0.55)} out={l5} style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>
          ÷13 ✗
        </Pos>
      ))}
      <Eq x={960} y={450} w={1800} center start={at(scene, 5, 0.1)} size={90} color={V} tex="n = 3,\ 7,\ 11,\ \dots,\ 239" />
      <Eq x={960} y={570} w={1800} center start={at(scene, 5, 0.6)} size={100} color={V} tex="\to\ 60 \text{ terms}" />
      <Tag x={960} y={730} w={1700} center start={at(scene, 6, 0.1)} color={V} size={44}>pick this when the terms are sums of powers</Tag>
    </>
  );
};

const TrapHead: React.FC<{ start: number; out: number; letter: string; n: string; text: string }> = ({ start, out, letter, n, text }) => (
  <Pos x={140} y={150} start={start} out={out} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <span style={{ background: R, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 62, fontWeight: 900 }}>
      {letter}: {n}
    </span>
    <span style={{ fontSize: 52, fontWeight: 800, color: R }}>{text}</span>
  </Pos>
);

const MiniStrip: React.FC<{ y: number; start: number; out: number }> = ({ y, start, out }) => (
  <>
    {REMS.slice(0, 12).map((r, i) => (
      <Cell key={i} x={288 + i * 112} y={y} w={100} h={90} text={r} size={48} start={start + i} out={out} tint={r === 0 ? 'v' : undefined} tintAt={start} label={`${i + 1}`} lsize={36} />
    ))}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 2, 0);
  const s2 = at(scene, 3, 0);
  const s3 = at(scene, 4, 0);
  const dotCol = (n: number) => (n % 2 === 0 ? G : n === 3 || n === 7 || n === 11 ? V : '#c9cdd8');
  return (
    <>
      {/* C */}
      <TrapHead start={4} out={s1} letter="C" n="150" text="subtracts an overlap" />
      <Eq x={140} y={290} start={at(scene, 0, 0.25)} out={s1} size={90} tex={`120 + 60 \\ ${f >= at(scene, 1, 0.1) ? '\\cancel{- 30}' : '- 30'}\\ = 150`} />
      <Eq x={1260} y={310} start={at(scene, 0, 0.5)} out={s1} size={56} color={C.muted} tex="30 = 240 \div 8" />
      {range(12).map((i) => (
        <Pos key={i} x={240 + i * 120 - 40} y={560} w={100} center start={at(scene, 1, 0.2 + i * 0.03)} out={s1}>
          <div style={{ width: 84, height: 84, borderRadius: '50%', background: dotCol(i + 1), color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>{i + 1}</div>
        </Pos>
      ))}
      <Pos x={960} y={690} w={1800} center start={at(scene, 1, 0.6)} out={s1} style={{ fontSize: 50, fontWeight: 800 }}>
        <span style={{ color: G }}>even</span> and <span style={{ color: V }}>3, 7, 11</span>: no n is both
      </Pos>
      {/* B */}
      <TrapHead start={s1 + 4} out={s2} letter="B" n="140" text="one zero per block" />
      <Eq x={140} y={290} start={s1 + 8} out={s2} size={90} tex="120 + 20 = 140" />
      <Eq x={1060} y={310} start={s1 + 14} out={s2} size={56} color={C.muted} tex="20 = 240 \div 12" />
      <MiniStrip y={540} start={at(scene, 2, 0.45)} out={s2} />
      <Tag x={960} y={700} w={1500} center start={at(scene, 2, 0.75)} out={s2} color={V} size={50}>3 per block, not 1</Tag>
      {/* D */}
      <TrapHead start={s2 + 4} out={s3} letter="D" n="160" text="every sixth term" />
      <Eq x={140} y={290} start={s2 + 8} out={s3} size={90} tex="120 + 40 = 160" />
      <Eq x={1060} y={310} start={s2 + 14} out={s3} size={56} color={C.muted} tex="40 = 240 \div 6" />
      <MiniStrip y={540} start={at(scene, 3, 0.2)} out={s3} />
      <Arc x1={288 + 2 * 112 + 50} x2={288 + 6 * 112 + 50} y={705} h={40} down color={V} start={at(scene, 3, 0.45)} out={s3} label="+4" />
      <Arc x1={288 + 6 * 112 + 50} x2={288 + 10 * 112 + 50} y={705} h={40} down color={V} start={at(scene, 3, 0.55)} out={s3} label="+4" />
      <Arc x1={288 + 2 * 112 + 50} x2={288 + 8 * 112 + 50} y={540} h={90} color={R} dash start={at(scene, 3, 0.7)} out={s3} label="+6 ✗" />
      {/* A */}
      <TrapHead start={s3 + 4} out={9999} letter="A" n="120" text="forgets 13" />
      <Eq x={140} y={290} start={s3 + 8} size={90} tex={`120 + ${cl(R, '0')} = 120`} />
      <Pos x={140} y={460} start={at(scene, 4, 0.4)} style={{ fontSize: 56, fontWeight: 800 }}>
        counts only the multiples of <span style={{ color: G }}>5</span>
      </Pos>
      <Pos x={140} y={560} start={at(scene, 4, 0.6)} style={{ fontSize: 56, fontWeight: 800, color: R }}>
        the sixty multiples of <span style={{ color: V }}>13</span> are missing
      </Pos>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={150} w={1600} h={420} start={4} border={V} />
    <Eq x={960} y={185} w={1500} center start={at(scene, 0, 0.3)} size={90} tex="b_1 = 2,\ b_2 = 3" />
    <Eq x={960} y={330} w={1500} center start={at(scene, 1, 0.3)} size={90} tex="b_{n+2} = 3b_{n+1} - 2b_n" />
    <Pos x={960} y={640} w={1800} center start={at(scene, 2, 0.2)} style={{ fontSize: 56, fontWeight: 800 }}>
      first 40 terms: divisible by at least one of <span style={{ color: G }}>3</span> and <span style={{ color: V }}>5</span>?
    </Pos>
  </>
);

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l3 = at(scene, 3, 0);
  const l5 = at(scene, 5, 0);
  const b = ease(f, at(scene, 1, 0.5), 12);
  const vals = [2, 3, 5, 9, 17];
  return (
    <>
      {vals.map((v, i) => (
        <Pos key={i} x={COLS[i]} y={150} w={240} center start={at(scene, 0, 0.1 + i * 0.1)} out={l3}>
          <Chip size={72} grey={i === 0 && f >= at(scene, 1, 0.7)} color={i === 1 && f >= at(scene, 1, 0.7) ? G : C.ink}>{v}</Chip>
        </Pos>
      ))}
      {['1 + 1', '1 + 2', '1 + 4', '1 + 8', '1 + 16'].map((s, i) => (
        <Eq key={i} x={COLS[i]} y={280} w={280} center start={at(scene, 0, 0.35 + i * 0.07)} out={l1} size={62} tex={s} />
      ))}
      <Eq x={960} y={420} w={1800} center start={at(scene, 0, 0.7)} out={l1} size={96} tex="b_n = 1 + 2^{n-1}" />
      <Pos x={960} y={300} w={1800} center start={l1 + 4} out={l3}>
        <div style={{ display: 'inline-flex', alignItems: 'center' }}>
          <Tex tex="b_{n+2} =" size={84} />
          <div style={{ position: 'relative', border: `7px solid rgba(12,194,129,${b})`, borderRadius: 20, padding: '4px 18px', margin: '0 8px' }}>
            <Tex tex="3b_{n+1}" size={84} />
            <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 14, opacity: b, background: G, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 44, fontWeight: 900 }}>multiple of 3</div>
          </div>
          <Tex tex="- 2b_n" size={84} />
        </div>
      </Pos>
      <Eq x={960} y={560} w={1800} center start={at(scene, 2, 0.25)} out={l3} size={96} color={G} tex="\text{even } n:\ \ 40 \div 2 = 20" />
      <Eq x={960} y={160} w={1800} center start={l3 + 4} size={100} tex="b_{n+4} = 16\,b_n - 15" />
      {vals.slice(0, 4).map((v, i) => (
        <Pos key={i} x={510 + i * 300} y={360} w={240} center start={at(scene, 4, 0.05 + i * 0.07)} out={l5}>
          <Chip size={72} grey={i !== 2 && f >= at(scene, 4, 0.4)} glow={i === 2 && f >= at(scene, 4, 0.4)}>{v}</Chip>
        </Pos>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Pos key={i} x={510 + i * 300} y={475} w={240} center start={at(scene, 4, 0.05 + i * 0.07)} out={l5} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>
          n = {i + 1}
        </Pos>
      ))}
      {[0, 1, 3].map((i) => (
        <Pos key={i} x={510 + i * 300} y={540} w={240} center start={at(scene, 4, 0.45)} out={l5} style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>
          ÷5 ✗
        </Pos>
      ))}
      <Eq x={960} y={650} w={1800} center start={at(scene, 4, 0.6)} out={l5} size={86} color={V} tex="n = 3,\ 7,\ \dots,\ 39 \ \to\ 10" />
      <Eq x={420} y={330} start={at(scene, 5, 0.1)} size={130} tex={`20 + 10 = ${cl(C.green, '30')}`} />
      <Answer x={1480} y={560} value="30" start={at(scene, 5, 1)} chime={CHIME} />
      <Confetti x={1480} y={460} start={at(scene, 5, 1) + 4} seed={7} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const steps = ['find each pattern', 'check the overlap', 'add / subtract'];
  const px = [120, 740, 1380];
  const ax = [640, 1270];
  return (
    <>
      {steps.map((s, i) => (
        <Pos key={s} x={px[i]} y={230} start={at(scene, 0, 0.2 + i * 0.2)} style={{ fontSize: 52, fontWeight: 900 }}>
          <span style={{ background: i === 1 ? R : i === 0 ? G : V, color: '#fff', borderRadius: 999, padding: '10px 36px', display: 'inline-block' }}>{s}</span>
        </Pos>
      ))}
      {[0, 1].map((i) => (
        <Pos key={i} x={ax[i]} y={225} start={at(scene, 0, 0.35 + i * 0.2)} style={{ fontSize: 70, fontWeight: 900, color: C.muted }}>
          →
        </Pos>
      ))}
      {REMS.slice(0, 12).map((r, i) => (
        <Cell key={i} x={70 + i * 122} y={470} w={108} h={100} text={r} size={52} start={at(scene, 1, 0.1 + i * 0.04)} tint={r === 0 ? 'v' : undefined} tintAt={at(scene, 1, 0.1)} />
      ))}
      <Pos x={1545} y={450} start={at(scene, 1, 0.6)} style={{ fontSize: 110, fontWeight: 900, color: B }}>↺</Pos>
      <Pos x={960} y={620} w={1800} center start={at(scene, 1, 0.65)} style={{ fontSize: 56, fontWeight: 800, color: B }}>
        remainders repeat every 12
      </Pos>
      <SignOff start={at(scene, 2, 0.1)} text="Try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<><div><Tex tex="a_1 = 2,\ a_2 = 5" size={52} /></div><div><Tex tex="a_{n+2} = 5a_{n+1} - 6a_n" size={52} /></div><div style={{ marginTop: 10, fontSize: 46 }}>For how many <Tex tex="n" size={50} />, 1 ≤ <Tex tex="n" size={50} /> ≤ 240, is <Tex tex="a_n" size={50} /> divisible by 5 or 13?</div></>, ['120', '140', '150', '160', '180'], 610),
  'sol1-five': Sol1Five,
  'sol1-thirteen': Sol1Thirteen,
  'sol1-combine': Sol1Combine,
  'sol2-formula': Sol2Formula,
  'sol2-jump': Sol2Jump,
  traps: Traps,
  variant: Variant,
  try2: makePause(<><div><Tex tex="b_1 = 2,\ b_2 = 3" size={56} /></div><div><Tex tex="b_{n+2} = 3b_{n+1} - 2b_n" size={56} /></div><div style={{ marginTop: 12 }}>First 40 terms: divisible by 3 or 5?</div></>, []),
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the first terms over the two-circle diagram with a red "?" in the overlap. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>150?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <SvgLabel x={340} y={70} text="2 · 5 · 13 · 35 · 97 …" color={C.ink} size={52} />
      <VennG id="tv" cx={340} cy={370} r={140} d={160} red={1} q={1} ls={54} qs={120} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
