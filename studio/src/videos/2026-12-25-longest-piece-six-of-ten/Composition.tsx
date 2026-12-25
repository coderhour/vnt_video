import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-longest-piece-six-of-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PU = '#7b61ff'; // left piece
const OR = '#f59e0b'; // middle piece
const BL = '#3b82f6'; // right piece
const GN = '#21c45d';
const RD = '#ef4343';
const GREY = '#9aa3b5';
const GRIDC = '#d3d8e4';
const PC = [PU, OR, BL];
type Pt = [number, number];

// ---------- small helpers ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number; center?: boolean }> = ({ x, y, tex, start, size = 56, color = C.ink, opacity = 1, center }) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity, transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={fadeUp(f, start)}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; opacity?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 48, opacity = 1, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity }}>
      <div style={s}>{children}</div>
    </div>
  );
};
const T: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; op?: number; halo?: boolean; rot?: number; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, anchor = 'middle', op = 1, halo = true, rot, children }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontSize={size} fontWeight={900} fill={fill} textAnchor={anchor} dominantBaseline="middle" opacity={op} stroke={halo ? C.bg : 'none'} strokeWidth={halo ? 8 : 0} paintOrder="stroke" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {children}
    </text>
  );
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; sw?: number; op?: number; dash?: string; prog?: number }> = ({ a, b, color = C.ink, sw = 4, op = 1, dash, prog = 1 }) => {
  if (op <= 0 || prog <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};
const Rc: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; fo?: number; stroke?: string; sw?: number; op?: number; rx?: number; dash?: string }> = ({ x, y, w, h, fill = 'none', fo = 1, stroke = 'none', sw = 4, op = 1, rx = 0, dash }) =>
  op <= 0 || w <= 0 ? null : <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} opacity={op} />;
const Dot: React.FC<{ x: number; y: number; r?: number; color?: string; op?: number }> = ({ x, y, r = 15, color = C.ink, op = 1 }) =>
  op <= 0 ? null : <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={op} />;
