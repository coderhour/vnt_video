import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-cube-race-two-primes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const tx = String.raw;
const L = at;
const NEVER = 1e9;

const QC = '#7b61ff', PC = '#f59e0b', RC = '#ec4899', TEAL = '#14b8a6', GREEN = '#21c45d', RED = '#ef4343';
const PCL = '#fbc66b';

// ---------------------------------------------------------------- building blocks
/** Centered absolutely-placed block that fades in at s and out at e. */
const V: React.FC<{ cx: number; cy: number; s: number; e?: number; scale?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ cx, cy, s, e = NEVER, scale = 1, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${scale})`, opacity: o, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
      {children}
    </div>
  );
};
const T: React.FC<{ cx: number; cy: number; s: number; e?: number; tex: string; size?: number; color?: string; scale?: number }> = ({ cx, cy, s, e, tex, size = 56, color = C.ink, scale }) => (
  <V cx={cx} cy={cy} s={s} e={e} scale={scale}><Tex tex={tex} size={size} color={color} /></V>
);
const Chip: React.FC<{ cx: number; cy: number; s: number; e?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ cx, cy, s, e, color, size = 44, solid = true, children }) => (
  <V cx={cx} cy={cy} s={s} e={e} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>{children}</V>
);
const Lbl: React.FC<{ cx: number; cy: number; s: number; e?: number; color?: string; size?: number; children: React.ReactNode }> = ({ cx, cy, s, e, color = C.ink, size = 44, children }) => (
  <V cx={cx} cy={cy} s={s} e={e} style={{ fontSize: size, fontWeight: 800, color }}>{children}</V>
);
const Tile: React.FC<{ cx: number; cy: number; s: number; e?: number; tex: string; bg: string; fg?: string; w?: number; h?: number; size?: number; glow?: number; scale?: number }> = ({ cx, cy, s, e, tex, bg, fg = '#fff', w = 180, h = 130, size = 60, glow, scale = 1 }) => {
  const f = useCurrentFrame();
  const g = glow === undefined ? 0 : ease(f, glow, 10) * (0.6 + 0.4 * Math.sin((f - glow) / 4));
  return (
    <V cx={cx} cy={cy} s={s} e={e} scale={scale} style={{ width: w, height: h, borderRadius: 22, background: bg, boxShadow: `0 0 0 ${8 * g}px rgba(123,97,255,0.35), 0 6px 18px rgba(30,40,80,0.15)` }}>
      <Tex tex={tex} size={size} color={fg} />
    </V>
  );
};
const Sym: React.FC<{ cx: number; cy: number; s: number; e?: number; children: React.ReactNode; size?: number; color?: string }> = ({ cx, cy, s, e, children, size = 64, color = C.ink }) => (
  <V cx={cx} cy={cy} s={s} e={e} style={{ fontSize: size, fontWeight: 900, color }}>{children}</V>
);

const Arrow: React.FC<{ d: string; s: number; e?: number; color: string }> = ({ d, s, e = NEVER, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 14) * (1 - ease(f, e, 10));
  return (
    <Stage>
      <defs><marker id={`ah${color.slice(1)}`} markerWidth={8} markerHeight={8} refX={5} refY={4} orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={color} /></marker></defs>
      <path d={d} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#ah${color.slice(1)})`} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, 14)} />
    </Stage>
  );
};

/** Balance beam, always level: the cards hold the two sides. */
const Balance: React.FC<{ s?: number; scale?: number }> = ({ s = 0, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <polygon points="960,300 880,450 1040,450" fill="#e3e6ee" stroke="#c7cde0" strokeWidth={4} />
          <line x1={480} y1={300} x2={1440} y2={300} stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
          {[480, 1440].map((x) => (
            <g key={x}>
              <line x1={x} y1={300} x2={x - 120} y2={395} stroke={C.muted} strokeWidth={6} />
              <line x1={x} y1={300} x2={x + 120} y2={395} stroke={C.muted} strokeWidth={6} />
            </g>
          ))}
          <circle cx={960} cy={300} r={44} fill="#fff" stroke={C.ink} strokeWidth={8} />
          <text x={960} y={318} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.ink}>=</text>
        </g>
      </Stage>
      <V cx={480} cy={470} s={s} style={{ width: 420, height: 150, borderRadius: 26, background: '#fff', border: `6px solid ${QC}` }} scale={scale}><Tex tex={tx`q^2 - q`} size={80} color={QC} /></V>
      <V cx={1440} cy={470} s={s} style={{ width: 420, height: 150, borderRadius: 26, background: '#fff', border: `6px solid ${PC}` }} scale={scale}><Tex tex={tx`p^3 - p`} size={80} color={PC} /></V>
    </>
  );
};

