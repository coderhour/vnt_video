import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-squares-equal-4x';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const XC = '#7b61ff'; // x
const YC = '#0cc281'; // y
const DC = '#e08a00'; // d
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#9aa0b0';
const NEVER = 99999;
const TXT = '#333';

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = TXT }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 42, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Pilltag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = XC, size = 42, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tex: string; size?: number }> = ({ x, y, start, out, color = YC, tex, size = 58 }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `6px solid ${color}`, borderRadius: 22, padding: '8px 26px', background: color === XC ? 'rgba(123,97,255,0.12)' : 'rgba(12,194,129,0.14)', display: 'inline-block' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XBadge: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const CheckBadge: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- the oval / circle figure ----------
// grid x -1..9, y -1..5, 80 px per unit, origin at (180, 640), y up
const OX = 180;
const OY = 640;
const U = 80;
const PX = (x: number, y: number): [number, number] => [OX + U * x, OY - U * y];
const R8 = Math.sqrt(8);

const curvePath = (k: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const y = 2 + R8 * Math.sin(t);
    const x = 2 + R8 * Math.cos(t) + k * y;
    const [px, py] = PX(x, y);
    pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return pts.join(' ') + ' Z';
};

type Dot = { x: number; y: number; start: number; label?: string; dx?: number; dy?: number; anchor?: 'start' | 'end' | 'middle' };
type Scan = [number, number][]; // [frame, y]: the line jumps to y at that frame

const Figure: React.FC<{
  k?: number;
  ticks?: number; // frame the tick labels appear (NEVER = no ticks)
  dots?: Dot[];
  scan?: Scan;
  band?: number; // frame the y 0..4 band fades in
  square?: number; // frame the square outline fades in
  axisD?: boolean;
  opacity?: number;
  q?: number; // frame the "?" arrows appear
}> = ({ k = 1, ticks = NEVER, dots = [], scan, band = NEVER, square = NEVER, axisD = false, opacity = 1, q = NEVER }) => {
  const f = useCurrentFrame();
  const moving = k > 0.001 && k < 0.999;
  const gridOn = !moving;
  const sc = scan ? [...scan].reverse().find((s) => f >= s[0]) : undefined;
  const yv = sc ? sc[1] : undefined;
  const hit = yv === 0 || yv === 4;
  const lineOp = sc ? ease(f, sc[0], 4) : 0;
  const bandO = ease(f, band, 14);
  const sqO = ease(f, square, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity }}>
      <rect x={100} y={240} width={800} height={480} fill="#fff" stroke={C.line} strokeWidth={3} rx={6} />
      {gridOn &&
        Array.from({ length: 11 }, (_, i) => i - 1).map((x) => <line key={`gx${x}`} x1={PX(x, -1)[0]} y1={240} x2={PX(x, -1)[0]} y2={720} stroke={C.line} strokeWidth={2} />)}
      {gridOn &&
        Array.from({ length: 7 }, (_, i) => i - 1).map((y) => <line key={`gy${y}`} x1={100} y1={PX(0, y)[1]} x2={900} y2={PX(0, y)[1]} stroke={C.line} strokeWidth={2} />)}
      {bandO > 0 && <rect x={100} y={PX(0, 4)[1]} width={800} height={U * 4} fill={YC} opacity={0.12 * bandO} />}
      <line x1={100} y1={OY} x2={900} y2={OY} stroke={TXT} strokeWidth={4} />
      <line x1={OX} y1={240} x2={OX} y2={720} stroke={TXT} strokeWidth={4} />
      {bandO > 0 && [0, 4].map((y) => <line key={y} x1={100} y1={PX(0, y)[1]} x2={900} y2={PX(0, y)[1]} stroke={YC} strokeWidth={6} opacity={bandO} />)}
      <path d={curvePath(k)} fill={moving ? 'none' : 'rgba(123,97,255,0.08)'} stroke={XC} strokeWidth={7} />
      {yv !== undefined && lineOp > 0 && (
        <g opacity={lineOp}>
          <line x1={100} y1={PX(0, yv)[1]} x2={900} y2={PX(0, yv)[1]} stroke={hit ? OK : GREY} strokeWidth={8} />
          <rect x={104} y={PX(0, yv)[1] - 58} width={140} height={50} rx={25} fill={hit ? OK : GREY} />
          <text x={174} y={PX(0, yv)[1] - 20} fontSize={38} fontWeight={900} fill="#fff" textAnchor="middle">{`y = ${yv < 0 ? '−' : ''}${Math.abs(yv)}`}</text>
        </g>
      )}
      {gridOn && ticks < NEVER && (
        <g opacity={ease(f, ticks, 10)} fontSize={40} fontWeight={800} fill={C.muted}>
          <text x={PX(4, 0)[0]} y={OY + 44} textAnchor="middle">4</text>
          <text x={PX(8, 0)[0]} y={OY + 44} textAnchor="middle">8</text>
          <text x={OX - 14} y={PX(0, 4)[1] + 14} textAnchor="end">4</text>
        </g>
      )}
      {(!moving) && (
        <>
          <text x={910} y={OY + 14} fontSize={46} fontWeight={900} fill={axisD ? DC : XC}>{axisD ? 'd' : 'x'}</text>
          <text x={OX + 16} y={284} fontSize={46} fontWeight={900} fill={YC}>y</text>
        </>
      )}
      {sqO > 0 && (
        <polygon points={[PX(0, 0), PX(4, 0), PX(4, 4), PX(0, 4)].map((p) => p.join(',')).join(' ')} fill="rgba(224,138,0,0.10)" stroke={DC} strokeWidth={6} strokeDasharray="14 10" opacity={sqO} />
      )}
      {q < NEVER && (
        <g opacity={ease(f, q, 10)} fontSize={44} fontWeight={900} fill={RED}>
          <text x={PX(7, 0)[0]} y={222} textAnchor="middle">↑ ?</text>
          <text x={PX(7, 0)[0]} y={770} textAnchor="middle">↓ ?</text>
        </g>
      )}
      {dots.map((d, i) => {
        const s = pop(f, d.start, 30);
        if (s <= 0) return null;
        const [px, py] = PX(d.x - d.y + k * d.y, d.y);
        return (
          <g key={i}>
            <circle cx={px} cy={py} r={16 * s} fill={RED} stroke="#fff" strokeWidth={4} />
            {d.label && gridOn && (
              <text x={px + (d.dx ?? 0)} y={py + (d.dy ?? -26)} fontSize={44} fontWeight={900} fill={TXT} textAnchor={d.anchor ?? 'middle'} opacity={Math.min(1, s)} stroke="#fff" strokeWidth={8} paintOrder="stroke">
                {d.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const FOUR = (starts: number[], labels = true): Dot[] => [
  { x: 4, y: 0, start: starts[0], label: labels ? '(4, 0)' : undefined, dy: 112 },
  { x: 0, y: 0, start: starts[1], label: labels ? '(0, 0)' : undefined, dy: 112 },
  { x: 8, y: 4, start: starts[2], label: labels ? '(8, 4)' : undefined, dx: 30, dy: -30 },
  { x: 4, y: 4, start: starts[3], label: labels ? '(4, 4)' : undefined, dx: -18, dy: -26, anchor: 'end' },
];

// ---------- question card + choices ----------
const CHOICES = ['16', '24', '28', '32', '40'];
type CState = { kind: 'bad' | 'ok'; from: number };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; lit?: (i: number) => number; state?: (CState | undefined)[] }> = ({ x, y, start, size = 52, lit, state }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((v, i) => {
        const l = lit ? ease(f, lit(i), 6) * (1 - ease(f, lit(i) + 24, 10)) : 0;
        const st = state?.[i];
        const sp = st ? ease(f, st.from, 10) : 0;
        const col = st ? (st.kind === 'bad' ? RED : OK) : DC;
        const a = Math.max(l, sp);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: st && sp > 0 ? (st.kind === 'bad' ? 'rgba(239,67,67,0.12)' : 'rgba(33,196,93,0.18)') : C.card, border: `5px solid ${a > 0 ? col : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; eqSize: number; l1: number; eq: number; m?: number[]; mEq?: number }> = ({ x, y, w, size, eqSize, l1, eq, m = [NEVER, NEVER], mEq = NEVER }) => {
  const f = useCurrentFrame();
  if (f < Math.min(l1, eq) - 12) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={fadeUp(f, l1)}>
        What is the <Mark on={m[0]}>sum of <Tex tex="x + y" size={size + 4} /></Mark> over all <Mark on={m[1]}>ordered pairs <Tex tex="(x, y)" size={size + 4} /> of integers</Mark> that satisfy
      </div>
      <div style={{ ...fadeUp(f, eq), textAlign: 'center', margin: '8px 0 2px', whiteSpace: 'nowrap' }}>
        <Mark on={mEq}><Tex tex={T`x^2 - 2xy + 2y^2 = 4x`} size={eqSize} /></Mark>
      </div>
    </div>
  );
};

// ---------- intro ----------
const BlankCard: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 10, background: C.card, borderRadius: 24, padding: '14px 26px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', whiteSpace: 'nowrap' }}>
    (<span style={{ width: 70, height: 70, border: `5px dashed ${GREY}`, borderRadius: 14 }} />,<span style={{ width: 70, height: 70, border: `5px dashed ${GREY}`, borderRadius: 14 }} />)
  </div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const cross = ease(f, L(0, 0.35), 10);
  const cards = [0, 1, 2, 3];
  return (
    <>
      <Figure />
      <Eq x={100} y={125} tex={T`x^2 - 2xy + 2y^2 = 4x`} size={76} start={-20} />
      <div style={{ position: 'absolute', left: 1180, top: 190, width: 260, height: 220, background: C.card, borderRadius: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, boxShadow: '0 10px 32px rgba(30,40,80,0.12)', border: `6px solid ${cross > 0 ? RED : 'transparent'}` }}>
        16
        <svg width={260} height={220} style={{ position: 'absolute', left: -6, top: -6 }}>
          <path d="M40 30 L220 190 M220 30 L40 190" stroke={RED} strokeWidth={22} strokeLinecap="round" opacity={cross} strokeDasharray={400} strokeDashoffset={400 * (1 - cross)} />
        </svg>
      </div>
      {cards.map((i) => (
        <Fade key={i} start={L(1, 0.1 + 0.1 * i)} style={{ left: 970 + (i % 2) * 360, top: 580 + Math.floor(i / 2) * 138 }}>
          <BlankCard x={0} y={0} />
        </Fade>
      ))}
      <Fade start={L(1, 0.5)} style={{ left: 1260, top: 440 }}>
        <svg width={120} height={140}>
          <path d="M60 135 L60 20 M25 55 L60 18 L95 55" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Fade>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Figure />
      <QCard x={960} y={130} w={920} size={42} eqSize={66} l1={0} eq={0} m={[L(0, 0.2), L(0, 0.55)]} mEq={L(1, 0.3)} />
      <ChoiceRow x={960} y={520} size={50} start={(i) => L(2, 0.1 + 0.15 * i)} lit={(i) => L(2, 0.1 + 0.15 * i)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const ints = [-3, -2, -1, 0, 1, 2, 3];
  const chip = (t: React.ReactNode, i: number, hot = false) => (
    <Fade key={i} start={L(1, 0.15 + 0.25 * i)} style={{ left: 100 + i * 590, top: 640 }}>
      <div style={{ background: hot ? DC : XC, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 52, fontWeight: 900, outline: hot ? `8px solid rgba(224,138,0,0.3)` : 'none' }}>{t}</div>
    </Fade>
  );
  return (
    <>
      <QCard x={100} y={130} w={1720} size={44} eqSize={66} l1={-20} eq={-20} />
      <Fade start={-20} style={{ left: 0, top: 440 }}>
        <svg width={1920} height={150}>
          <line x1={400} y1={70} x2={1520} y2={70} stroke={TXT} strokeWidth={6} />
          {ints.map((n, i) => {
            const lit = n <= 0 ? ease(f, L(0, 0.3 + 0.1 * (3 - n < 0 ? 0 : -n)), 10) : 0;
            const cx = 460 + i * 166;
            return (
              <g key={n}>
                <circle cx={cx} cy={70} r={26} fill={lit > 0 ? YC : '#fff'} stroke={lit > 0 ? YC : GREY} strokeWidth={6} />
                <text x={cx} y={140} fontSize={48} fontWeight={800} textAnchor="middle" fill={lit > 0 ? YC : TXT}>{n < 0 ? `−${-n}` : n}</text>
              </g>
            );
          })}
        </svg>
      </Fade>
      {chip('find every pair', 0)}
      {chip(<>find <Tex tex="x + y" size={52} color="#fff" /> each</>, 1, true)}
      {chip('add them all', 2)}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1180} size={42} eqSize={66} l1={-20} eq={-20} />
    <ChoiceRow x={100} y={520} size={46} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- sol1-tidy ----------
const Tidy: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o3 = L(3, 0.1);
  return (
    <>
      <Pilltag x={100} y={125} start={L(0, 0.05)} size={44} color={XC}>fix y, find x</Pilltag>
      <Eq x={100} y={215} tex={T`x^2 \textcolor{#7b61ff}{- 2xy} + 2y^2 \textcolor{#7b61ff}{- 4x} = 0`} size={64} start={L(0, 0.3)} out={o3} />
      <Eq x={100} y={315} tex={T`x^2 - (2y + 4)x + 2y^2 = 0`} size={64} start={L(1, 0.35)} out={o3} />
      <Eq x={1000} y={225} tex={T`-2xy - 4x = -(2y + 4)x`} size={46} start={L(1, 0.3)} out={o3} color={C.muted} />
      <Eq x={1000} y={330} tex={T`(2y + 4) \div 2 = y + 2`} size={50} start={L(2, 0.4)} out={o3} color={XC} />
      <Eq x={100} y={215} tex={T`x^2 - (2y + 4)x = -2y^2`} size={62} start={L(3, 0.1)} />
      <Eq x={100} y={315} tex={T`x^2 - (2y + 4)x \textcolor{#0cc281}{+ (y + 2)^2} = \textcolor{#0cc281}{(y + 2)^2} - 2y^2`} size={58} start={L(3, 0.5)} />
      <Eq x={100} y={410} tex={T`(x - (y + 2))^2 = (x - y - 2)^2`} size={60} start={L(4, 0.45)} />
      <Eq x={100} y={500} tex={T`(y + 2)^2 = y^2 + 4y + 4`} size={60} start={L(5, 0.5)} color={YC} />
      <Eq x={100} y={590} tex={T`y^2 + 4y + 4 - 2y^2 = 4 + 4y - y^2`} size={60} start={L(6, 0.35)} />
      <Boxed x={100} y={690} tex={T`(x - y - 2)^2 = 4 + 4y - y^2`} size={64} start={L(6, 0.75)} />
    </>
  );
};

// ---------- sol1-fence ----------
const FROWS = [-1, 0, 1, 2, 3, 4, 5];
const val = (y: number) => 4 + 4 * y - y * y;
const FenceTable: React.FC<{ starts: Record<number, number>; fence: number; dim: number }> = ({ starts, fence, dim }) => {
  const f = useCurrentFrame();
  const X = 960;
  const Y = 345;
  const HH = 56;
  const RH = 62;
  const W = [130, 320, 430];
  const offs = [0, 130, 450];
  const fo = ease(f, fence, 14);
  return (
    <div style={{ position: 'absolute', left: X, top: Y, width: 880, height: HH + 7 * RH }}>
      <div style={{ position: 'absolute', inset: 0, background: C.card, borderRadius: 24, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: W[0], height: HH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: YC }}><Tex tex="y" size={48} /></div>
      <div style={{ position: 'absolute', left: offs[1], top: 0, width: W[1], height: HH, display: 'flex', alignItems: 'center', justifyContent: 'center', color: XC }}><Tex tex={T`4 + 4y - y^2`} size={46} /></div>
      {FROWS.map((y, i) => {
        const s = starts[y];
        const o = ease(f, s, 8);
        const ok = y === 0 || y === 4;
        const isDim = !ok && y >= 1 && y <= 3 ? ease(f, dim, 12) * 0.65 : 0;
        const col = ok ? OK : GREY;
        return (
          <div key={y} style={{ position: 'absolute', left: 0, top: HH + i * RH, width: 880, height: RH, opacity: (1 - isDim) }}>
            {o > 0 && ok && <div style={{ position: 'absolute', left: 8, top: 3, width: 864, height: RH - 6, borderRadius: 16, background: 'rgba(33,196,93,0.16)', opacity: o }} />}
            {o > 0 && (
              <div style={{ opacity: o, display: 'flex', height: RH, alignItems: 'center' }}>
                <div style={{ width: W[0], textAlign: 'center', color: col }}><Tex tex={y < 0 ? `-${-y}` : `${y}`} size={50} /></div>
                <div style={{ width: W[1], textAlign: 'center', color: col }}><Tex tex={val(y) < 0 ? `-${-val(y)}` : `${val(y)}`} size={50} /></div>
                <div style={{ width: W[2], display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 40, color: col }}>
                  {ok && <Tex tex={T`= 2^2`} size={50} />}
                  {ok ? <CheckBadge size={44} /> : <XBadge size={40} />}
                </div>
              </div>
            )}
          </div>
        );
      })}
      {fo > 0 && <div style={{ position: 'absolute', left: -8, top: HH + 1 * RH - 4, width: 896, height: 5 * RH + 8, border: `7px solid ${DC}`, borderRadius: 22, opacity: fo }} />}
    </div>
  );
};

const Fence: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const scan: Scan = [
    [L(1, 0.45), 0],
    [L(2, 0.08), 1],
    [L(2, 0.3), 2],
    [L(2, 0.6), 3],
    [L(3, 0.05), 4],
    [L(3, 0.58), 5],
    [L(4, 0.15), -1],
  ];
  const starts: Record<number, number> = { 0: L(1, 0.5), 1: L(2, 0.1), 2: L(2, 0.33), 3: L(2, 0.62), 4: L(3, 0.1), 5: L(3, 0.6), [-1]: L(4, 0.2) };
  const noScan = L(6, 0.3);
  const sc: Scan = [...scan, [noScan, 99]];
  const tagOut = L(5, 0);
  return (
    <>
      <Figure scan={sc.map((s) => s)} band={L(6, 0.4)} q={L(4, 0.5)} />
      <Boxed x={960} y={104} tex={T`(x - y - 2)^2 = 4 + 4y - y^2`} size={52} start={-20} color={XC} />
      <Fade start={L(0, 0.15)} out={tagOut} style={{ left: 960, top: 204, fontSize: 38, fontWeight: 800, color: XC }}>left: a whole number, squared</Fade>
      <Fade start={L(0, 0.55)} out={tagOut} style={{ left: 960, top: 248, fontSize: 38, fontWeight: 800, color: YC }}>right: must be a perfect square</Fade>
      <Eq x={960} y={208} tex={T`8 - (y - 2)^2 = 8 - (y^2 - 4y + 4)`} size={50} start={L(5, 0.3)} out={L(6, 0)} />
      <Eq x={960} y={268} tex={T`= 4 + 4y - y^2`} size={50} start={L(5, 0.65)} out={L(6, 0)} />
      <Eq x={960} y={208} tex={T`y = 5, -1: \; 8 - 3^2 = -1`} size={50} start={L(6, 0.1)} />
      <Eq x={960} y={268} tex={T`y = 6, -2: \; 8 - 4^2 = -8`} size={50} start={L(6, 0.25)} />
      <FenceTable starts={starts} fence={L(6, 0.4)} dim={L(6, 0.75)} />
    </>
  );
};

// ---------- sol1-pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Figure ticks={L(0, 0)} dots={FOUR([L(1, 0.5), L(1, 0.75), L(2, 0.8), L(2, 0.95)])} />
      <Eq x={960} y={125} tex={T`\textcolor{#0cc281}{y = 0}:\; (x - 2)^2 = 4`} size={56} start={L(0, 0.2)} />
      <Eq x={960} y={205} tex={T`x - 2 = 2 \text{ or } x - 2 = -2`} size={54} start={L(0, 0.6)} />
      <Eq x={960} y={285} tex={T`x = 4 \text{ or } x = 0`} size={56} start={L(1, 0.2)} color={XC} />
      <Eq x={960} y={385} tex={T`\textcolor{#0cc281}{y = 4}:\; (x - 6)^2 = 4`} size={56} start={L(2, 0.1)} />
      <Eq x={960} y={465} tex={T`x - 6 = 2 \text{ or } x - 6 = -2`} size={54} start={L(2, 0.35)} />
      <Eq x={960} y={545} tex={T`x = 8 \text{ or } x = 4`} size={56} start={L(2, 0.7)} color={XC} />
      <Eq x={960} y={640} tex={T`8^2 - 2 \cdot 8 \cdot 4 + 2 \cdot 4^2`} size={52} start={L(3, 0.25)} />
      <Fade start={L(3, 0.5)} style={{ left: 960, top: 715, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Tex tex={T`= 64 - 64 + 32 = 32 = 4 \cdot 8`} size={52} />
        <CheckBadge size={50} />
      </Fade>
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const rows = [
    ['(0, 0)', '0'],
    ['(4, 0)', '4'],
    ['(4, 4)', '8'],
    ['(8, 4)', '12'],
  ];
  return (
    <>
      <Figure ticks={-20} dots={FOUR([-20, -20, -20, -20])} />
      {rows.map(([p, s], i) => (
        <Fade key={p} start={L(0, 0.35 + 0.14 * i)} style={{ left: 960, top: 140 + i * 100, display: 'flex', alignItems: 'center', gap: 24, background: C.card, borderRadius: 22, padding: '6px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <Tex tex={p.replace('(', '(').replace(',', ',\\,')} size={58} />
          <Tex tex={T`\rightarrow`} size={50} color={C.muted} />
          <span style={{ fontSize: 62, fontWeight: 900, color: XC, display: 'inline-block', minWidth: 80, ...fadeUp(useCurrentFrame(), L(0, 0.45 + 0.14 * i)) }}>{s}</span>
        </Fade>
      ))}
      <Eq x={960} y={580} tex={T`0 + 4 + 8 + 12 = 24`} size={62} start={L(1, 0.2)} />
      <Fade start={L(1, 0.85)} style={{ left: 960, top: 730 }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 18, padding: '6px 34px', fontSize: 56, fontWeight: 900 }}>B &nbsp;24</div>
      </Fade>
      <Answer x={1640} y={300} value="24" start={L(1, 0.9)} chime={CHIME} />
    </>
  );
};

// ---------- sol2-split ----------
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const tile = (x: number) => (
    <Fade key={x} start={L(0, 0.45)} out={L(2, 0)} style={{ left: x, top: 135 }}>
      <div style={{ width: 120, height: 100, background: YC, borderRadius: 18, color: '#fff', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '100px' }}>y²</div>
    </Fade>
  );
  const o2 = L(2, 0);
  return (
    <>
      <Eq x={100} y={140} tex={T`x^2 - 2xy + 2y^2 = 4x`} size={60} start={-20} out={o2} />
      {tile(1130)}
      {tile(1270)}
      <Eq x={100} y={240} tex={T`x^2 - 2xy + \textcolor{#0cc281}{y^2} + \textcolor{#0cc281}{y^2} = 4x`} size={60} start={L(0, 0.3)} out={o2} />
      <Eq x={100} y={340} tex={T`(x - y)^2 + y^2 = 4x`} size={60} start={L(1, 0.5)} />
      <Eq x={1000} y={235} tex={T`d = x - y`} size={60} start={L(2, 0.25)} color={DC} />
      <Eq x={1000} y={335} tex={T`x = d + y`} size={60} start={L(2, 0.6)} />
      <Eq x={100} y={420} tex={T`4x = 4d + 4y`} size={60} start={L(3, 0.2)} color={C.muted} />
      <Eq x={100} y={510} tex={T`d^2 + y^2 = 4d + 4y`} size={62} start={L(3, 0.6)} />
      <Eq x={100} y={600} tex={T`d^2 - 4d + y^2 - 4y = 0`} size={60} start={L(4, 0.15)} />
      <Eq x={100} y={690} tex={T`(d^2 - 4d + 4) + (y^2 - 4y + 4) = 8`} size={56} start={L(4, 0.5)} />
      <Eq x={1100} y={700} tex={T`0 + 4 + 4 = 8`} size={52} start={L(4, 0.75)} color={C.muted} />
      <Boxed x={1000} y={440} tex={T`(d - 2)^2 + (y - 2)^2 = 8`} size={60} start={L(5, 0.35)} color={XC} />
    </>
  );
};

// ---------- sol2-eight ----------
const Eight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const k = 1 - ease(f, L(4, 0.12), L(4, 0.82) - L(4, 0.12));
  const rightOut = L(4, 0);
  const tile = (n: number, i: number, bad = false) => (
    <Fade key={n} start={L(0, 0.45 + 0.15 * i)} out={rightOut} style={{ left: 960 + i * 150, top: 130 }}>
      <div style={{ width: 120, height: 100, background: bad ? '#e9ebf1' : XC, borderRadius: 18, color: bad ? GREY : '#fff', fontSize: 64, fontWeight: 900, textAlign: 'center', lineHeight: '100px' }}>{n}</div>
    </Fade>
  );
  const cell = (tex: string, ci: number, ri: number, s: number) => (
    <Fade key={`${ci}${ri}`} start={s} out={rightOut} style={{ left: 1560 + ci * 160, top: 580 + ri * 100 }}>
      <Tex tex={tex} size={46} color={XC} />
    </Fade>
  );
  return (
    <>
      <Figure k={k} ticks={-20} axisD={k < 0.001} dots={FOUR([-20, -20, -20, -20], false).map((d) => ({ ...d }))} square={L(4, 0.9)} />
      {tile(0, 0)}
      {tile(1, 1)}
      {tile(4, 2)}
      {tile(9, 3, true)}
      <Eq x={1560} y={150} tex={T`9 > 8`} size={52} start={L(0, 0.8)} out={rightOut} color={GREY} />
      <Eq x={960} y={250} tex={T`4 + 4 = 8`} size={70} start={L(1, 0.3)} out={rightOut} color={OK} />
      <Eq x={960} y={350} tex={T`8 - 0 = 8 \;\times`} size={46} start={L(1, 0.45)} out={rightOut} color={RED} />
      <Eq x={1380} y={350} tex={T`8 - 1 = 7 \;\times`} size={46} start={L(1, 0.55)} out={rightOut} color={RED} />
      <Eq x={960} y={480} tex={T`d - 2 = \pm 2`} size={56} start={L(1, 0.7)} out={rightOut} color={DC} />
      <Eq x={960} y={570} tex={T`y - 2 = \pm 2`} size={56} start={L(1, 0.85)} out={rightOut} color={YC} />
      {/* 2 x 2 table */}
      <Fade start={L(2, 0.55)} out={rightOut} style={{ left: 1400, top: 480 }}>
        <div style={{ width: 480, height: 330, background: C.card, borderRadius: 24, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      </Fade>
      <Eq x={1565} y={488} tex={T`d{=}0`} size={44} start={L(2, 0.6)} out={rightOut} color={DC} />
      <Eq x={1725} y={488} tex={T`d{=}4`} size={44} start={L(2, 0.7)} out={rightOut} color={DC} />
      <Eq x={1420} y={588} tex={T`y{=}0`} size={44} start={L(2, 0.8)} out={rightOut} color={YC} />
      <Eq x={1420} y={688} tex={T`y{=}4`} size={44} start={L(2, 0.9)} out={rightOut} color={YC} />
      {cell('(0,0)', 0, 0, L(3, 0.15))}
      {cell('(4,0)', 1, 0, L(3, 0.28))}
      {cell('(4,4)', 0, 1, L(3, 0.4))}
      {cell('(8,4)', 1, 1, L(3, 0.52))}
      <Eq x={960} y={675} tex={T`0 + 4 + 8 + 12`} size={52} start={L(3, 0.75)} out={rightOut} />
      <Eq x={960} y={745} tex={T`= 24`} size={52} start={L(3, 0.75)} out={rightOut} />
      <Eq x={1000} y={260} tex={T`d = x - y`} size={70} start={L(4, 0.1)} color={DC} />
      <Note x={1000} y={370} start={L(4, 0.15)} size={46} color={C.muted}>each row slides left by its y</Note>
      <Fade start={L(5, 0)} style={{ left: 960, top: 560 }}>
        <div style={{ display: 'flex', gap: 30 }}>
          <div style={{ background: C.card, borderRadius: 24, padding: '14px 34px', fontSize: 48, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>Fence in y</div>
          <div style={{ background: 'rgba(224,138,0,0.14)', border: `6px solid ${DC}`, borderRadius: 24, padding: '8px 34px', fontSize: 48, fontWeight: 900 }}>Two squares</div>
        </div>
      </Fade>
      <Eq x={960} y={690} tex={T`x^2 \textcolor{#e08a00}{- 2xy} + y^2 + \textcolor{#0cc281}{y^2} = 4x`} size={52} start={L(5, 0.3)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; rows: React.ReactNode[]; start: number; out?: number; h: number; tag?: string; border?: string }> = ({ x, y, w, rows, start, out, h, border = RED }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: 'rgba(239,67,67,0.07)', border: `6px solid ${border}`, borderRadius: 26, padding: '10px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>{rows}</div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const aOut = L(5, 0);
  const state: (CState | undefined)[] = [
    { kind: 'bad', from: L(0, 0.3) },
    undefined,
    { kind: 'bad', from: L(3, 0.1) },
    { kind: 'bad', from: L(2, 0.1) },
    { kind: 'bad', from: L(4, 0.1) },
  ];
  return (
    <>
      <ChoiceRow x={100} y={125} size={46} start={() => -20} state={state} />
      {/* A: sixteen */}
      <Fade start={L(0, 0.35)} out={aOut} style={{ left: 100, top: 250 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 900 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px' }}>A</span>
          <Tex tex={T`0 + 4 + 4 + 8 = 16`} size={56} />
          <span style={{ color: RED, fontSize: 40 }}>x only</span>
        </div>
      </Fade>
      <Eq x={100} y={340} tex={T`y:\; 0 + 0 + 4 + 4 = 8`} size={56} start={L(1, 0.2)} out={aOut} color={YC} />
      <Eq x={100} y={430} tex={T`16 + 8 = 24`} size={60} start={L(1, 0.65)} out={aOut} />
      {/* D */}
      <Fade start={L(2, 0.25)} out={aOut} style={{ left: 100, top: 560 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 900 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px' }}>D</span>
          <Tex tex={T`16 + \textcolor{#ef4343}{16} = 32`} size={56} />
        </div>
      </Fade>
      <Note x={100} y={650} start={L(2, 0.6)} out={aOut} color={RED} size={44}>the y values add to 8, not 16</Note>
      {/* C */}
      <TCard x={980} y={250} w={880} h={190} start={L(3, 0.25)} rows={[
        <div key="a" style={{ display: 'flex', gap: 20, alignItems: 'center', fontSize: 40, fontWeight: 900 }}><span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px' }}>C</span><Tex tex={T`(4, 0) \to (0, 4)`} size={54} /></div>,
        <Tex key="b" tex={T`24 + 4 = 28`} size={58} />,
      ]} />
      {/* E */}
      <TCard x={980} y={470} w={880} h={190} start={L(4, 0.35)} rows={[
        <div key="a" style={{ display: 'flex', gap: 20, alignItems: 'center', fontSize: 40, fontWeight: 900 }}><span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px' }}>E</span><Tex tex={T`(8, 4) \to (4, 8)`} size={54} /></div>,
        <Tex key="b" tex={T`28 + 12 = 40`} size={58} />,
      ]} />
      {/* L5 test */}
      <Fade start={L(5, 0.15)} style={{ left: 100, top: 250 }}>
        <div style={{ width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${XC}`, padding: '14px 30px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Tex tex={T`\text{test } (0, 4)`} size={50} color={XC} />
          <Tex tex={T`\text{left: } 0^2 - 2 \cdot 0 \cdot 4 + 2 \cdot 4^2 = 32`} size={48} />
          <Tex tex={T`\text{right: } 4 \cdot 0 = 0`} size={48} />
          <Fade start={L(5, 0.6)} style={{ position: 'relative', whiteSpace: 'nowrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}><Tex tex={T`32 \neq 0`} size={58} color={RED} /><XBadge size={50} /></span>
          </Fade>
        </div>
      </Fade>
      <Fade start={L(5, 0.7)} style={{ left: 980, top: 250 }}>
        <svg width={880} height={410} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M20 20 L860 170 M860 20 L20 170" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          <path d="M20 240 L860 390 M860 240 L20 390" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
        </svg>
      </Fade>
      <Eq x={980} y={690} tex={T`(4, 8): \; 80 \neq 16`} size={50} start={L(5, 0.85)} color={C.muted} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ marks?: number[]; compact?: boolean }> = ({ marks = [NEVER, NEVER], compact }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: compact ? 1180 : 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', fontSize: compact ? 44 : 56, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={fadeUp(f, -20)}>
        What is the <Mark on={marks[1]}>sum of <Tex tex="x + y" size={compact ? 48 : 60} /></Mark> over all ordered pairs of integers that satisfy
      </div>
      <div style={{ textAlign: 'center', margin: '10px 0', whiteSpace: 'nowrap' }}>
        <Tex tex={T`x^2 - 2xy + 2y^2 =\;`} size={compact ? 70 : 96} />
        <Mark on={marks[0]}><Tex tex={T`6x`} size={compact ? 70 : 96} /></Mark>
      </div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return <VCard marks={[L(0, 0.55), L(1, 0.3)]} />;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard compact />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const rOut = L(4, 0);
  const sq = [0, 1, 4, 9, 16];
  const cell = (tex: string, ci: number, ri: number, s: number) => (
    <Fade key={`${ci}${ri}`} start={s} style={{ left: 1080 + 120 + 80 + ci * 220, top: 250 + 90 + 20 + ri * 100 }}>
      <Tex tex={tex} size={48} color={XC} />
    </Fade>
  );
  return (
    <>
      <Eq x={100} y={130} tex={T`d = x - y`} size={56} start={L(0, 0.1)} color={DC} />
      <Eq x={100} y={215} tex={T`d^2 + y^2 = 6d + 6y`} size={60} start={L(0, 0.5)} />
      <Eq x={100} y={315} tex={T`(d^2 - 6d + 9) + (y^2 - 6y + 9) = 18`} size={52} start={L(1, 0.5)} />
      <Boxed x={100} y={415} tex={T`(d - 3)^2 + (y - 3)^2 = 18`} size={58} start={L(2, 0.4)} color={XC} />
      <Eq x={1080} y={130} tex={T`6 \div 2 = 3`} size={54} start={L(1, 0.1)} out={rOut} color={C.muted} />
      <Eq x={1460} y={130} tex={T`3^2 = 9`} size={54} start={L(1, 0.3)} out={rOut} color={C.muted} />
      {sq.map((n, i) => (
        <Fade key={n} start={L(3, 0.1 + 0.1 * i)} out={rOut} style={{ left: 1080 + i * 160, top: 240 }}>
          <div style={{ width: 130, height: 100, background: n === 9 ? OK : XC, borderRadius: 18, color: '#fff', fontSize: 62, fontWeight: 900, textAlign: 'center', lineHeight: '100px' }}>{n}</div>
        </Fade>
      ))}
      <Eq x={1080} y={370} tex={T`9 + 9 = 18`} size={70} start={L(3, 0.5)} out={rOut} color={OK} />
      <Eq x={1080} y={480} tex={T`18, \; 17, \; 14, \; 2`} size={52} start={L(3, 0.75)} out={rOut} color={RED} />
      <Note x={1080} y={560} start={L(3, 0.85)} out={rOut} size={42} color={RED}>left over: none is a square</Note>
      <Eq x={1080} y={130} tex={T`d - 3 = \pm 3, \; y - 3 = \pm 3`} size={50} start={L(4, 0.1)} />
      <Fade start={L(4, 0.3)} style={{ left: 1080, top: 250 }}>
        <div style={{ width: 640, height: 310, background: C.card, borderRadius: 24, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      </Fade>
      <Eq x={1230} y={258} tex={T`d{=}0`} size={44} start={L(4, 0.35)} color={DC} />
      <Eq x={1450} y={258} tex={T`d{=}6`} size={44} start={L(4, 0.4)} color={DC} />
      <Eq x={1095} y={348} tex={T`y{=}0`} size={44} start={L(4, 0.45)} color={YC} />
      <Eq x={1095} y={448} tex={T`y{=}6`} size={44} start={L(4, 0.5)} color={YC} />
      {cell('(0,0)', 0, 0, L(4, 0.6))}
      {cell('(6,0)', 1, 0, L(4, 0.7))}
      {cell('(6,6)', 0, 1, L(4, 0.8))}
      {cell('(12,6)', 1, 1, L(4, 0.9))}
      <Eq x={100} y={620} tex={T`0 + 6 + 12 + 18`} size={64} start={L(5, 0.15)} />
      <Eq x={100} y={620} tex={T`\phantom{0 + 6 + 12 + 18} = 36`} size={64} start={L(5, 0.8)} />
      <Answer x={1480} y={700} value="36" start={L(5, 0.95)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const chip = (a: string, b: string, ok: boolean, top: number, start: number) => (
    <Fade start={start} style={{ left: 1000, top }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, border: `6px solid ${ok ? OK : RED}`, borderRadius: 30, padding: '14px 40px', boxShadow: '0 10px 32px rgba(30,40,80,0.10)' }}>
        <Tex tex={a} size={64} />
        {ok ? <CheckBadge size={56} /> : <XBadge size={52} />}
      </div>
    </Fade>
  );
  return (
    <>
      <Figure k={0} axisD ticks={-20} square={-20} dots={FOUR([-20, -20, -20, -20], false)} />
      <Eq x={100} y={125} tex={T`(d - 2)^2 + (y - 2)^2 = 8`} size={72} start={L(0, 0.2)} color={XC} />
      {chip(T`x: \; 16`, '', false, 300, L(1, 0.15))}
      {chip(T`x + y: \; 24`, '', true, 450, L(1, 0.55))}
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-tidy': Tidy,
  'sol1-fence': Fence,
  'sol1-pairs': Pairs,
  'sol1-total': Total,
  'sol2-split': Split,
  'sol2-eight': Eight,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the equation over two empty tiles. No oval, dots, fence, 16 or 24.
export const Thumb: React.FC = () => {
  const tile = (l: string, c: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, borderRadius: 30, padding: '10px 36px', border: `8px solid ${c}`, fontSize: 100, fontWeight: 900, color: c, boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
      {l} =<span style={{ width: 100, height: 100, border: `8px dashed ${c}`, borderRadius: 20 }} />
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Guess</span>, <span key="b" style={{ color: RED }}>Forever?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
        <div style={{ background: C.card, borderRadius: 30, padding: '14px 24px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
          <Tex tex={T`x^2 - 2xy + 2y^2 = 4x`} size={54} />
        </div>
        {tile('x', XC)}
        {tile('y', YC)}
      </div>
    </ThumbFrame>
  );
};