const Cross: React.FC<{ x: number; y: number; op?: number; r?: number }> = ({ x, y, op = 1, r = 30 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={RD} />
      <path d={`M ${x - r * 0.4} ${y - r * 0.4} L ${x + r * 0.4} ${y + r * 0.4} M ${x + r * 0.4} ${y - r * 0.4} L ${x - r * 0.4} ${y + r * 0.4}`} stroke="#fff" strokeWidth={r * 0.24} fill="none" strokeLinecap="round" />
    </g>
  );
const Tick: React.FC<{ x: number; y: number; op?: number; r?: number }> = ({ x, y, op = 1, r = 30 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={GN} />
      <path d={`M ${x - r * 0.45} ${y} L ${x - r * 0.1} ${y + r * 0.38} L ${x + r * 0.5} ${y - r * 0.38}`} stroke="#fff" strokeWidth={r * 0.26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
/** A dimension bracket (horizontal) from x1 to x2 at y; label centred `ly` further down (negative = above). */
const Brace: React.FC<{ x1: number; x2: number; y: number; ly: number; label: string; color?: string; op?: number; size?: number }> = ({ x1, x2, y, ly, label, color = C.ink, op = 1, size = 48 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <Ln a={[x1, y]} b={[x2, y]} color={color} sw={6} />
      <Ln a={[x1, y - 12]} b={[x1, y + 12]} color={color} sw={6} />
      <Ln a={[x2, y - 12]} b={[x2, y + 12]} color={color} sw={6} />
      <T x={(x1 + x2) / 2} y={y + ly} size={size} fill={color}>{label}</T>
    </g>
  );

// ---------- the stick (maths positions p in 0..len; screen x = x0 + u p) ----------
const X0 = 260, U = 140;
const num = (v: number) => (Number.isInteger(v) ? `${v}` : v.toFixed(1));
const Stick: React.FC<{
  x0?: number; y?: number; u?: number; h?: number; len?: number; cuts?: [number, number]; ticks?: number[]; showLen?: boolean | (string | null)[];
  op?: number; zones?: { a: number; b: number; color: string; fo?: number; op?: number }[]; tickSize?: number; gap?: number;
}> = ({ x0 = X0, y = 380, u = U, h = 70, len = 10, cuts, ticks = [], showLen = false, op = 1, zones = [], tickSize = 48, gap = 0 }) => {
  if (op <= 0) return null;
  const b = cuts ? [0, cuts[0], cuts[1], len] : [0, len];
  return (
    <g opacity={op}>
      {b.slice(0, -1).map((_, i) => {
        const w = (b[i + 1] - b[i]) * u;
        const x = x0 + b[i] * u + i * gap;
        const lab = Array.isArray(showLen) ? showLen[i] : showLen ? num(b[i + 1] - b[i]) : null;
        return (
          <g key={i}>
            <Rc x={x + 1} y={y} w={w - 2} h={h} rx={10} fill={cuts ? PC[i] : '#d9deea'} />
            {lab && w > 60 && <T x={x + w / 2} y={y + h / 2 + 2} size={Math.min(52, h - 10)} fill="#fff" halo={false}>{lab}</T>}
          </g>
        );
      })}
      {zones.map((z, i) => <Rc key={i} x={x0 + z.a * u} y={y - 4} w={(z.b - z.a) * u} h={h + 8} rx={8} fill={z.color} fo={z.fo ?? 0.12} stroke={z.color} sw={6} op={z.op ?? 1} />)}
      {ticks.map((t) => (
        <g key={t}>
          <Ln a={[x0 + t * u, y + h + 6]} b={[x0 + t * u, y + h + 24]} color={C.muted} sw={4} />
          <T x={x0 + t * u} y={y + h + 24 + tickSize * 0.7} size={tickSize} fill={C.muted} halo={false}>{t}</T>
        </g>
      ))}
    </g>
  );
};
/** Fixed cut marks that pop in (never slide): a line plus a scissors glyph. */
const Cuts: React.FC<{ at: number[]; start: number[]; x0?: number; y?: number; u?: number; h?: number; f: number; scissors?: boolean }> = ({ at: ps, start, x0 = X0, y = 380, u = U, h = 70, f, scissors = true }) => (
  <g>
    {ps.map((p, i) => {
      const s = pop(f, start[i], 30);
      if (s <= 0) return null;
      const x = x0 + p * u;
      return (
        <g key={i} opacity={Math.min(1, s)}>
          <Ln a={[x, y - 14]} b={[x, y + h + 14]} color={C.ink} sw={6} />
          {scissors && <text x={x} y={y - 34} fontSize={60} textAnchor="middle" dominantBaseline="middle" fill={C.ink} transform={`scale(${s}) `} style={{ transformOrigin: `${x}px ${y - 34}px` }}>✂</text>}
        </g>
      );
    })}
  </g>
);

const Pill: React.FC<{ x: number; y: number; start: number; color: string; hollow?: boolean; children: React.ReactNode }> = ({ x, y, start, color, hollow, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: hollow ? 'transparent' : color, color: hollow ? color : '#fff', border: `5px ${hollow ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: '4px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const BX = [260, 760, 1260];
const BY = 128;

const Answer: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: GN, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{text}</div>
      )}
    </>
  );
};

const Choice5 = ['\\dfrac{4}{25}', '\\dfrac{8}{25}', '\\dfrac{9}{25}', '\\dfrac{12}{25}', '\\dfrac{16}{25}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; lit?: number; dim?: boolean }> = ({ x, y, start, size = 52, lit, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {Choice5.map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${lit === i ? RD : 'transparent'}`, opacity: dim && lit !== undefined && lit !== i ? 0.4 : 1 }}>
          <span style={{ color: lit === i ? RD : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={size} color={lit === i ? RD : C.ink} />
        </div>
      ))}
    </div>
  );
};

// ---------- Scene: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.25), l1 = at(scene, 1, 0);
  const cutF = at(scene, 0, 0.35);
  const big = pop(f, l0, 30);
  return (
    <>
      <Stage>
        {f < cutF && <Stick y={300} zones={[{ a: 0, b: 4, color: GN }, { a: 6, b: 10, color: GN }]} />}
        {f >= cutF && <Stick y={300} cuts={[2.5, 7]} />}
        <Cuts at={[2.5, 7]} start={[cutF, cutF + 14]} y={300} f={f} />
        <T x={1760} y={335} size={150} fill={OR} op={ease(f, l1 + 8, 10)}>?</T>
      </Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', transform: `scale(${Math.max(0.01, big)})` }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>the tempting answer</div>
        <div style={{ position: 'relative', display: 'inline-block', fontSize: 150, fontWeight: 900, color: f >= l1 ? RD : C.ink, lineHeight: 1.1 }}>
          <Tex tex={'\\dfrac{8}{25}'} size={120} color={f >= l1 ? RD : C.ink} />
        </div>
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Cross x={1180} y={620} r={52} op={ease(f, l1 + 4, 8)} />
      </svg>
    </>
  );
};

// ---------- Scene: question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = at(scene, 1, 0.5);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 100, width: 1720, height: 520, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={150} y={116} w={600} size={42} color={C.primary} weight={900} style={fadeUp(f, 4)}>Question</Text>
      <Text x={150} y={170} w={1640} size={48} weight={700} style={{ ...fadeUp(f, 8), lineHeight: 1.4 }}>
        A stick of <Mark on={at(scene, 1, 0.3)}>length 10</Mark> is cut at two points chosen <Mark on={at(scene, 2, 0.3)}>independently and uniformly at random</Mark> along it, making{' '}
        <Mark on={at(scene, 1, 0.75)}>three pieces</Mark>. What is the probability that the <Mark on={at(scene, 3, 0.3)}>longest piece is at least 6</Mark> long?
      </Text>
      <Stage>
        <Stick y={460} h={56} ticks={[0, 10]} tickSize={48} op={ease(f, at(scene, 0, 0.3), 14)} />
        {f >= cut && <Stick y={460} h={56} cuts={[2.5, 7]} ticks={[0, 10]} tickSize={48} />}
        <Cuts at={[2.5, 7]} start={[cut, cut + 14]} y={460} h={56} f={f} />
      </Stage>
      <ChoiceRow x={160} y={650} start={(i) => at(scene, 0, 0.1) + 3 * i} size={48} />
    </>
  );
};

// ---------- Scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const y1 = 220, y2 = 500;
  return (
    <>
      <Stage>
        <Stick y={y1} cuts={[2, 9]} showLen />
        <Rc x={X0 + 2 * U - 6} y={y1 - 10} w={7 * U + 12} h={90} rx={20} stroke={GN} sw={7} op={ease(f, s(0, 0.4), 12)} />
        <Tick x={1100} y={y1 + 200} op={ease(f, s(0, 0.55), 10)} />
        <Stick y={y2} cuts={[3, 7]} showLen op={ease(f, s(1, 0.05), 12)} />
        <Cross x={1100} y={y2 + 200} op={ease(f, s(1, 0.55), 10)} />
      </Stage>
      <Eq x={760} y={y1 + 165} start={s(0, 0.5)} size={64} tex={'7\\ge6'} />
      <Tag x={1180} y={y1 + 165} start={s(0, 0.6)} color={GN} size={56}>wins</Tag>
      <Eq x={760} y={y2 + 165} start={s(1, 0.5)} size={64} tex={'4<6'} />
      <Tag x={1180} y={y2 + 165} start={s(1, 0.6)} color={RD} size={56}>loses</Tag>
    </>
  );
};