/** Figure B: factor tiles. q, q-1 on the left; p-1, p, p+1 on the right. */
const QX = [400, 640], PXS = [1100, 1330, 1560], FY = 330;
const FigB: React.FC<{ s: number; e?: number; glow?: number; swapAt?: number; swapEnd?: number; neqAt?: number; leftScale?: number; y?: number }> = ({ s, e, glow, swapAt = NEVER, swapEnd = NEVER, neqAt = NEVER, leftScale = 1, y = FY }) => {
  return (
    <>
      <Tile cx={QX[0]} cy={y} s={s} e={e} tex="q" bg={QC} glow={glow} scale={leftScale} />
      <Tile cx={QX[1]} cy={y} s={s} e={e} tex={tx`q - 1`} bg={QC} scale={leftScale} />
      {swapAt < NEVER && (
        <>
          <V cx={QX[0]} cy={y} s={swapAt} e={swapEnd} scale={leftScale} style={{ width: 180, height: 130, borderRadius: 22, background: PC }}><Tex tex="p" size={60} color={C.ink} /></V>
          <V cx={QX[1]} cy={y} s={swapAt} e={swapEnd} scale={leftScale} style={{ width: 180, height: 130, borderRadius: 22, background: PC }}><Tex tex={tx`p - 1`} size={60} color={C.ink} /></V>
        </>
      )}
      <Sym cx={520} cy={y} s={s} e={e}>×</Sym>
      <Sym cx={860} cy={y} s={s} e={Math.min(e ?? NEVER, swapAt)}>=</Sym>
      <Sym cx={860} cy={y} s={swapAt} e={neqAt} color={C.muted}>?</Sym>
      <Sym cx={860} cy={y} s={neqAt} size={80} color={RED}>≠</Sym>
      <Tile cx={PXS[0]} cy={y} s={s} e={e} tex={tx`p - 1`} bg={RC} />
      <Tile cx={PXS[1]} cy={y} s={s} e={e} tex="p" bg={PC} fg={C.ink} />
      <Tile cx={PXS[2]} cy={y} s={s} e={e} tex={tx`p + 1`} bg={PCL} fg={C.ink} />
      <Sym cx={1215} cy={y} s={s} e={e}>×</Sym>
      <Sym cx={1445} cy={y} s={s} e={e}>×</Sym>
    </>
  );
};

const QBlock: React.FC<{ cx: number; cy: number; s: number; e?: number; w?: number; ghost?: boolean }> = ({ cx, cy, s, e, w = 180, ghost }) => (
  <V cx={cx} cy={cy} s={s} e={e} style={{ width: w, height: 80, borderRadius: 18, border: `5px ${ghost ? 'dashed' : 'solid'} ${QC}`, background: ghost ? '#fff' : QC, color: ghost ? QC : '#fff', fontSize: 56, fontWeight: 900 }}>q</V>
);

const QCardBox: React.FC<{ children: React.ReactNode; h?: number; x?: number; w?: number; y?: number }> = ({ children, h = 330, x = 120, w = 1680, y = 130 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '28px 44px', fontSize: 52, fontWeight: 700, lineHeight: 1.35 }}>{children}</div>
);

const CHOICES = ['0', '1', '2', '3', '4'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; color?: (i: number) => string | null; size?: number }> = ({ x, y, start, color, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, start(i), 10);
        const col = color?.(i);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 18}px)`, background: col ? col + '22' : '#fff', border: `5px solid ${col ?? C.line}`, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const QEq = tx`q^2 - q = p^3 - p`;

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.0), b = L(scene, 1, 0.4), c = L(scene, 1, 0.75);
  const sym = f < b ? '<' : f < c ? '>' : '?';
  const flip = f >= a;
  return (
    <>
      <Balance />
      <V cx={960} cy={740} s={a} style={{ fontSize: 150, fontWeight: 900 }}>
        <span style={{ color: PC }}>p</span>
        <span style={{ margin: '0 36px', color: sym === '?' ? RED : C.ink, opacity: flip ? 1 : 0 }}>{sym}</span>
        <span style={{ color: QC }}>q</span>
      </V>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCardBox h={340}>
      <div>How many <Mark on={L(scene, 1, 0.1)}>ordered pairs of primes</Mark> (p, q) satisfy</div>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
        <span style={{ background: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), L(scene, 0, 0.1), 20) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 14, padding: '6px 30px' }}>
          <Tex tex={QEq} size={96} />
        </span>
      </div>
    </QCardBox>
    <ChoiceRow x={470} y={600} start={(i) => L(scene, 2, 0.15 + 0.16 * i)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.0), b = L(scene, 1, 0.0);
  const slot = (cx: number, color: string, letter: string, word: string, s: number) => (
    <>
      <V cx={cx} cy={330} s={s} style={{ width: 240, height: 170, borderRadius: 26, background: '#fff', border: `6px solid ${color}`, fontSize: 110, fontWeight: 900, color }}>{letter}</V>
      <Lbl cx={cx} cy={455} s={s + 10} color={color} size={52}>{word}</Lbl>
    </>
  );
  return (
    <>
      <Sym cx={560} cy={330} s={a} size={120}>(</Sym>
      {slot(720, PC, 'p', 'first', a + 6)}
      <Sym cx={880} cy={345} s={a + 8} size={120}>,</Sym>
      {slot(1040, QC, 'q', 'second', L(scene, 0, 0.45))}
      <Sym cx={1200} cy={330} s={a} size={120}>)</Sym>
      <Chip cx={960} cy={600} s={b + 6} color={C.primary} size={48}>prime = exactly two factors: 1 and itself</Chip>
      <Chip cx={960} cy={730} s={L(scene, 1, 0.6)} color={QC} size={52}>goal: count the pairs that fit</Chip>
      <V cx={1560} cy={330} s={a} style={{ opacity: 1 - ease(f, b, 10) }}><Tex tex={QEq} size={56} /></V>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCardBox h={300} x={80} w={1180} y={120}>
      <div style={{ fontSize: 44 }}>How many ordered pairs of primes (p, q) satisfy</div>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}><Tex tex={QEq} size={72} /></div>
    </QCardBox>
    <ChoiceRow x={80} y={520} start={() => 0} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

/** A number line with labelled points and a "missed" target. */
const MissLine: React.FC<{ y: number; s: number; vals: [number, number]; target: number; qs: [string, string]; tailAt: number; missAt: number }> = ({ y, s, vals, target, qs, tailAt, missAt }) => {
  const f = useCurrentFrame();
  const X0 = 1020, X1 = 1800;
  const pos = (v: number) => X0 + ((v - vals[0]) / (vals[1] - vals[0])) * (X1 - X0);
  const o = ease(f, s, 10);
  const o3 = ease(f, missAt, 10);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <line x1={X0 - 40} y1={y} x2={X1 + 40} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          <circle cx={X0} cy={y} r={14} fill={QC} /><circle cx={X1} cy={y} r={14} fill={QC} />
        </g>
        <circle cx={pos(target)} cy={y} r={18} fill="none" stroke={RED} strokeWidth={8} opacity={o3} />
      </Stage>
      <Lbl cx={X0} cy={y - 52} s={s} color={QC} size={48}>{vals[0]}</Lbl>
      <Lbl cx={X1} cy={y - 52} s={tailAt} color={QC} size={48}>{vals[1]}</Lbl>
      <Lbl cx={X0} cy={y + 52} s={s} color={C.muted} size={48}>{qs[0]}</Lbl>
      <Lbl cx={X1} cy={y + 52} s={tailAt} color={C.muted} size={48}>{qs[1]}</Lbl>
      <Lbl cx={pos(target)} cy={y - 52} s={missAt} color={RED} size={48}>{target}</Lbl>
      <Lbl cx={pos(target) + 14} cy={y + 52} s={missAt} color={RED} size={44}>missed</Lbl>
    </>
  );
};

const TestSmall: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Lbl cx={150} cy={150} s={0} color={C.muted} size={48}>p</Lbl>
      <Lbl cx={600} cy={150} s={0} color={PC} size={48}>need p³ − p</Lbl>
      <Lbl cx={1400} cy={150} s={0} color={QC} size={48}>try q² − q</Lbl>
      {/* p = 2 */}
      <Tile cx={150} cy={235} s={0} tex="p = 2" bg={PC} fg={C.ink} w={170} h={80} size={48} />
      <T cx={590} cy={235} s={l(0, 0.35)} tex={tx`2^3 - 2 = 8 - 2 = 6`} size={52} />
      <T cx={1170} cy={235} s={l(1, 0.3)} tex={tx`q = 3:\; 9 - 3 = 6`} size={52} />
      <Chip cx={1620} cy={235} s={l(1, 0.65)} color={GREEN} size={48}>✓ (2, 3)</Chip>
      {/* p = 3 */}
      <Tile cx={150} cy={345} s={l(2, 0)} tex="p = 3" bg={PC} fg={C.ink} w={170} h={80} size={48} />
      <T cx={590} cy={345} s={l(2, 0.3)} tex={tx`3^3 - 3 = 27 - 3 = 24`} size={52} />
      <MissLine y={345} s={l(3, 0.05)} vals={[20, 42]} target={24} qs={['q = 5', 'q = 7']} tailAt={l(3, 0.45)} missAt={l(3, 0.75)} />
      <T cx={1400} cy={462} s={l(3, 0.5)} tex={tx`25 - 5 = 20 \quad 49 - 7 = 42`} size={48} color={C.muted} />
      {/* p = 5 */}
      <Tile cx={150} cy={575} s={l(4, 0)} tex="p = 5" bg={PC} fg={C.ink} w={170} h={80} size={48} />
      <T cx={590} cy={575} s={l(4, 0.1)} tex={tx`5^3 - 5 = 125 - 5 = 120`} size={52} />
      <MissLine y={575} s={l(4, 0.3)} vals={[110, 156]} target={120} qs={['q = 11', 'q = 13']} tailAt={l(4, 0.6)} missAt={l(4, 0.85)} />
      <T cx={1400} cy={692} s={l(4, 0.5)} tex={tx`121 - 11 = 110 \quad 169 - 13 = 156`} size={48} color={C.muted} />
      {/* line 5 */}
      <Chip cx={590} cy={785} s={l(5, 0.1)} color={C.primary} size={52}>1 pair so far</Chip>
      <Lbl cx={190} cy={785} s={l(5, 0.4)} color="rgba(138,145,160,0.7)" size={48}>7, 11, 13, …</Lbl>
      <Lbl cx={1100} cy={785} s={l(5, 0.4)} color="rgba(138,145,160,0.7)" size={44}>primes never run out…</Lbl>
    </>
  );
};

const Sol1Factor: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const out = l(2, 0.0);
  return (
    <>
      <T cx={960} cy={170} s={0} tex={QEq} size={68} />
      <T cx={520} cy={300} s={l(0, 0.45)} e={out} tex={tx`q(q - 1)`} size={72} color={QC} />
      <Sym cx={860} cy={300} s={l(0, 0.45)} e={out}>=</Sym>
      <T cx={1330} cy={300} s={l(1, 0.15)} e={out} tex={tx`p(p^2 - 1)`} size={72} color={PC} />
      <T cx={1330} cy={420} s={l(1, 0.6)} e={out} tex={tx`p^2 - 1 = (p - 1)(p + 1)`} size={64} />
      <FigB s={l(2, 0.1)} y={400} />
      <Chip cx={1330} cy={510} s={l(2, 0.55)} color={PC} size={44}>3 neighbors</Chip>
      <T cx={520} cy={620} s={l(3, 0.45)} tex={tx`3 \times 2 = 6`} size={64} />
      <T cx={1330} cy={620} s={l(3, 0.5)} tex={tx`1 \times 2 \times 3 = 6`} size={64} />
      <Sym cx={860} cy={620} s={l(3, 0.55)} color={GREEN}>✓</Sym>
      <Lbl cx={925} cy={720} s={l(3, 0.55)} color={C.muted} size={44}>q = 3, p = 2</Lbl>
    </>
  );
};

const Sol1Cap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const hopT = [l(2, 0.3), l(2, 0.5), l(2, 0.7)];
  const f = useCurrentFrame();
  const hop = hopT.map((h) => ease(f, h, 8));
  // block x: stays under neighbor k once its hop has started
  const bx = PXS[0] + (PXS[1] - PXS[0]) * hop[1] + (PXS[2] - PXS[1]) * hop[2];
  const bxStart = 400 + (PXS[0] - 400) * hop[0];
  const x = hop[0] < 1 ? bxStart : bx;
  return (
    <>
      <FigB s={0} glow={l(0, 0.05)} />
      <Stage>
        <path d="M1010 408 V 432 H 1650 V 408" fill="none" stroke={QC} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, l(0, 0.35), 10) * (1 - ease(f, l(1, 0), 10))} />
      </Stage>
      <Arrow d="M400 410 V 560 H 1330 V 472" s={l(0, 0.4)} e={l(1, 0)} color={QC} />
      <Lbl cx={865} cy={610} s={l(0, 0.55)} e={l(1, 0)} color={QC} size={48}>q divides the product</Lbl>
      {/* line 1 */}
      <T cx={420} cy={560} s={l(1, 0.1)} e={l(2, 0)} tex={tx`6 = 2 \times 3`} size={64} />
      <T cx={1260} cy={560} s={l(1, 0.1)} e={l(2, 0)} tex={tx`3 \times 4 = 12`} size={64} />
      <Tile cx={1238} cy={660} s={l(1, 0.4)} e={l(2, 0)} tex="2" bg={QC} w={90} h={70} size={44} />
      <Tile cx={1102} cy={660} s={l(1, 0.45)} e={l(2, 0)} tex="3" bg={QC} w={90} h={70} size={44} />
      <T cx={420} cy={660} s={l(1, 0.55)} e={l(2, 0)} tex={tx`3 \div 6 \;✗`} size={52} color={RED} />
      <T cx={420} cy={730} s={l(1, 0.65)} e={l(2, 0)} tex={tx`4 \div 6 \;✗`} size={52} color={RED} />
      <T cx={420} cy={800} s={l(1, 0.78)} e={l(2, 0)} tex={tx`12 \div 6 = 2 \;✓`} size={52} color={GREEN} />
      {/* line 2: q block hops */}
      <QBlock cx={PXS[0]} cy={470} s={hopT[1]} w={130} ghost />
      <QBlock cx={PXS[1]} cy={470} s={hopT[2]} w={130} ghost />
      <QBlock cx={x} cy={470} s={l(2, 0.1)} w={130} />
      {[1215, 1445].map((cx) => <Lbl key={cx} cx={cx} cy={470} s={l(2, cx === 1215 ? 0.5 : 0.7)} color={C.muted} size={48}>or</Lbl>)}
      <Chip cx={960} cy={620} s={l(2, 0.15)} e={l(3, 0.2)} color={QC} size={44} solid={false}>prime: no smaller pieces</Chip>
      {/* line 3 */}
      <Stage>
        <g opacity={ease(f, l(3, 0.5), 12)}>
          <line x1={1470} y1={235} x2={1650} y2={235} stroke={TEAL} strokeWidth={8} strokeDasharray="16 12" />
          <line x1={1470} y1={220} x2={1470} y2={250} stroke={TEAL} strokeWidth={6} />
          <line x1={1650} y1={220} x2={1650} y2={250} stroke={TEAL} strokeWidth={6} />
        </g>
      </Stage>
      <Lbl cx={1560} cy={190} s={l(3, 0.55)} color={TEAL} size={40}>cap</Lbl>
      <T cx={960} cy={700} s={l(3, 0.4)} tex={tx`q \le p + 1`} size={96} color={TEAL} />
      <Lbl cx={960} cy={785} s={l(3, 0.5)} color={TEAL} size={44}>≤ means “at most”</Lbl>
    </>
  );
};

const Sol1Compare: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const clearEx = l(4, 0), clearAll = l(5, 0);
  return (
    <>
      <FigB s={0} e={clearAll} />
      <T cx={480} cy={500} s={l(0, 0.25)} e={clearAll} tex={tx`q \le p + 1`} size={64} color={TEAL} />
      <T cx={480} cy={590} s={l(0, 0.65)} e={clearAll} tex={tx`q - 1 \le p`} size={64} color={TEAL} />
      <V cx={470} cy={700} s={l(1, 0.2)} e={clearAll} style={{ gap: 22 }}>
        <span style={{ width: 150, textAlign: 'right', fontSize: 52, fontWeight: 800, color: QC }}>left</span>
        <Tex tex={tx`\le (p + 1) \times p`} size={56} />
      </V>
      <V cx={535} cy={790} s={l(2, 0.2)} e={clearAll} style={{ gap: 22 }}>
        <span style={{ width: 150, textAlign: 'right', fontSize: 52, fontWeight: 800, color: PC }}>right</span>
        <Tex tex={tx`= (p + 1) \times p \times \textcolor{#ec4899}{(p - 1)}`} size={56} />
      </V>
      {/* p = 5 example */}
      <T cx={1400} cy={470} s={l(3, 0.1)} e={clearEx} tex={tx`p = 5`} size={64} color={PC} />
      <T cx={1400} cy={550} s={l(3, 0.3)} e={clearEx} tex={tx`\text{left} \le 6 \times 5 = 30`} size={56} />
      <T cx={1400} cy={640} s={l(3, 0.55)} e={clearEx} tex={tx`\text{right} = 6 \times 5 \times 4 = 30 \times 4 = 120`} size={52} />
      <Chip cx={1560} cy={730} s={l(3, 0.85)} e={clearEx} color={RED} size={48}>too big</Chip>
      {/* line 4 */}
      <T cx={1400} cy={500} s={l(4, 0.2)} e={clearAll} tex={tx`p - 1 \le 1`} size={72} />
      <T cx={1400} cy={600} s={l(4, 0.6)} e={clearAll} tex={tx`p \le 2`} size={72} color={TEAL} />
      {/* line 5 */}
      <T cx={960} cy={490} s={l(5, 0.1)} e={l(6, 0)} tex={tx`p = 2`} size={72} color={PC} />
      <T cx={960} cy={610} s={l(5, 0.3)} e={l(6, 0)} tex={tx`q(q - 1) = 6 = 3 \times 2`} size={72} />
      <T cx={960} cy={730} s={l(5, 0.7)} e={l(6, 0)} tex={tx`q = 3`} size={72} color={QC} />
    </>
  );
};
// The answer row for sol1-compare is its own overlay, so it can sit above the cleared line-5 maths.
const Sol1Answer: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const s = L(scene, 6, 0.0);
  return (
    <>
      <V cx={700} cy={400} s={s} style={{ background: '#fff', borderRadius: 30, padding: '10px 50px', border: `6px solid ${GREEN}` }}><Tex tex={tx`(2,\; 3)`} size={110} color={GREEN} /></V>
      <ChoiceRow x={480} y={560} start={() => s} color={(i) => (i === 1 ? GREEN : null)} size={44} />
      <Answer x={1300} y={400} value="B" start={L(scene, 6, 1.0) + 3} chime={CHIME} />
    </>
  );
};