// ---------- pause ----------
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={130} w={1150} size={46} style={{ ...fadeUp(f, 4), lineHeight: 1.35 }}>
        {variant ? (
          <>A stick of length <b>12</b> is cut at 2 random points. What is the chance that <b>every</b> piece is shorter than <b>8</b>?</>
        ) : (
          <>A stick of length <b>10</b> is cut at 2 random points. What is the chance that the longest piece is at least <b>6</b>?</>
        )}
      </Text>
      <Stage>
        {variant ? <Stick x0={100} u={1000 / 12} len={12} y={400} h={56} ticks={[0, 12]} tickSize={48} op={ease(f, 8, 12)} /> : <Stick x0={100} u={100} y={400} h={56} ticks={[0, 10]} tickSize={48} op={ease(f, 8, 12)} />}
      </Stage>
      {!variant && <ChoiceRow x={100} y={640} start={() => 10} size={50} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- the three badges (left / middle / right) ----------
const Badges: React.FC<{ f: number; l?: number | null; m?: number | null; r?: number | null; mText?: string; mHollow?: boolean; mChange?: number; text?: string }> = ({ l, m, r, mText = '?', mChange, text = '4/25' }) => (
  <>
    {l != null && <Pill x={BX[0]} y={BY} start={l} color={PU}>left {text}</Pill>}
    {m != null && <Pill x={BX[1]} y={BY} start={mChange != null ? Math.min(m, mChange - 1) : m} color={OR} hollow={mText === '?'}>middle {mText}</Pill>}
    {r != null && <Pill x={BX[2]} y={BY} start={r} color={BL}>right {text}</Pill>}
  </>
);

// ---------- Scene: sol1-ends ----------
const Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const y = 380;
  const rightPhase = f >= s(6, 0);
  const lp = 1 - ease(f, s(6, 0), 10); // left-piece picture fades out at L6
  const rp = ease(f, s(6, 0.05), 12);
  const ticks1 = ease(f, s(1, 0.1), 12);
  const reach = 2.5 + (6 - 2.5) * ease(f, s(1, 0.2), 20);
  const zone = ease(f, s(2, 0.2), 14);
  const reachR = 10 - (10 - 4) * ease(f, s(6, 0.1), 20);
  return (
    <>
      <Stage>
        {/* left-piece picture */}
        <g opacity={lp}>
          <Stick y={y} ticks={f >= s(1, 0.1) ? [0, 4, 6, 10] : [0, 10]} />
          {f >= s(2, 0.45) && <Stick y={y} cuts={[7, 9]} showLen={['7', null, null]} />}
          <Rc x={X0 + 6 * U} y={y - 4} w={4 * U} h={78} rx={8} fill={GN} fo={0.1} stroke={GN} sw={6} op={zone} />
          <Brace x1={X0} x2={X0 + reach * U} y={y - 70} ly={-40} label={f >= s(1, 0.3) ? 'no cut here' : 'left piece'} color={PU} op={ease(f, s(0, 0.3), 12)} />
          <Ln a={[X0 + 2.5 * U, y - 30]} b={[X0 + 2.5 * U, y + 100]} color={C.muted} sw={5} dash="8 8" op={ease(f, s(0, 0.4), 10) * (1 - ticks1)} />
          <Cuts at={[7, 9]} start={[s(2, 0.45), s(2, 0.6)]} y={y} f={f} />
          <Brace x1={X0 + 6 * U} x2={X0 + 10 * U} y={y + 172} ly={44} label="4 units" color={GN} op={zone} />
        </g>
        {/* right-piece picture */}
        <g opacity={rp}>
          <Stick y={y} ticks={[0, 4, 6, 10]} />
          <Rc x={X0} y={y - 4} w={4 * U} h={78} rx={8} fill={GN} fo={0.1} stroke={GN} sw={6} />
          <Brace x1={X0 + reachR * U} x2={X0 + 10 * U} y={y - 70} ly={-40} label="no cut here" color={BL} />
          {f >= s(6, 0.45) && <Stick y={y} cuts={[1, 3]} showLen={[null, null, '7']} />}
          <Cuts at={[1, 3]} start={[s(6, 0.45), s(6, 0.55)]} y={y} f={f} />
          <Brace x1={X0} x2={X0 + 4 * U} y={y + 172} ly={44} label="4 units" color={GN} />
        </g>
      </Stage>
      {!rightPhase && (
        <>
          <Eq x={X0 + 7 * U - 40} y={140} start={s(3, 0.15)} size={56} tex={'\\dfrac{4}{10}'} opacity={fadeTo(f, s(4, 0.05), 0, 10)} />
          <Eq x={X0 + 9 * U - 40} y={140} start={s(3, 0.4)} size={56} tex={'\\dfrac{4}{10}'} opacity={fadeTo(f, s(4, 0.05), 0, 10)} />
          <Eq x={X0} y={645} start={s(4, 0.45)} size={66} tex={'\\dfrac{4}{10}\\times\\dfrac{4}{10}=\\dfrac{16}{100}'} opacity={fadeTo(f, s(5, 0.05), 0, 10)} />
          <Eq x={X0} y={645} start={s(5, 0.1)} size={66} tex={'\\dfrac{16}{100}=\\dfrac{16\\div4}{100\\div4}=\\dfrac{4}{25}'} />
        </>
      )}
      {rightPhase && <Eq x={X0} y={645} start={s(6, 0.7)} size={66} tex={'\\dfrac{4}{10}\\times\\dfrac{4}{10}=\\dfrac{4}{25}'} />}
      <Badges f={f} l={s(5, 0.8)} r={rightPhase ? s(6, 0.85) : null} />
    </>
  );
};

// ---------- Scene: sol1-middle ----------
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const y = 380;
  const main1 = 1 - ease(f, s(2, 0.05), 10) + ease(f, s(3, 0.05), 10);
  const minis = ease(f, s(2, 0.15), 12) * (1 - ease(f, s(3, 0.05), 10));
  const zoneOn = ease(f, s(1, 0.1), 14) * (1 - ease(f, s(3, 0.05), 10));
  const l3 = ease(f, s(3, 0.05), 10);
  const mini = (x0: number, first: number, second: number, a: string, b: string) => (
    <g>
      <Stick x0={x0} u={70} y={300} h={50} cuts={[Math.min(first, second), Math.max(first, second)]} />
      <Cuts at={[first, second]} start={[s(2, 0.2), s(2, 0.3)]} x0={x0} u={70} y={300} h={50} f={f} scissors={false} />
      <T x={x0 + first * 70} y={252} size={48} fill={C.ink}>{a}</T>
      <T x={x0 + second * 70} y={252} size={48} fill={C.ink}>{b}</T>
    </g>
  );
  return (
    <>
      <Stage>
        <g opacity={Math.min(1, main1)}>
          {f < s(3, 0.05) ? <Stick y={y} cuts={[1, 8]} showLen ticks={[0, 4, 6, 10]} /> : <Stick y={y} cuts={[3, 7]} showLen ticks={[0, 4, 6, 10]} />}
          {f < s(3, 0.05) ? <Cuts at={[1, 8]} start={[2, 14]} y={y} f={f} /> : <Cuts at={[3, 7]} start={[s(3, 0.05), s(3, 0.1)]} y={y} f={f} />}
          <Rc x={X0} y={y - 4} w={4 * U} h={78} rx={8} fill={GN} fo={0.1} stroke={GN} sw={6} op={zoneOn} />
          <Rc x={X0 + 6 * U} y={y - 4} w={4 * U} h={78} rx={8} fill={GN} fo={0.1} stroke={GN} sw={6} op={zoneOn} />
          <Brace x1={f < s(3, 0.05) ? X0 + 1 * U : X0 + 3 * U} x2={f < s(3, 0.05) ? X0 + 8 * U : X0 + 7 * U} y={y - 80} ly={-40} label={f < s(3, 0.05) ? 'middle piece' : 'middle only 4'} color={f < s(3, 0.05) ? OR : RD} op={ease(f, s(0, 0.3), 12)} />
        </g>
        <g opacity={minis}>
          {mini(200, 1.5, 7.5, '1', '2')}
          {mini(1000, 7.5, 1.5, '1', '2')}
        </g>
      </Stage>
      <Eq x={X0} y={560} start={s(0, 0.5)} size={56} tex={'\\text{left}+\\text{right}\\le4'} opacity={1 - Math.max(l3, minis)} />
      <Eq x={X0 + 640} y={560} start={s(0, 0.7)} size={56} color={GN} tex={'1+2=3\\;\\checkmark'} opacity={1 - Math.max(l3, minis)} />
      <div style={{ opacity: minis }}>
        <Tag x={200} y={160 + 0} start={s(2, 0.15)} size={44} color={C.muted}>{' '}</Tag>
      </div>
      <Tag x={190} y={380} start={s(2, 0.2)} size={48} color={C.ink} opacity={minis}>cut 1 left, cut 2 right</Tag>
      <Tag x={990} y={380} start={s(2, 0.25)} size={48} color={C.ink} opacity={minis}>cut 2 left, cut 1 right</Tag>
      <Eq x={300} y={465} start={s(2, 0.3)} size={60} tex={'\\dfrac{4}{25}'} opacity={minis} />
      <Eq x={1100} y={465} start={s(2, 0.35)} size={60} tex={'\\dfrac{4}{25}'} opacity={minis} />
      <Eq x={X0} y={640} start={s(2, 0.6)} size={64} tex={'\\dfrac{4}{25}+\\dfrac{4}{25}=\\dfrac{8}{25}'} />
      <Tag x={X0 + 780} y={668} start={s(3, 0.6)} size={48} color={RD}>not all of these win</Tag>
      <Badges f={f} l={-1} r={-1} m={s(0, 0.45)} />
    </>
  );
};