const Sol2Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const pulse = (a: number) => 1 + 0.18 * Math.max(0, Math.sin(((f - a) / 30) * Math.PI)) * (f > a && f < a + 30 ? 1 : 0);
  const swap = l(1, 0.1);
  const l3 = l(3, 0.05);
  const shrink = 1 - 0.3 * ease(f, l3 + 12, 14); // after the tiles read q, q - 1 again
  const gone = ease(f, l(3, 0.4), 10);
  return (
    <>
      <V cx={960} cy={185} s={0} style={{ fontSize: 84, fontWeight: 900, opacity: 1 - gone }}>
        <span style={{ color: PC }}>p</span>
        <span style={{ margin: '0 26px', color: RED, display: 'inline-block', transform: `scale(${pulse(l(0, 0.3))})`, opacity: 1 - gone }}>?</span>
        <span style={{ color: QC }}>q</span>
      </V>
      <V cx={960} cy={185} s={l(3, 0.5)} style={{ fontSize: 84, fontWeight: 900, color: GREEN }}><Tex tex={tx`q > p`} size={84} color={GREEN} /></V>
      <FigB s={0} swapAt={swap} swapEnd={l3} neqAt={l(2, 0.8)} leftScale={shrink} />
      <Lbl cx={520} cy={440} s={swap} e={l3} color={PC} size={48}>if q = p</Lbl>
      <T cx={520} cy={520} s={l(1, 0.55)} e={l3} tex={tx`\text{left} = p(p - 1)`} size={56} />
      <T cx={520} cy={520} s={l3 + 12} tex={tx`\text{left} < p(p - 1)`} size={56} />
      <T cx={1330} cy={520} s={l(2, 0.1)} tex={tx`\text{right} = p(p - 1) \times (p + 1)`} size={56} />
      <T cx={1330} cy={610} s={l(2, 0.45)} tex={tx`p \ge 2, \text{ so } p + 1 \ge 3`} size={52} color={PC} />
      <Chip cx={1330} cy={700} s={l(2, 0.65)} color={PC} size={44} solid={false}>at least 3 times as big</Chip>
      <Chip cx={1330} cy={790} s={l(2, 0.8)} color={RED} size={48}>not equal</Chip>
      <Lbl cx={520} cy={620} s={l3} color={QC} size={44}>smaller q: smaller left side</Lbl>
    </>
  );
};