// ---------- Scene: sol1-trade ----------
const Track: React.FC<{ x0: number; y: number; dot: number; color: string; flip?: number; op?: number; labels?: number; dotOp?: number }> = ({ x0, y, dot, color, flip = 0, op = 1, labels = 1, dotOp = 1 }) => {
  const cx = x0 + 200;
  const sx = Math.cos(Math.PI * flip);
  const flipped = sx < 0;
  return (
    <g opacity={op}>
      <g transform={`translate(${cx} 0) scale(${sx} 1) translate(${-cx} 0)`}>
        <Rc x={x0} y={y - 10} w={400} h={20} rx={10} fill="#d9deea" />
        {[0, 1, 2, 3, 4].map((k) => <Ln key={k} a={[x0 + 100 * k, y - 18]} b={[x0 + 100 * k, y + 18]} color={C.muted} sw={4} />)}
        <Dot x={x0 + dot * 100} y={y} r={22} color={color} op={dotOp} />
      </g>
      <T x={x0} y={y + 46} size={48} fill={C.muted} halo={false} op={labels}>{flipped ? '4' : '0'}</T>
      <T x={x0 + 400} y={y + 46} size={48} fill={C.muted} halo={false} op={labels}>{flipped ? '0' : '4'}</T>
    </g>
  );
};
const Trade: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const LX = 330, RX = 1320;
  const lab = ease(f, s(1, 0.1), 12);
  const l2 = ease(f, s(2, 0.05), 12);
  const rc = ease(f, s(2, 0.45), 12);
  const flip = ease(f, s(2, 0.5), 22);
  const upTo4 = ease(f, s(4, 0.05), 12);
  const l6 = ease(f, s(6, 0.0), 12);
  const panel = 1 - l6;
  const boxes = ease(f, s(4, 0.05), 12) * panel;
  const bar = ease(f, s(5, 0.3), 14);
  return (
    <>
      <div style={{ opacity: panel }}>
        <Eq x={80} y={232} start={0} size={56} tex={'\\text{left}+\\text{right}\\le4\\;?'} />
        <Tag x={650} y={240} start={s(0, 0.5)} size={56} color={PU}>trade</Tag>
        <div style={{ position: 'absolute', left: 900, top: 225, opacity: lab }}>
          <div style={{ background: C.violetSoft, border: `4px solid ${PU}`, borderRadius: 22, padding: '4px 24px', whiteSpace: 'nowrap' }}>
            <Tex tex={'\\text{length}\\to4-\\text{length}'} size={52} />
          </div>
        </div>
      </div>
      <Stage>
        <g opacity={panel}>
          <T x={80} y={378} size={48} anchor="start" fill={PU} op={lab}>left end</T>
          <T x={80} y={478} size={48} anchor="start" fill={BL} op={lab}>right end</T>
          <g opacity={lab}>
            <Track x0={LX} y={378} dot={1} color={PU} labels={lab} dotOp={l2} />
            <Track x0={LX} y={478} dot={2} color={BL} labels={0} dotOp={l2} />
          </g>
          <g opacity={rc}>
            <T x={1080} y={378} size={48} anchor="start" fill={PU}>left end</T>
            <T x={1080} y={478} size={48} anchor="start" fill={BL}>right end</T>
            <Track x0={RX} y={378} dot={1} color={PU} flip={flip} labels={1} />
            <Track x0={RX} y={478} dot={2} color={BL} flip={flip} labels={0} />
          </g>
          <g opacity={ease(f, s(2, 0.45), 10)}>
            <Ln a={[790, 428]} b={[1030, 428]} color={PU} sw={8} />
            <path d="M 1006 404 L 1030 428 L 1006 452" stroke={PU} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g opacity={boxes}>
            <Rc x={50} y={338} w={730} h={340} rx={24} stroke={GN} sw={5} />
            <Rc x={1050} y={338} w={730} h={340} rx={24} stroke={RD} sw={5} />
          </g>
          <Rc x={560} y={750} w={400 * bar} h={80} fill={GN} fo={0.85} op={bar} rx={0} />
          <Rc x={960} y={750} w={400 * bar} h={80} fill={RD} fo={0.85} op={bar} />
        </g>
      </Stage>
      <div style={{ opacity: panel }}>
        <Eq x={110} y={525} start={s(2, 0.25)} size={60} tex={'1+2=3'} />
        <Tag x={470} y={527} start={s(2, 0.32)} size={50} color={GN}>wins</Tag>
        <Eq x={1110} y={525} start={s(2, 0.8)} size={60} tex={'3+2=5'} />
        <Tag x={1480} y={527} start={s(2, 0.86)} size={50} color={RD}>loses</Tag>
        <Eq x={1110} y={612} start={s(2, 0.62)} size={48} color={C.muted} tex={'4-1=3\\quad4-2=2'} />
        <Tag x={840} y={368} start={s(2, 0.45)} size={48} color={PU}>trade</Tag>
        <Eq x={775} y={518} start={s(3, 0.1)} size={50} tex={'3+5=8'} opacity={1 - upTo4} />
        <Eq x={960} y={695} start={s(3, 0.5)} size={52} center tex={'\\text{below }4\\;\\leftrightarrow\\;\\text{above }4'} opacity={1 - upTo4} />
        <Tag x={960} y={695} start={s(4, 0.2)} size={52} center color={C.ink} opacity={1 - ease(f, s(5, 0.05), 8)}>equally likely</Tag>
              </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 684, textAlign: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, s(5, 0.05), 12) * panel, background: C.bg }}>
        exactly 4: probability 0
      </div>
      <div style={{ opacity: bar * panel }}>
        <Eq x={760} y={745} start={s(5, 0.35)} size={56} color="#fff" tex={'1/2'} center />
        <Eq x={1160} y={745} start={s(5, 0.35)} size={56} color="#fff" tex={'1/2'} center />
      </div>
      <Eq x={960} y={440} start={s(6, 0.05)} size={84} center tex={'\\dfrac12\\times\\dfrac{8}{25}=\\dfrac{4}{25}'} opacity={l6} />
      <Badges f={f} l={-1} r={-1} m={s(0, 0.4)} mText={f >= s(6, 0.6) ? '4/25' : '?'} mChange={s(6, 0.6)} />
    </>
  );
};

// ---------- Scene: sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const u = 120, x0 = 200, y = 420;
  const b1 = ease(f, s(0, 0.2), 16), b2 = ease(f, s(0, 0.4), 16);
  return (
    <>
      <Stage>
        <Stick x0={x0} u={u} y={y} ticks={[0, 10]} />
        <Rc x={x0 + 10 * u} y={y - 4} w={2 * u} h={78} rx={8} fill={RD} fo={0.15} stroke={RD} sw={4} dash="12 8" op={ease(f, s(0, 0.7), 12)} />
        <g opacity={b1}><Rc x={x0} y={y - 130} w={6 * u} h={70} rx={10} fill={PU} /><T x={x0 + 3 * u} y={y - 93} size={52} fill="#fff" halo={false}>6</T></g>
        <g opacity={b2}><Rc x={x0 + 6 * u + 3} y={y - 130} w={6 * u} h={70} rx={10} fill={BL} /><T x={x0 + 9 * u} y={y - 93} size={52} fill="#fff" halo={false}>6</T></g>
        <Ln a={[x0 + 10 * u, y - 150]} b={[x0 + 10 * u, y + 100]} color={RD} sw={6} dash="10 8" op={ease(f, s(0, 0.7), 12)} />
      </Stage>
      <Eq x={x0} y={560} start={s(0, 0.7)} size={72} tex={'6+6=12>10'} />
      <Eq x={840} y={600} start={s(1, 0.4)} size={72} tex={'3\\times\\dfrac{4}{25}=\\dfrac{12}{25}'} />
      <Answer x={1640} y={680} start={s(1, 1)} text="D  12/25" />
      <Badges f={f} l={-1} m={-1} r={-1} mText="4/25" />
    </>
  );
};

// ---------- the map ----------
const MX = (a: number) => 200 + 60 * a;
const MY = (b: number) => 780 - 60 * b;
const MapBase: React.FC<{ f: number; draw?: number; fade?: number; ax?: number; ay?: number }> = ({ f, draw = 1, fade = 1, ax = 1, ay = 1 }) => (
  <g>
    <Rc x={MX(0)} y={MY(10)} w={600} h={600} fill="#fff" fo={0.7} />
    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => (
      <g key={k} opacity={draw}>
        <Ln a={[MX(k), MY(0)]} b={[MX(k), MY(10)]} color={GRIDC} sw={2.5} />
        <Ln a={[MX(0), MY(k)]} b={[MX(10), MY(k)]} color={GRIDC} sw={2.5} />
      </g>
    ))}
    <Rc x={MX(0)} y={MY(10)} w={600} h={600} stroke={C.ink} sw={4} op={draw} />
    {[0, 4, 6, 10].map((k) => (
      <g key={k} opacity={fade}>
        <T x={MX(k)} y={820} size={48} fill={C.muted} halo={false}>{k}</T>
        <T x={166} y={MY(k)} size={48} fill={C.muted} halo={false} anchor="end">{k}</T>
      </g>
    ))}
    <Ln a={[MX(0), MY(0) + 4]} b={[MX(10) + 36, MY(0) + 4]} color={PU} sw={8} prog={ax} />
    <Ln a={[MX(0) - 4, MY(0)]} b={[MX(0) - 4, MY(10) - 36]} color={BL} sw={8} prog={ay} />
    <T x={MX(10) + 50} y={MY(0) + 10} size={48} anchor="start" fill={PU} op={ax}>first cut</T>
    <T x={96} y={MY(5)} size={48} fill={BL} op={ay} rot={-90}>second cut</T>
  </g>
);

// ---------- Scene: sol2-map ----------
const MapScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ax = ease(f, s(0, 0.25), 24), ay = ease(f, s(0, 0.55), 24);
  const dots: Pt[] = [[2, 9], [7, 3], [3, 7]];
  const sx0 = 950, su = 80;
  return (
    <>
      <Stage>
        <MapBase f={f} draw={ease(f, s(0, 0.1), 16)} ax={ax} ay={ay} />
        {dots.map((d, i) => <Dot key={i} x={MX(d[0])} y={MY(d[1])} r={16} color={C.ink} op={ease(f, s(1, 0.15 + 0.2 * i), 8) * (1 - ease(f, s(2, 0.05), 8))} />)}
        <g opacity={ease(f, s(1, 0.55), 14) * (1 - ease(f, s(2, 0.05), 8))}>
          <Ln a={[MX(2), MY(9)]} b={[sx0 + 2 * su, 250]} color={C.muted} sw={4} dash="8 8" />
          <Stick x0={sx0} u={su} y={250} h={50} cuts={[2, 9]} showLen />
        </g>
        <Rc x={MX(6)} y={MY(10)} w={240} h={240} fill={PU} fo={0.4} stroke={PU} sw={6} op={ease(f, s(2, 0.3), 14)} />
        <Rc x={MX(0)} y={MY(4)} w={240} h={240} fill={BL} fo={0.4} stroke={BL} sw={6} op={ease(f, s(3, 0.25), 14)} />
        <T x={MX(8)} y={MY(8)} size={64} op={ease(f, s(2, 0.6), 10)}>16</T>
        <T x={MX(2)} y={MY(2)} size={64} op={ease(f, s(3, 0.55), 10)}>16</T>
      </Stage>
      <Eq x={950} y={340} start={s(1, 0.7)} size={60} tex={'\\text{area}=10\\times10=100'} />
      <Tag x={950} y={160} start={s(2, 0.1)} size={48} color={PU} opacity={0}>{' '}</Tag>
      <Tag x={950} y={440} start={s(2, 0.15)} size={48} color={PU}>left piece: both cuts ≥ 6</Tag>
      <Eq x={950} y={500} start={s(2, 0.6)} size={60} color={PU} tex={'4\\times4=16'} />
      <Tag x={950} y={600} start={s(3, 0.1)} size={48} color={BL}>right piece: both cuts ≤ 4</Tag>
      <Eq x={950} y={655} start={s(3, 0.6)} size={60} color={BL} tex={'4\\times4=16'} />
    </>
  );
};