const Sol2Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const A_END = l(2, 0.0);
  const ticks = [420, 780, 1140, 1500];
  const tl = [tx`p - 1`, 'p', tx`p + 1`, tx`p + 2`];
  const cap = ease(f, l(0, 0.2), 14), floor = ease(f, l(0, 0.45), 14), drop = ease(f, l(0, 0.7), 16);
  const fadeA = 1 - ease(f, A_END, 10);
  const Y = 420;
  return (
    <>
      <div style={{ opacity: fadeA }}>
        <Stage>
          <rect x={1190} y={Y - 90} width={560} height={180} fill="rgba(138,145,160,0.25)" opacity={cap} />
          <rect x={200} y={Y - 90} width={630} height={180} fill="rgba(138,145,160,0.25)" opacity={floor} />
          <line x1={200} y1={Y} x2={1750} y2={Y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {ticks.map((x) => <line key={x} x1={x} y1={Y - 22} x2={x} y2={Y + 22} stroke={C.ink} strokeWidth={8} />)}
          <circle cx={1140} cy={Y - 300 + 300 * drop} r={46} fill={QC} opacity={drop > 0 ? 1 : 0} />
          <text x={1140} y={Y - 300 + 300 * drop + 18} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" opacity={drop > 0 ? 1 : 0}>q</text>
        </Stage>
        {ticks.map((x, i) => <T key={x} cx={x} cy={Y + 80} s={0} tex={tl[i]} size={56} color={i === 1 ? PC : C.ink} />)}
        <T cx={1470} cy={Y - 130} s={l(0, 0.25)} tex={tx`q \le p + 1`} size={56} color={TEAL} />
        <T cx={510} cy={Y - 130} s={l(0, 0.5)} tex={tx`q > p`} size={56} color={GREEN} />
        <T cx={640} cy={640} s={l(0, 0.8)} tex={tx`q = p + 1`} size={96} color={QC} />
        <Chip cx={960} cy={760} s={l(1, 0.2)} color={TEAL} size={44} solid={false}>two neighbors: one is even</Chip>
        <Chip cx={1300} cy={640} s={l(1, 0.6)} color={QC} size={44}>even prime: only 2</Chip>
      </div>
      {/* line 2: the 1, 2, 3 check */}
      <Stage>
        <g opacity={ease(f, l(2, 0.05), 10) * (1 - ease(f, l(3, 0), 10))}>
          <line x1={500} y1={300} x2={1420} y2={300} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[640, 960, 1280].map((x) => <line key={x} x1={x} y1={278} x2={x} y2={322} stroke={C.ink} strokeWidth={8} />)}
        </g>
      </Stage>
      {[640, 960, 1280].map((x, i) => <Lbl key={x} cx={x} cy={390} s={l(2, 0.05)} e={l(3, 0)} size={72} color={i === 1 ? PC : C.ink}>{i + 1}</Lbl>)}
      <T cx={640} cy={540} s={l(2, 0.3)} e={l(3, 0)} tex={tx`(1,\; 2)`} size={80} color={RED} />
      <Chip cx={640} cy={640} s={l(2, 0.4)} e={l(3, 0)} color={RED} size={44}>1 is not prime</Chip>
      <T cx={1280} cy={540} s={l(2, 0.65)} e={l(3, 0)} tex={tx`(2,\; 3)`} size={80} color={GREEN} />
      <T cx={1280} cy={640} s={l(2, 0.8)} e={l(3, 0)} tex={tx`6 = 6 \;✓`} size={64} color={GREEN} />
      {/* line 3: tip */}
      <V cx={960} cy={480} s={l(3, 0.45)} style={{ background: '#fff', border: `6px solid ${C.primary}`, borderRadius: 32, padding: '30px 60px', fontSize: 64, fontWeight: 900, textAlign: 'center' }}>
        Trap a number from both sides
      </V>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const redAt = [l(0, 0.05), NEVER, l(1, 0.05), l(2, 0.05), l(4, 0.05)];
  // one full-width card at a time: A on line 0, C on 1, D on 2-3, E on 4
  const a = [l(0, 0), l(1, 0)], c = [l(1, 0), l(2, 0)], d = [l(2, 0), l(4, 0)], e = [l(4, 0), NEVER];
  const card = ([s, end]: number[], head: string) => (
    <>
      <V cx={960} cy={510} s={s} e={end} style={{ width: 1680, height: 620, borderRadius: 28, background: '#fff', border: `5px solid ${RED}55`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}><span /></V>
      <Lbl cx={960} cy={255} s={s} e={end} color={RED} size={56}>{head}</Lbl>
    </>
  );
  return (
    <>
      <ChoiceRow x={470} y={80} start={() => 0} color={(i) => (i === 1 ? GREEN : f >= redAt[i] ? RED : null)} size={44} />
      {card(a, 'A: 0 pairs')}
      <T cx={960} cy={390} s={l(0, 0.3)} e={a[1]} tex={tx`\cancel{p = 2}`} size={96} color={RED} />
      <Chip cx={960} cy={540} s={l(0, 0.6)} e={a[1]} color={GREEN} size={52}>but p = 2 works</Chip>
      <T cx={960} cy={680} s={l(0, 0.7)} e={a[1]} tex={tx`(2,\; 3)`} size={96} color={GREEN} />

      {card(c, 'C: adds (1, 1)')}
      <T cx={960} cy={370} s={l(1, 0.2)} e={c[1]} tex={tx`(1,\; 1)`} size={96} color={RED} />
      <T cx={960} cy={490} s={l(1, 0.4)} e={c[1]} tex={tx`1^2 - 1 = 0`} size={64} />
      <T cx={960} cy={585} s={l(1, 0.55)} e={c[1]} tex={tx`1^3 - 1 = 0`} size={64} />
      <Chip cx={960} cy={710} s={l(1, 0.75)} e={c[1]} color={RED} size={52}>1 is not prime</Chip>

      {card(d, 'D: adds (6, 15)')}
      <T cx={530} cy={390} s={l(2, 0.2)} e={d[1]} tex={tx`(6,\; 15)`} size={84} color={RED} />
      <T cx={530} cy={530} s={l(2, 0.4)} e={d[1]} tex={tx`15^2 - 15 = 225 - 15 = 210`} size={52} />
      <T cx={530} cy={630} s={l(2, 0.6)} e={d[1]} tex={tx`6^3 - 6 = 216 - 6 = 210`} size={52} />
      {[1190, 1380, 1570].map((x, i) => <Tile key={x} cx={x} cy={470} s={l(3, 0)} e={d[1]} tex={['5', '6', '7'][i]} bg={i === 2 ? PCL : PC} fg={C.ink} w={140} h={96} size={60} />)}
      <T cx={1380} cy={365} s={l(3, 0.2)} e={d[1]} tex={tx`15 = 3 \times 5`} size={64} color={QC} />
      <Tile cx={1380} cy={580} s={l(3, 0.35)} e={d[1]} tex="3" bg={QC} w={140} h={84} size={54} />
      <Tile cx={1190} cy={580} s={l(3, 0.45)} e={d[1]} tex="5" bg={QC} w={140} h={84} size={54} />
      <Chip cx={1210} cy={720} s={l(3, 0.65)} e={d[1]} color={TEAL} size={48} solid={false}>cap: 6 + 1 = 7</Chip>
      <Chip cx={1590} cy={720} s={l(3, 0.8)} e={d[1]} color={RED} size={48}>15 &gt; 7</Chip>

      {card(e, 'E: adds (1, 0)')}
      <T cx={960} cy={390} s={l(4, 0.2)} tex={tx`(1,\; 0)`} size={96} color={RED} />
      <T cx={960} cy={530} s={l(4, 0.45)} tex={tx`0^2 - 0 = 0`} size={64} />
      <Chip cx={960} cy={680} s={l(4, 0.7)} color={RED} size={52}>0 is not prime</Chip>
    </>
  );
};

const VarCard: React.FC<{ marks?: number; w?: number; x?: number; y?: number }> = ({ marks = NEVER, w = 1680, x = 120, y = 150 }) => (
  <QCardBox h={380} w={w} x={x} y={y}>
    <div>Find <Mark on={marks}>every pair of primes</Mark> (p, q) with</div>
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}><Tex tex={tx`6(q^2 - q) = p^3 - p`} size={96} /></div>
  </QCardBox>
);
const Variant: SceneComponent = ({ scene }) => <VarCard marks={L(scene, 1, 0.2)} />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCardBox h={290} x={80} w={1180} y={140}>
      <div style={{ fontSize: 44 }}>Find every pair of primes (p, q) with</div>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}><Tex tex={tx`6(q^2 - q) = p^3 - p`} size={72} /></div>
    </QCardBox>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const tab = l(3, 0.0);
  const rows: [number, number, number][] = [[2, 6, 1], [3, 24, 4], [5, 120, 20], [7, 336, 56]];
  const tc = (j: number) => [260, 640, 1040][j];
  return (
    <>
      <T cx={600} cy={180} s={l(0, 0.2)} e={tab} tex={tx`6q(q - 1) = (p - 1)p(p + 1)`} size={64} />
      <T cx={600} cy={280} s={l(0, 0.6)} e={tab} tex={tx`q \le p + 1`} size={64} color={TEAL} />
      <T cx={600} cy={400} s={l(1, 0.15)} e={tab} tex={tx`6q(q - 1) \le 6(p + 1)p`} size={64} />
      {/* same limit for the right side, then divide both sides by the shared p(p + 1) */}
      <T cx={600} cy={490} s={l(1, 0.35)} e={l(1, 0.58)} tex={tx`(p - 1)\,p(p + 1) \le 6\,(p + 1)p`} size={64} />
      <T cx={600} cy={490} s={l(1, 0.58)} e={tab} tex={tx`(p - 1)\,\textcolor{#ef4343}{\cancel{\textcolor{#8a91a0}{p(p + 1)}}} \le 6\,\textcolor{#ef4343}{\cancel{\textcolor{#8a91a0}{(p + 1)p}}}`} size={64} />
      <T cx={600} cy={590} s={l(1, 0.7)} e={tab} tex={tx`p - 1 \le 6`} size={64} color={TEAL} />
      <T cx={600} cy={690} s={l(2, 0.1)} e={tab} tex={tx`p \le 7`} size={72} color={TEAL} />
      {[2, 3, 5, 7].map((p, i) => <Tile key={p} cx={1180 + i * 150} cy={690} s={l(2, 0.45 + 0.1 * i)} e={tab} tex={String(p)} bg={PC} fg={C.ink} w={120} h={100} size={56} />)}
      {/* table */}
      <T cx={tc(0)} cy={190} s={tab} tex="p" size={56} color={PC} />
      <T cx={tc(1)} cy={190} s={tab} tex={tx`p^3 - p`} size={56} color={PC} />
      <T cx={tc(2)} cy={190} s={tab} tex={tx`\div 6`} size={56} color={C.muted} />
      <Lbl cx={1560} cy={190} s={tab} color={QC} size={48}>q(q − 1) = ?</Lbl>
      {rows.map(([p, v, d], i) => (
        <span key={p}>
          <T cx={tc(0)} cy={290 + i * 90} s={l(3, 0.1 + 0.15 * i)} tex={String(p)} size={56} />
          <T cx={tc(1)} cy={290 + i * 90} s={l(3, 0.2 + 0.15 * i)} tex={String(v)} size={56} />
          <T cx={tc(2)} cy={290 + i * 90} s={l(3, 0.3 + 0.15 * i)} tex={String(d)} size={56} color={f >= [l(4, 0.5), l(4, 0.7), NEVER, NEVER][i] ? RED : C.ink} />
        </span>
      ))}
      <Sym cx={tc(2) + 100} cy={290} s={l(4, 0.5)} color={RED} size={56}>✗</Sym>
      <Sym cx={tc(2) + 100} cy={380} s={l(4, 0.7)} color={RED} size={56}>✗</Sym>
      <T cx={1560} cy={275} s={l(4, 0.15)} tex={tx`q = 2:\; 2 \times 1 = 2`} size={52} />
      <T cx={1560} cy={345} s={l(4, 0.35)} tex={tx`q = 3:\; 3 \times 2 = 6`} size={52} />
      <Sym cx={tc(2) + 100} cy={560} s={l(5, 0.6)} color={RED} size={56}>✗</Sym>
      <T cx={1560} cy={435} s={l(5, 0.1)} tex={tx`56 = 8 \times 7`} size={56} />
      <Chip cx={1560} cy={522} s={l(5, 0.45)} color={RED} size={48}>q = 8 is not prime</Chip>
      <T cx={1560} cy={618} s={l(6, 0.1)} tex={tx`20 = 5 \times 4`} size={56} />
      <T cx={1560} cy={692} s={l(6, 0.35)} tex={tx`q = 5,\; (5,\; 5)`} size={60} color={GREEN} />
      <T cx={1545} cy={768} s={l(6, 0.6)} tex={tx`6(25 - 5) = 120 = 125 - 5`} size={48} color={GREEN} />
      <Sym cx={tc(2) + 100} cy={470} s={l(6, 0.35)} color={GREEN} size={56}>✓</Sym>
      <Sequence from={l(6, 1.0) + 3} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const to = l(1, 0.0);
  const slide = ease(f, l(1, 0.35), 30);
  const primes = ['2', '3', '5', '7', '11', '13', '17', '19', '23', '29', '31', '…'];
  const cx = 725 + 975 * (1 - slide); // cap line slides in from the left
  return (
    <>
      <FigB s={0} e={to} />
      <QBlock cx={PXS[2]} cy={470} s={l(0, 0.3)} e={to} />
      <T cx={960} cy={640} s={l(0, 0.5)} e={to} tex={tx`q \le p + 1`} size={96} color={TEAL} />
      {primes.map((p, i) => <Lbl key={p} cx={200 + i * 150} cy={340} s={l(1, 0.05)} color="rgba(138,145,160,0.7)" size={64}>{p}</Lbl>)}
      <Stage>
        <line x1={cx + 0} y1={250} x2={cx + 0} y2={430} stroke={TEAL} strokeWidth={10} strokeDasharray="18 12" opacity={ease(f, l(1, 0.3), 8)} />
      </Stage>
      <Chip cx={cx - 60} cy={215} s={l(1, 0.4)} color={TEAL} size={40} solid={false}>cap</Chip>
      <V cx={960} cy={560} s={l(1, 0.55)} style={{ gap: 20 }}><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>first question:</span><Tex tex={tx`p \le 2`} size={64} color={TEAL} /></V>
      <V cx={960} cy={650} s={l(1, 0.75)} style={{ gap: 20 }}><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>variant:</span><Tex tex={tx`p \le 7`} size={64} color={TEAL} /></V>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'test-small': TestSmall,
  'sol1-factor': Sol1Factor,
  'sol1-cap': Sol1Cap,
  'sol1-compare': ({ scene }) => (
    <>
      <Sol1Compare scene={scene} />
      <Sol1Answer scene={scene} />
    </>
  ),
  'sol2-floor': Sol2Floor,
  'sol2-squeeze': Sol2Squeeze,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the level balance with both cards, no factors, no numbers that fit, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Bigger:', <span key="e">p or <span style={{ color: C.red }}>q?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 440 }}>
      <svg width={640} height={440} viewBox="0 0 640 440" style={{ position: 'absolute', inset: 0 }}>
        <polygon points="320,110 250,250 390,250" fill="#e3e6ee" stroke="#c7cde0" strokeWidth={4} />
        <line x1={40} y1={110} x2={600} y2={110} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        {[40, 600].map((x) => (
          <g key={x}><line x1={x} y1={110} x2={x - 40} y2={190} stroke={C.muted} strokeWidth={5} /><line x1={x} y1={110} x2={x + 40} y2={190} stroke={C.muted} strokeWidth={5} /></g>
        ))}
        <circle cx={320} cy={110} r={36} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <text x={320} y={128} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>=</text>
      </svg>
      <div style={{ position: 'absolute', left: -20, top: 190, width: 300, height: 150, borderRadius: 26, background: '#fff', border: `6px solid ${QC}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tx`q^2 - q`} size={78} color={QC} /></div>
      <div style={{ position: 'absolute', left: 360, top: 190, width: 300, height: 150, borderRadius: 26, background: '#fff', border: `6px solid ${PC}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tx`p^3 - p`} size={78} color={PC} /></div>
    </div>
  </ThumbFrame>
);