// ---------- Scene: sol2-corners ----------
const TRI1: Pt[] = [[0, 6], [0, 10], [4, 10]];
const TRI2: Pt[] = [[6, 0], [10, 0], [10, 4]];
const path = (ps: Pt[]) => `M ${ps.map((p) => `${MX(p[0])} ${MY(p[1])}`).join(' L ')} Z`;
const Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pulse = (i: number, t = 0.1) => (f >= s(i, t) && f < s(i, t) + 40 ? 0.2 * Math.max(0, Math.sin(((f - s(i, t)) / 40) * Math.PI)) : 0);
  const tri1 = ease(f, s(2, 0.5), 16);
  const tri2 = ease(f, s(3, 0.55), 16);
  const lastP = f >= s(6, 0) ? 0.25 * Math.max(0, Math.sin(((f - s(6, 0)) / 50) * Math.PI)) : 0;
  const sqs = 0.35;
  return (
    <>
      <Stage>
        <MapBase f={f} />
        <Rc x={MX(6)} y={MY(10)} w={240} h={240} fill={PU} fo={sqs + lastP} stroke={PU} sw={6} />
        <Rc x={MX(0)} y={MY(4)} w={240} h={240} fill={BL} fo={sqs + lastP} stroke={BL} sw={6} />
        <path d={path(TRI1)} fill={OR} fillOpacity={0.5 * tri1 + pulse(0, 0.0) + lastP} stroke={OR} strokeWidth={6} opacity={Math.max(tri1, pulse(0, 0))} />
        <path d={path(TRI2)} fill={OR} fillOpacity={0.5 * tri2 + lastP} stroke={OR} strokeWidth={6} opacity={tri2} />
        <g opacity={ease(f, s(1, 0.3), 12)}>
          <Ln a={[MX(0), MY(6)]} b={[MX(0), MY(10)]} color={OR} sw={14} prog={ease(f, s(1, 0.3), 20)} />
          <T x={MX(0) + 40} y={MY(6)} size={48} fill={OR} anchor="start">6</T>
          <T x={MX(0) + 40} y={MY(10) + 34} size={48} fill={OR} anchor="start">10</T>
        </g>
        <Dot x={MX(4)} y={MY(10)} r={16} color={C.ink} op={ease(f, s(2, 0.3), 8)} />
        <T x={MX(4) + 30} y={MY(10) - 36} size={48} anchor="start" op={ease(f, s(2, 0.35), 8) * (1 - tri1)}>10</T>
        <T x={MX(1.2)} y={MY(7.9)} size={52} op={ease(f, s(3, 0.35), 10)}>8</T>
        <T x={MX(9)} y={MY(1.3)} size={52} op={ease(f, s(3, 0.8), 10)}>8</T>
      </Stage>
      <Tag x={950} y={140} start={s(0, 0.4)} size={48} color={OR} opacity={1 - ease(f, s(6, 0.05), 8)}>middle piece: cuts 6+ apart</Tag>
      <Eq x={950} y={225} start={s(3, 0.2)} size={58} tex={'\\dfrac12\\times4\\times4=8'} />
      <Eq x={950} y={390} start={s(4, 0.2)} size={58} tex={'8+8=16'} />
      <Pill x={940} y={480} start={s(4, 0.55)} color={PU}>left 16</Pill>
      <Pill x={1200} y={480} start={s(4, 0.65)} color={OR}>middle 16</Pill>
      <Pill x={1540} y={480} start={s(4, 0.75)} color={BL}>right 16</Pill>
      <Eq x={950} y={595} start={s(5, 0.2)} size={58} tex={'16+16+16=48'} />
      <Eq x={950} y={675} start={s(5, 0.55)} size={62} tex={'\\dfrac{48}{100}=\\dfrac{12}{25}'} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Tick x={1420} y={755} op={ease(f, s(5, 0.8), 10)} r={34} />
      </svg>
      <div style={{ position: 'absolute', left: 950, top: 130, opacity: ease(f, s(6, 0.15), 14) }}>
        <div style={{ background: C.violetSoft, border: `4px solid ${PU}`, borderRadius: 24, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>Map: see that nothing overlaps</div>
      </div>
    </>
  );
};

// ---------- Scene: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const lit = f < s(1) ? 0 : f < s(2) ? 1 : f < s(3) ? 2 : 3;
  const litIdx = [0, 1, 2, 4][lit];
  const y = 580;
  const show = (k: number) => (lit === k ? 1 : 0);
  const early = lit <= 1 ? 1 : 0;
  const l4 = ease(f, s(4, 0.1), 12);
  const cutsOn = f >= s(4, 0.2);
  return (
    <>
      <ChoiceRow x={160} y={130} start={() => 0} size={48} lit={litIdx} dim />
      <div style={{ opacity: early }}>
        <Pill x={BX[0]} y={315} start={s(0, 0.4)} color={PU}>left 4/25</Pill>
        <Pill x={BX[1]} y={315} start={s(0, 0.5)} color={OR} hollow>middle ?</Pill>
        <Pill x={BX[2]} y={315} start={s(0, 0.6)} color={BL} hollow={lit === 0}>{lit === 0 ? 'right ?' : 'right 4/25'}</Pill>
      </div>
      <Eq x={X0} y={470} start={s(1, 0.3)} size={60} color={RD} tex={'\\dfrac{4}{25}+\\dfrac{4}{25}=\\dfrac{8}{25}'} opacity={show(1)} />
      <Tag x={BX[1] + 10} y={400} start={s(1, 0.6)} size={52} color={RD} opacity={show(1)}>forgot me!</Tag>
      <div style={{ opacity: show(2) + show(3) }}>
        <Eq x={X0} y={300} start={s(2, 0.2)} size={64} color={RD} tex={'\\dfrac{6}{10}\\times\\dfrac{6}{10}=\\dfrac{9}{25}'} opacity={show(2)} />
        <Eq x={X0} y={300} start={s(3, 0.15)} size={64} color={RD} tex={'\\dfrac{8}{10}\\times\\dfrac{8}{10}=\\dfrac{16}{25}'} opacity={show(3)} />
      </div>
      <Stage>
        <g opacity={show(2) + show(3)}>
          <Stick y={y} ticks={[0, 4, 6, 10]} />
          <Rc x={X0} y={y - 4} w={6 * U} h={78} rx={8} fill={GREY} fo={0.8} op={show(2)} />
          <T x={X0 + 3 * U} y={y + 37} size={52} fill="#fff" op={show(2)} halo={false}>6</T>
          <Rc x={X0 + 6 * U} y={y - 4} w={4 * U} h={78} rx={8} fill={GN} fo={0.1} stroke={GN} sw={6} op={show(2)} />
          <Brace x1={X0 + 6 * U} x2={X0 + 10 * U} y={y + 172} ly={44} label="4 units, not 6" color={GN} op={ease(f, s(2, 0.7), 12) * show(2)} />
          <Rc x={X0} y={y - 4} w={4 * U} h={78} rx={8} fill={RD} fo={0.1} stroke={RD} sw={6} op={show(3)} />
          <Rc x={X0 + 6 * U} y={y - 4} w={4 * U} h={78} rx={8} fill={RD} fo={0.1} stroke={RD} sw={6} op={show(3)} />
        </g>
        <g opacity={show(3) * ease(f, s(4, 0.05), 10)}>
          {cutsOn && <Stick y={y} cuts={[3, 7]} showLen />}
          <Cuts at={[3, 7]} start={[s(4, 0.2), s(4, 0.28)]} y={y} f={f} />
          <T x={X0 + 5 * U} y={y - 100} size={52} fill={RD} op={ease(f, s(4, 0.55), 10)}>loses</T>
        </g>
      </Stage>
      <Eq x={1000} y={320} start={s(4, 0.1)} size={56} color={RD} tex={'4+4=8\\text{ of }10\\text{ units}'} opacity={show(3) * l4} />
    </>
  );
};

// ---------- Scene: variant ----------
const TU = 1400 / 12;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 120, width: 1640, height: 700, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) }} />
      <Text x={200} y={145} w={1500} size={64} weight={900} color={PU} style={fadeUp(f, 4)}>Your turn!</Text>
      <Text x={200} y={240} w={1520} size={56} weight={800} style={{ ...fadeUp(f, at(scene, 0, 0.2)), lineHeight: 1.3 }}>
        Stick of length <b>12</b>. <span style={{ color: RD }}>Every</span> piece shorter than <Mark on={at(scene, 1, 0.3)}>8</Mark>: probability = ?
      </Text>
      <Stage>
        <Stick x0={X0} u={TU} len={12} y={450} ticks={[0, 12]} op={ease(f, at(scene, 0, 0.3), 14)} />
      </Stage>
      <Eq x={960} y={640} start={at(scene, 1, 0.35)} size={76} center tex={'\\text{every piece}<8'} />
    </>
  );
};

// ---------- Scene: variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const y = 330;
  const chips = ease(f, 0, 12) * (1 - ease(f, s(1, 0.05), 10));
  const zone = ease(f, s(1, 0.25), 14);
  return (
    <>
      <div style={{ opacity: chips }}>
        <div style={{ position: 'absolute', left: 200, top: 160, background: C.card, border: `5px solid ${GN}`, borderRadius: 24, padding: '6px 28px', whiteSpace: 'nowrap', ...fadeUp(f, 4) }}><Tex tex={'\\text{every piece}<8'} size={54} /></div>
        <div style={{ position: 'absolute', left: 900, top: 160, ...fadeUp(f, s(0, 0.4)) }}><Tex tex={'\\leftrightarrow'} size={64} /></div>
        <div style={{ position: 'absolute', left: 1080, top: 160, background: C.card, border: `5px solid ${RD}`, borderRadius: 24, padding: '6px 28px', whiteSpace: 'nowrap', ...fadeUp(f, s(0, 0.55)) }}><Tex tex={'\\text{some piece}\\ge8'} size={54} /></div>
      </div>
      <Stage>
        <Stick x0={X0} u={TU} len={12} y={y} ticks={[0, 4, 8, 12]} />
        <Rc x={X0 + 8 * TU} y={y - 4} w={4 * TU} h={78} rx={8} fill={GN} fo={0.1} stroke={GN} sw={6} op={zone} />
        <Brace x1={X0} x2={X0 + 8 * TU} y={y - 60} ly={-40} label="no cut here" color={PU} op={ease(f, s(1, 0.15), 12)} />
      </Stage>
      <Eq x={X0} y={505} start={s(1, 0.6)} size={60} tex={'\\dfrac{4}{12}=\\dfrac13'} />
      <Eq x={X0} y={665} start={s(2, 0.1)} size={60} tex={'\\dfrac13\\times\\dfrac13=\\dfrac19'} />
      <Badges f={f} l={s(3, 0.1)} m={s(3, 0.25)} r={s(3, 0.4)} mText="1/9" text="1/9" />
      <Eq x={1000} y={470} start={s(3, 0.6)} size={56} tex={'8+8=16>12'} />
      <Eq x={1000} y={575} start={s(4, 0.15)} size={52} tex={'3\\times\\dfrac19=\\dfrac13'} />
      <Eq x={1400} y={575} start={s(5, 0.4)} size={52} tex={'1-\\dfrac13=\\dfrac23'} />
      <Answer x={1560} y={775} start={s(5, 1)} text="2/3" />
    </>
  );
};

// ---------- Scene: recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Stick y={420} cuts={[2.5, 7]} showLen />
        <Tick x={X0 + 1.25 * U} y={350} r={36} op={ease(f, s(0, 0.25), 8)} />
        <Tick x={X0 + 8.5 * U} y={350} r={36} op={ease(f, s(0, 0.5), 8)} />
        <Tick x={X0 + 4.75 * U} y={350} r={36} op={ease(f, s(0, 0.8), 8)} />
      </Stage>
      <Eq x={960} y={580} start={s(1, 0.05)} size={64} center tex={'\\text{more than half}\\;\\Rightarrow\\;\\text{only one long piece}'} />
      <Eq x={960} y={690} start={s(1, 0.6)} size={64} center color={PU} tex={'\\text{add the three chances}'} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-ends': Ends,
  'sol1-middle': Middle,
  'sol1-trade': Trade,
  'sol1-answer': Answer1,
  'sol2-map': MapScene,
  'sol2-corners': Corners,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): stick of 10 cut twice, pieces pulled apart, scissors over the gaps. No lengths, no answer.
export const Thumb: React.FC = () => {
  const u = 51, g = 40, x0 = 25, y = 290, h = 90;
  const b = [0, 2.5, 7, 10];
  const xs = [0, 1, 2].map((i) => x0 + b[i] * u + i * g);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Long', <span key="e" style={{ color: RD }}>Enough?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        {[0, 1, 2].map((i) => <rect key={i} x={xs[i]} y={y} width={(b[i + 1] - b[i]) * u} height={h} rx={16} fill={PC[i]} />)}
        {[0, 1].map((i) => {
          const gx = xs[i] + (b[i + 1] - b[i]) * u + g / 2;
          return <text key={i} x={gx} y={y - 40} fontSize={84} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>✂</text>;
        })}
        <path d={`M ${x0} ${y + h + 40} L ${x0} ${y + h + 60} L ${x0 + 10 * u + 2 * g} ${y + h + 60} L ${x0 + 10 * u + 2 * g} ${y + h + 40}`} stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={x0 + (10 * u + 2 * g) / 2} y={y + h + 130} fontSize={84} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={NUNITO}>10</text>
      </svg>
    </ThumbFrame>
  );
};
