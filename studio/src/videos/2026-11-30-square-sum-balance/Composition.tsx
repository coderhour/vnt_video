import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-square-sum-balance';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#9aa0b0';
const NEVER = 99999;
const GREEN_SOFT = 'rgba(12,194,129,0.14)';
const RED_SOFT = 'rgba(239,67,67,0.10)';

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 44, w, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color, ...(w ? { width: w, whiteSpace: 'normal' } : {}) }}>
    {children}
  </Fade>
);

const Pilltag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = VIO, size = 44, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tex: string; size?: number }> = ({ x, y, start, out, color = GREEN, tex, size = 60 }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `6px solid ${color}`, borderRadius: 22, padding: '8px 26px', background: color === VIO ? 'rgba(123,97,255,0.12)' : GREEN_SOFT, display: 'inline-block' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

type Kind = 'ok' | 'bad' | 'plain' | 'grey';
const KC = (k: Kind) => ({ bd: k === 'ok' ? OK : k === 'bad' ? RED : k === 'grey' ? '#c9cedb' : VIO, bg: k === 'ok' ? 'rgba(33,196,93,0.12)' : k === 'bad' ? RED_SOFT : C.card, fg: k === 'grey' ? GREY : C.ink });

const PairCard: React.FC<{ x: number; y: number; start: number; out?: number; tex: string; kind?: Kind; w?: number; size?: number; label?: string }> = ({ x, y, start, out, tex, kind = 'ok', w = 320, size = 64, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const k = KC(kind);
  const s = 0.85 + 0.15 * Math.min(1, pop(f, start, 30));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `scale(${s})`, textAlign: 'center' }}>
      <div style={{ background: k.bg, border: `6px solid ${k.bd}`, borderRadius: 26, padding: '8px 0', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', color: k.fg }}>
        <Tex tex={tex} size={size} />
      </div>
      {label && <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 6 }}>{label}</div>}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XBadge: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- the balance scale (local box 1100 x 600; beam level) ----------
const Scale: React.FC<{ texSize?: number; qMark?: boolean }> = ({ texSize = 64, qMark }) => {
  const CX = 550, BY = 150, LX = 210, RX = 890, PY = 322, PW = 230;
  const cardStyle: React.CSSProperties = { whiteSpace: 'nowrap', background: C.card, borderRadius: 24, padding: '8px 28px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', border: `5px solid ${C.line}` };
  return (
    <div style={{ position: 'relative', width: 1100, height: 600 }}>
      <svg width={1100} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={CX - 12} y={BY} width={24} height={400} rx={10} fill="#c9ceda" />
        <rect x={CX - 210} y={534} width={420} height={32} rx={16} fill="#c9ceda" />
        {[LX, RX].map((x) => (
          <path key={x} d={`M${x} ${BY} L${x - PW + 24} ${PY} M${x} ${BY} L${x + PW - 24} ${PY}`} stroke="#b4bacb" strokeWidth={7} fill="none" strokeLinecap="round" />
        ))}
        <rect x={LX - 40} y={BY - 11} width={RX - LX + 80} height={22} rx={11} fill={VIO} />
        {[LX, RX].map((x) => (
          <path key={x} d={`M${x - PW} ${PY} Q${x} ${PY + 100} ${x + PW} ${PY} Z`} fill="#9d89ff" />
        ))}
        <circle cx={CX} cy={BY} r={28} fill="#fff" stroke={VIO} strokeWidth={9} />
      </svg>
      {[{ x: LX, tex: T`a^2 + b^2` }, { x: RX, tex: T`25(a + b)` }].map((p) => (
        <div key={p.x} style={{ position: 'absolute', left: p.x - PW, width: PW * 2, top: PY - 136, height: 128, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={cardStyle}>
            <Tex tex={p.tex} size={texSize} />
          </div>
        </div>
      ))}
      {qMark && (
        <div style={{ position: 'absolute', left: CX - 62, top: BY - 150, width: 124, height: 124, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.2)' }}>?</div>
      )}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; l1: number; eq: number; l3: number; marks?: { pos?: number; ab?: number; eq?: number; sum?: number } }> = ({ x, y, w, size, l1, eq, l3, marks = {} }) => {
  const f = useCurrentFrame();
  if (f < Math.min(l1, eq, l3) - 12) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ ...fadeUp(f, l1), whiteSpace: 'nowrap' }}>
        <Mark on={marks.pos ?? NEVER}>Positive</Mark> integers <Tex tex="a" size={size + 6} /> and <Tex tex="b" size={size + 6} /> with{' '}
        <Mark on={marks.ab ?? NEVER}><Tex tex={T`a \le b`} size={size + 6} /></Mark> satisfy
      </div>
      <div style={{ ...fadeUp(f, eq), textAlign: 'center', margin: '4px 0' }}>
        <Mark on={marks.eq ?? NEVER}><Tex tex={T`a^2 + b^2 = 25(a + b)`} size={size + 16} /></Mark>
      </div>
      <div style={{ ...fadeUp(f, l3), whiteSpace: 'nowrap' }}>
        Find the <Mark on={marks.sum ?? NEVER}>sum of <Tex tex={T`a + b`} size={size + 6} /></Mark> over all such pairs.
      </div>
    </div>
  );
};

const CHOICES = ['125', '166', '176', '216', '241'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const guesses = ['1 pair?', '3?', '10?'];
  return (
    <>
      <div style={{ position: 'absolute', left: 410, top: 180 }}>
        <Scale />
      </div>
      <Fade start={2} out={L(1, 0)} style={{ left: 0, top: 130, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900 }}>Guess first!</div>
      </Fade>
      <div style={{ position: 'absolute', left: 0, top: 125, width: 1920, display: 'flex', justifyContent: 'center', gap: 50 }}>
        {guesses.map((g, i) => (
          <PairCardInline key={g} start={L(1, 0.04 + 0.2 * i)} text={g} />
        ))}
      </div>
    </>
  );
};

const PairCardInline: React.FC<{ start: number; text: string }> = ({ start, text }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o, transform: `scale(${0.7 + 0.3 * Math.min(1.1, pop(f, start, 30))})`, background: C.card, border: `6px solid ${AMB}`, borderRadius: 30, padding: '8px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>{text}</div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard x={100} y={130} w={1720} size={54} l1={L(0, 0)} eq={L(0, 0)} l3={L(0, 0)} />
      <ChoiceRow x={100} y={600} start={(i) => (i < 3 ? L(4, 0.12 + 0.28 * i) : L(5, 0.05 + 0.3 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard x={100} y={130} w={1720} size={54} l1={-20} eq={-20} l3={-20} marks={{ eq: L(0, 0.35), pos: L(1, 0.05), ab: L(1, 0.38), sum: L(1, 0.72) }} />
      <ChoiceRow x={100} y={600} start={() => -20} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={42} l1={-20} eq={-20} l3={-20} />
    <ChoiceRow x={100} y={540} start={() => -20} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- sol1-sides ----------
const NL_X0 = 200, NL_U = 28, NL_Y = 620;
const nx = (v: number) => NL_X0 + v * NL_U;
const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const t3 = L(2, 0.2);
  const grow = (a: number, d = 22) => ease(f, a, d);
  return (
    <>
      <Eq x={160} y={140} tex={T`a^2 + b^2 = 25(a + b)`} size={50} start={-20} color={C.muted} />
      <Eq x={160} y={240} tex={T`a^2 \textcolor{#ef4343}{- 25a} + b^2 \textcolor{#ef4343}{- 25b} = 0`} size={62} start={L(0, 0.45)} />
      <Eq x={160} y={350} tex={T`\textcolor{#0cc281}{a(a - 25)} + \textcolor{#7b61ff}{b(b - 25)} = 0`} size={62} start={L(1, 0.5)} />
      {/* L3: sign strip around 25 */}
      <Stage>
        <g opacity={ease(f, t3, 12)}>
          <rect x={nx(0)} y={NL_Y - 26} width={(25 * NL_U) * grow(t3)} height={52} fill="rgba(239,67,67,0.18)" rx={8} />
          <rect x={nx(25)} y={NL_Y - 26} width={(15 * NL_U) * grow(t3 + 20)} height={52} fill="rgba(33,196,93,0.20)" rx={8} />
          <line x1={nx(0)} y1={NL_Y} x2={nx(40)} y2={NL_Y} stroke={C.ink} strokeWidth={5} />
          {[0, 25, 40].map((v) => (
            <line key={v} x1={nx(v)} y1={NL_Y - 18} x2={nx(v)} y2={NL_Y + 18} stroke={C.ink} strokeWidth={6} />
          ))}
          <circle cx={nx(25)} cy={NL_Y} r={14} fill={AMB} />
        </g>
      </Stage>
      <Fade start={t3} style={{ left: nx(0) - 20, top: NL_Y + 36, fontSize: 44, fontWeight: 800, color: C.muted }}>0</Fade>
      <Fade start={t3} style={{ left: nx(25) - 30, top: NL_Y + 36, fontSize: 48, fontWeight: 900 }}>25</Fade>
      <Fade start={t3} style={{ left: nx(40) - 24, top: NL_Y + 36, fontSize: 44, fontWeight: 800, color: C.muted }}>40</Fade>
      <Eq x={nx(0)} y={NL_Y - 130} tex={T`a(a - 25)`} size={52} start={t3} color={GREEN} />
      <Fade start={L(2, 0.35)} style={{ left: nx(12.5) - 20, top: NL_Y - 80, fontSize: 70, fontWeight: 900, color: RED }}>−</Fade>
      <Fade start={L(2, 0.55)} style={{ left: nx(32.5) - 20, top: NL_Y - 80, fontSize: 70, fontWeight: 900, color: OK }}>+</Fade>
      <Fade start={L(2, 0.7)} style={{ left: nx(25) - 22, top: NL_Y - 108, fontSize: 56, fontWeight: 900, color: AMB }}>0</Fade>
      {/* L4 */}
      <Eq x={200} y={730} tex={T`(-) + (+) = 0`} size={60} start={L(3, 0.25)} />
      <Fade start={L(3, 0.55)} style={{ left: 700, top: 738, fontSize: 48, fontWeight: 800, color: C.muted }}>or</Fade>
      <Eq x={800} y={730} tex={T`0 + 0 = 0`} size={60} start={L(3, 0.6)} />
      {/* L5, L6 */}
      <PairCard x={1380} y={160} start={L(4, 0.45)} tex={T`(25,\ 25)`} w={420} size={70} />
      <Eq x={1380} y={350} tex={T`a < 25 < b`} size={64} start={L(5, 0.4)} />
    </>
  );
};

// ---------- sol1-stick ----------
const U = 30, SX = 260, SY = 380, SH = 54;
const RX0 = 1150, RB = 780, RU = 14;
const STICK_TOP = (c: number) => RB - (25 - c) * RU;
const Stick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const steps: [number, number][] = [[L(2, 0), 4], [L(2, 0.5), 21], [L(3, 0.1), 18], [L(3, 0.22), 16], [L(3, 0.34), 14], [L(3, 0.46), 12]];
  let c = 8;
  for (const [t, v] of steps) if (f >= t) c = v;
  const generic = f < L(2, 0);
  const grow = ease(f, L(1, 0.05), 22);
  const cutT = L(1, 0.3);
  const cutP = ease(f, cutT, 10);
  const swing = ease(f, L(1, 0.58), 28);
  const w = c * RU, h = (25 - c) * RU;
  const gap = cutP * 3;
  const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
  const done = swing >= 1;
  const labelTex = generic ? T`a(25 - a)` : f >= L(3, 0.62) ? T`12 \times 13 = 156` : f >= L(3, 0) ? T`${c} \times ${25 - c}` : T`${c} \times ${25 - c}`;
  return (
    <>
      <Boxed x={160} y={140} start={L(0, 0.5)} tex={T`b(b - 25) = a(25 - a)`} size={64} color={GREEN} />
      <Boxed x={1100} y={140} start={L(4, 0.35)} tex={T`b(b - 25) \le 156`} size={64} color={VIO} />
      <Stage>
        {/* stick */}
        <g opacity={ease(f, L(1, 0.05), 8)}>
          {cutP < 1 && <rect x={SX} y={SY} width={25 * U * grow} height={SH} rx={8} fill="#c9ceda" opacity={1 - cutP} />}
          {cutP > 0 && (
            <>
              <rect x={SX} y={SY} width={Math.max(0, c * U - gap)} height={SH} rx={8} fill={GREEN} opacity={cutP} />
              <rect x={SX + c * U + gap} y={SY} width={Math.max(0, (25 - c) * U - gap)} height={SH} rx={8} fill={VIO} opacity={cutP} />
              <line x1={SX + c * U} y1={SY - 22} x2={SX + c * U} y2={SY + SH + 22} stroke={RED} strokeWidth={6} strokeDasharray="10 8" opacity={cutP} />
            </>
          )}
          {range(26).map((i) => (
            <line key={i} x1={SX + i * U} y1={SY - 10} x2={SX + i * U} y2={SY} stroke={C.ink} strokeWidth={i % 5 === 0 ? 4 : 2} opacity={0.5 * grow} />
          ))}
          <path d={`M${SX} ${SY - 34} L${SX} ${SY - 46} L${SX + 25 * U * grow} ${SY - 46} L${SX + 25 * U * grow} ${SY - 34}`} stroke={C.muted} strokeWidth={5} fill="none" />
        </g>
        {/* rectangle */}
        {swing > 0 && !done && (
          <>
            <rect x={lerp(SX, RX0, swing)} y={lerp(SY, RB, swing) - 6} width={lerp(c * U, c * RU, swing)} height={12} fill={GREEN} rx={4} />
            <g transform={`translate(${lerp(SX + c * U, RX0, swing)} ${lerp(SY + SH / 2, RB, swing)}) rotate(${lerp(0, -90, swing)})`}>
              <rect x={0} y={-6} width={lerp((25 - c) * U, h, swing)} height={12} fill={VIO} rx={4} />
            </g>
          </>
        )}
        {done && (
          <>
            {!generic && f >= L(2, 0.5) && f < L(3, 0) && (
              <rect x={RX0} y={STICK_TOP(4)} width={4 * RU} height={21 * RU} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 8" />
            )}
            <rect x={RX0} y={STICK_TOP(c)} width={w} height={h} fill="rgba(123,97,255,0.10)" />
            <line x1={RX0} y1={RB} x2={RX0 + w} y2={RB} stroke={GREEN} strokeWidth={13} strokeLinecap="round" />
            <line x1={RX0} y1={RB - h} x2={RX0 + w} y2={RB - h} stroke={GREEN} strokeWidth={13} strokeLinecap="round" />
            <line x1={RX0} y1={RB} x2={RX0} y2={RB - h} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
            <line x1={RX0 + w} y1={RB} x2={RX0 + w} y2={RB - h} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
          </>
        )}
      </Stage>
      <Fade start={L(1, 0.04)} style={{ left: SX + 12.5 * U - 30, top: SY - 112, fontSize: 56, fontWeight: 900 }}>25</Fade>
      {/* piece labels */}
      {generic ? (
        <>
          <Eq x={SX + 4 * U - 14} y={SY + SH + 14} tex="a" size={56} start={cutT + 6} color={GREEN} />
          <Eq x={SX + 16.5 * U - 70} y={SY + SH + 14} tex={T`25 - a`} size={56} start={cutT + 6} color={VIO} />
        </>
      ) : (
        <>
          <Fade start={-20} style={{ left: SX + (c * U) / 2 - 24, top: SY + SH + 14, fontSize: 56, fontWeight: 900, color: GREEN }}>{c}</Fade>
          <Fade start={-20} style={{ left: SX + c * U + ((25 - c) * U) / 2 - 24, top: SY + SH + 14, fontSize: 56, fontWeight: 900, color: VIO }}>{25 - c}</Fade>
        </>
      )}
      {done && (
        <Fade start={-20} style={{ left: RX0 + 80, top: Math.max(300, STICK_TOP(c) - 120) }}>
          <Tex tex={labelTex} size={64} />
        </Fade>
      )}
      <Pilltag x={260} y={610} start={L(2, 0.6)} color={VIO} size={46}>mirror twins</Pilltag>
      <Eq x={640} y={604} tex={T`a \leftrightarrow 25 - a`} size={56} start={L(2, 0.65)} />
      <Pilltag x={1540} y={660} start={L(3, 0.7)} color={AMB} size={46}>max 156</Pilltag>
    </>
  );
};

// ---------- sol1-table ----------
const BR = [26, 27, 28, 29, 30, 31].map((b) => ({ b, v: b * (b - 25), tex: T`${b} \times ${b - 25} = ${b * (b - 25)}` }));
const AR = range(12).map((i) => ({ k: i + 1, v: (i + 1) * (24 - i), tex: T`${i + 1} \times ${24 - i} = ${(i + 1) * (24 - i)}` }));
const BX = 160, BY0 = 215, BSTEP = 92, AX = 1000, AY0 = 190, ASTEP = 56;
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const bStart = [L(0, 0.4), L(1, 0.15), L(1, 0.32), L(1, 0.49), L(1, 0.66), L(2, 0.1)];
  const hlB = [false, false, true, false, true, false];
  const hlOn = ease(f, L(4, 0.25), 10);
  const lists = 1 - ease(f, L(5, 0.02), 10);
  const aLinkY = (k: number) => AY0 + (k - 1) * ASTEP + 30;
  const bLinkY = (i: number) => BY0 + i * BSTEP + 38;
  return (
    <>
      <div style={{ opacity: lists }}>
        <Fade start={-20} style={{ left: BX, top: 125, fontSize: 46, fontWeight: 900, color: VIO }}>b side: b(b − 25)</Fade>
        <Fade start={L(3, 0)} style={{ left: AX, top: 125, fontSize: 46, fontWeight: 900, color: GREEN }}>a side: a(25 − a)</Fade>
        {BR.map((r, i) => {
          const dim = hlB[i] ? 0 : ease(f, L(4, 0.3), 10) * 0.65;
          const bad = i === 5;
          return (
            <Fade key={r.b} start={bStart[i]} style={{ left: BX - 14, top: BY0 + i * BSTEP, opacity: 1 - dim }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '4px 14px', borderRadius: 18, background: hlB[i] && hlOn > 0 ? GREEN_SOFT : 'transparent', border: hlB[i] && hlOn > 0 ? `4px solid ${OK}` : '4px solid transparent' }}>
                <div style={{ width: 150, fontSize: 40, fontWeight: 800, color: C.muted }}>b = {r.b}</div>
                <Tex tex={bad ? T`${r.tex} > 156` : r.tex} size={52} color={bad ? RED : C.ink} />
              </div>
            </Fade>
          );
        })}
        <Fade start={L(2, 0.5)} style={{ left: BX - 14, top: BY0 + 5 * BSTEP - 8, width: 720, height: 8, background: RED, borderRadius: 4 }}>{null}</Fade>
        <Note x={30} y={BY0 + 5 * BSTEP - 36} start={L(2, 0.55)} color={RED} size={44}>stop</Note>
        {AR.map((r, i) => {
          const hl = r.k === 4 || r.k === 10;
          const dim = hl ? 0 : ease(f, L(4, 0.3), 10) * 0.6;
          return (
            <Fade key={r.k} start={L(3, 0.1 + 0.065 * i)} style={{ left: AX - 12, top: AY0 + i * ASTEP, opacity: 1 - dim }}>
              <div style={{ padding: '0 14px', borderRadius: 14, height: 50, display: 'flex', alignItems: 'center', background: hl && hlOn > 0 ? GREEN_SOFT : 'transparent', border: hl && hlOn > 0 ? `4px solid ${OK}` : '4px solid transparent' }}>
                <Tex tex={r.tex} size={48} />
              </div>
            </Fade>
          );
        })}
        <Note x={1440} y={420} start={L(3, 0.7)} w={440} size={44}>13 to 24: mirror twins, same values</Note>
        <Stage>
          {[{ bi: 2, k: 4 }, { bi: 4, k: 10 }].map((l) => (
            <g key={l.k} opacity={hlOn}>
              <line x1={BX + 560} y1={bLinkY(l.bi)} x2={AX - 24} y2={aLinkY(l.k)} stroke={OK} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 10" />
              <circle cx={BX + 560} cy={bLinkY(l.bi)} r={10} fill={OK} />
              <circle cx={AX - 24} cy={aLinkY(l.k)} r={10} fill={OK} />
            </g>
          ))}
        </Stage>
      </div>
      {/* pair cards */}
      <PairCard x={112 + 1338 * (1 - ease(f, L(5, 0.12), 18))} y={330 + 290 * (1 - ease(f, L(5, 0.12), 18))} start={-20} tex={T`(25,\ 25)`} label="the tie" />
      <PairCard x={470} y={330} start={L(5, 0.35)} tex={T`(4,\ 28)`} />
      <PairCard x={828} y={330} start={L(5, 0.6)} tex={T`(21,\ 28)`} label="twin" />
      <PairCard x={1186} y={330} start={L(6, 0.35)} tex={T`(10,\ 30)`} />
      <PairCard x={1544} y={330} start={L(6, 0.6)} tex={T`(15,\ 30)`} label="twin" />
      <Eq x={440} y={560} tex={T`84 = 4 \times 21 \Rightarrow b = 28`} size={56} start={L(5, 0.3)} />
      <Eq x={440} y={650} tex={T`150 = 10 \times 15 \Rightarrow b = 30`} size={56} start={L(6, 0.3)} />
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const reveal = L(2, 0.84);
  return (
    <>
      <Eq x={160} y={170} tex={T`4 + 21 + 28 + 28 = 81`} size={82} start={L(0, 0.35)} />
      <Eq x={160} y={330} tex={T`10 + 15 + 30 + 30 = 85`} size={82} start={L(1, 0.3)} />
      <Eq x={160} y={490} tex={T`81 + 85 + 50`} size={82} start={L(2, 0.12)} />
      <Fade start={reveal} style={{ left: 760, top: 490 }}><Tex tex="= 216" size={82} color={OK} /></Fade>
      <Note x={160} y={640} start={L(2, 0.25)} size={46}>50 = the tie (25, 25)</Note>
      <Answer x={1480} y={600} value="216" start={L(2, 0.95)} chime={CHIME} />
      <Fade start={reveal} style={{ left: 1480 - 150, top: 740, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK }}>Choice D</Fade>
      <Confetti x={1480} y={600} start={reveal} seed={11} />
    </>
  );
};

// ---------- sol2 ----------
const SQS = range(18).map((i) => (2 * i + 1) ** 2);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const clean = L(4, 0);
  const lateOut = L(6, 0);
  const eY = 600 + (140 - 600) * ease(f, clean, 20);
  const figOut = L(10, 0);
  const tableOut = L(10, 0);
  const SX2 = 160;
  const rowY = (i: number) => 370 + i * 95;
  const hits = [
    { tex: T`35^2 + 5^2 = 1225 + 25 = 1250`, vals: [1225, 25], at: 0.42 },
    { tex: T`31^2 + 17^2 = 961 + 289 = 1250`, vals: [961, 289], at: 0.62 },
    { tex: T`25^2 + 25^2 = 625 + 625 = 1250`, vals: [625], at: 0.82 },
  ];
  const hitActive = (v: number) => hits.some((h, i) => h.vals.includes(v) && f >= L(5, h.at));
  return (
    <>
      <div style={{ opacity: 1 - ease(f, figOut, 10) }}>
        <Eq x={120} y={140} tex={T`a^2 - 25a + b^2 - 25b = 0`} size={56} start={-20} out={clean} />
        <Pilltag x={960} y={150} start={L(0, 0.4)} out={clean} color={AMB} size={50}>× 4</Pilltag>
        <Eq x={120} y={235} tex={T`4a^2 - 100a + 4b^2 - 100b = 0`} size={56} start={L(0, 0.6)} out={clean} />
        <Eq x={120} y={330} tex={T`4a^2 - 100a = (2a - 25)^2 - 625`} size={56} start={L(1, 0.4)} out={clean} />
        <Eq x={120} y={420} tex={T`\text{check: } (2a - 25)^2 = 4a^2 - 100a + 625`} size={46} start={L(1, 0.65)} out={clean} color={C.muted} />
        <Eq x={120} y={490} tex={T`(2a - 25)^2 \textcolor{#ef4343}{- 625} + (2b - 25)^2 \textcolor{#ef4343}{- 625} = 0`} size={56} start={L(2, 0.25)} out={clean} />
        <Eq x={120} y={600} tex={T`(2a - 25)^2 + (2b - 25)^2 = 625 + 625`} size={56} start={L(2, 0.7)} out={L(3, 0.1)} />
        <div style={{ position: 'absolute', left: 120, top: eY }}>
          <Boxed x={0} y={0} start={L(3, 0.2)} tex={T`(2a - 25)^2 + (2b - 25)^2 = 1250`} size={56} color={VIO} />
        </div>
        <Eq x={120} y={280} tex={T`2a \text{ even} \Rightarrow 2a - 25 \text{ odd}`} size={52} start={L(4, 0.25)} out={lateOut} color={GREEN} />
        {/* odd squares */}
        <div style={{ position: 'absolute', left: 120, top: 380, width: 1680, display: 'flex', flexWrap: 'wrap', gap: '10px 14px' }}>
          {SQS.map((v, i) => {
            const hit = hitActive(v);
            return (
              <Fade key={v} start={L(5, 0.02 + 0.016 * i)} out={lateOut} style={{ position: 'relative' }}>
                <div style={{ background: hit ? GREEN : C.card, color: hit ? '#fff' : C.ink, borderRadius: 14, padding: '2px 14px', fontSize: 46, fontWeight: 800, boxShadow: '0 3px 10px rgba(30,40,80,0.07)' }}>{v}</div>
              </Fade>
            );
          })}
        </div>
        {hits.map((h, i) => (
          <Eq key={i} x={120} y={560 + i * 90} tex={h.tex} size={54} start={L(5, h.at)} out={lateOut} />
        ))}
        {/* table */}
        <Eq x={SX2} y={290} tex={T`2b - 25`} size={52} start={L(6, 0.3)} out={tableOut} color={VIO} />
        <Eq x={520} y={290} tex={T`2a - 25`} size={52} start={L(7, 0.1)} out={tableOut} color={GREEN} />
        <Eq x={960} y={290} tex="b" size={56} start={L(8, 0.1)} out={tableOut} color={VIO} />
        <Eq x={1200} y={290} tex="a" size={56} start={L(8, 0.1)} out={tableOut} color={GREEN} />
        {[35, 31, 25].map((v, i) => (
          <Eq key={v} x={SX2 + 20} y={rowY(i)} tex={`${v}`} size={58} start={L(6, 0.35 + 0.14 * i)} out={tableOut} />
        ))}
        {[5, 17, 25].map((v, i) => (
          <Eq key={v} x={520} y={rowY(i)} tex={T`\pm ${v}`} size={58} start={L(7, 0.25 + 0.2 * i)} out={tableOut} />
        ))}
        {[30, 28, 25].map((v, i) => (
          <Eq key={v} x={960} y={rowY(i)} tex={`${v}`} size={58} start={i < 2 ? L(8, 0.3 + 0.3 * i) : L(9, 0.12)} out={tableOut} color={VIO} />
        ))}
        {[[15, 10], [21, 4], [25, 0]].map((vs, i) =>
          vs.map((v, j) => {
            const t = i < 2 ? L(8, 0.45 + 0.3 * i + 0.1 * j) : L(9, 0.2 + 0.1 * j);
            const zero = v === 0;
            return (
              <Fade key={`${i}-${j}`} start={t} out={tableOut} style={{ left: 1200 + j * 150, top: rowY(i) }}>
                <div style={{ background: zero ? RED_SOFT : GREEN_SOFT, border: `4px solid ${zero ? RED : OK}`, borderRadius: 16, padding: '0 22px', fontSize: 52, fontWeight: 900, color: C.ink, minWidth: 74, textAlign: 'center' }}>{v}</div>
              </Fade>
            );
          }),
        )}
        <XBadge x={1200 + 150 + 112} y={rowY(2) + 2} start={L(9, 0.42)} />
        {[T`(25,\ 25)`, T`(4,\ 28)`, T`(21,\ 28)`, T`(10,\ 30)`, T`(15,\ 30)`].map((t, i) => (
          <PairCard key={t} x={112 + i * 348} y={725} w={320} size={56} start={L(9, 0.6 + 0.07 * i)} out={tableOut} tex={t} />
        ))}
      </div>
      <Circle scene={scene} />
      <When scene={scene} />
    </>
  );
};

// circle on a grid (sol2 line 11)
const OX = 1150, OY = 770, GU = 18;
const gx = (a: number) => OX + a * GU;
const gy = (b: number) => OY - b * GU;
const Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const t0 = L(10, 0);
  const out = 1 - ease(f, L(11, 0), 10);
  const R = Math.sqrt(312.5) * GU;
  const circ = 2 * Math.PI * R;
  const draw = ease(f, L(10, 0.12), 45);
  const green: [number, number, string, number, number][] = [
    [4, 28, '(4, 28)', -1, 0],
    [10, 30, '(10, 30)', -1, -1],
    [15, 30, '(15, 30)', 1, -1],
    [21, 28, '(21, 28)', 1, 0],
    [25, 25, '(25, 25)', 1, 0],
  ];
  const grey: [number, number][] = [[28, 4], [30, 10], [30, 15], [28, 21], [0, 0], [25, 0]];
  const o = ease(f, t0, 12) * out;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <Stage>
        {[0, 5, 10, 15, 20, 25, 30].map((v) => (
          <g key={v}>
            <line x1={gx(-6)} y1={gy(v)} x2={gx(32)} y2={gy(v)} stroke={v === 0 ? '#9aa0b0' : C.line} strokeWidth={v === 0 ? 4 : 2} />
            <line x1={gx(v)} y1={gy(-6)} x2={gx(v)} y2={gy(30)} stroke={v === 0 ? '#9aa0b0' : C.line} strokeWidth={v === 0 ? 4 : 2} />
          </g>
        ))}
        <line x1={gx(-6)} y1={gy(-6)} x2={gx(30)} y2={gy(30)} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" opacity={ease(f, L(10, 0.3), 10)} />
        <circle cx={gx(12.5)} cy={gy(12.5)} r={R} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - draw)} transform={`rotate(-90 ${gx(12.5)} ${gy(12.5)})`} />
        {grey.map(([a, b], i) => (
          <circle key={i} cx={gx(a)} cy={gy(b)} r={11 * Math.min(1, ease(f, L(10, 0.6 + 0.02 * i), 8))} fill={GREY} />
        ))}
        <circle cx={gx(0)} cy={gy(25)} r={13 * ease(f, L(10, 0.78), 8)} fill="#fff" stroke={RED} strokeWidth={6} />
        {green.map(([a, b], i) => (
          <circle key={i} cx={gx(a)} cy={gy(b)} r={15 * Math.min(1.2, pop(f, L(10, 0.36 + 0.05 * i), 30))} fill={OK} />
        ))}
      </Stage>
      <div style={{ position: 'absolute', left: gx(31) - 6, top: gy(0) - 62, fontSize: 52, fontWeight: 900, fontStyle: 'italic' }}>a</div>
      <div style={{ position: 'absolute', left: gx(0) + 14, top: gy(17) - 30, fontSize: 52, fontWeight: 900, fontStyle: 'italic' }}>b</div>
      {green.map(([a, b, t], i) => {
        const pos: [number, number, 'left' | 'right' | 'center'][] = [[gx(a) - 40, gy(b) - 36, 'right'], [gx(a) + 6, gy(b) - 84, 'right'], [gx(a) - 6, gy(b) - 84, 'left'], [gx(a) + 40, gy(b) - 40, 'left'], [gx(a) + 40, gy(b) - 24, 'left']];
        const [lx, ly, al] = pos[i];
        return (
          <Fade key={t} start={L(10, 0.4 + 0.05 * i)} style={{ left: al === 'right' ? lx - 200 : al === 'center' ? lx - 100 : lx, top: ly, width: 200, textAlign: al, fontSize: 48, fontWeight: 900, color: '#12803f' }}>{t}</Fade>
        );
      })}
      <Eq x={110} y={250} tex={T`a^2 + b^2 = 25(a + b)`} size={56} start={t0 + 6} />
      <Note x={110} y={350} start={L(10, 0.12)} color={VIO} size={52}>is a circle!</Note>
      <Fade start={L(10, 0.45)} style={{ left: 110, top: 480, fontSize: 44, fontWeight: 800 }}>
        <span style={{ color: OK }}>●</span> our five pairs
      </Fade>
      <Fade start={L(10, 0.62)} style={{ left: 110, top: 550, fontSize: 44, fontWeight: 800 }}>
        <span style={{ color: GREY }}>●</span> other grid points (swaps, zeros)
      </Fade>
      <Fade start={L(10, 0.78)} style={{ left: 110, top: 620, fontSize: 44, fontWeight: 800 }}>
        <span style={{ color: RED }}>○</span> a = 0: not positive
      </Fade>
    </div>
  );
};

const When: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Pilltag x={620} y={200} start={L(11, 0.05)} color={VIO} size={56}>When to pick this one</Pilltag>
      <Fade start={L(11, 0.3)} style={{ left: 260, top: 330, width: 1400, textAlign: 'center' }}>
        <div style={{ background: C.card, borderRadius: 32, padding: '30px 50px', fontSize: 70, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', lineHeight: 1.35 }}>
          squares mixed with plain terms
          <br />
          <span style={{ color: GREEN }}>→ complete the square</span>
        </div>
      </Fade>
      <Eq x={560} y={640} tex={T`a^2 - 25a \;\to\; (2a - 25)^2`} size={56} start={L(11, 0.6)} color={C.muted} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; children?: React.ReactNode }> = ({ x, y, start, letter, value, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 330, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '16px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', ...s }}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>
        {letter} · {value}
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const X = 100, X2 = 980, Y1 = 130, Y2 = 490;
  const inner = (x: number, y: number, a: number, rows: { dy: number; tex?: string; text?: string; color?: string; at: number; size?: number }[]) =>
    rows.map((r, i) =>
      r.tex ? (
        <Eq key={i} x={x + 36} y={y + r.dy} tex={r.tex} size={r.size ?? 50} start={a + r.at} color={r.color} />
      ) : (
        <Note key={i} x={x + 36} y={y + r.dy} start={a + r.at} color={r.color ?? C.ink} size={r.size ?? 44}>{r.text}</Note>
      ),
    );
  return (
    <>
      <TrapCard x={X} y={Y1} start={L(0, 0.03)} letter="E" value="241" />
      {inner(X, Y1, L(0), [
        { dy: 90, tex: T`(0,\ 25):\ 0^2 + 25^2 = 625 = 25 \times 25`, at: 40, size: 44 },
        { dy: 170, text: "but 0 isn't positive!", color: RED, at: 90 },
        { dy: 240, tex: T`216 + 25 = 241`, at: 150, color: RED },
      ])}
      <TrapCard x={X2} y={Y1} start={L(1, 0.03)} letter="C" value="176" />
      {inner(X2, Y1, L(1), [
        { dy: 90, text: 'found (15, 30), missed its twin (10, 30)', at: 40, size: 40 },
        { dy: 190, tex: T`216 - 40 = 176`, at: 110, color: RED },
      ])}
      <TrapCard x={X} y={Y2} start={L(2, 0.03)} letter="B" value="166" />
      {inner(X, Y2, L(2), [
        { dy: 90, text: 'forgot the tie (25, 25)', at: 40 },
        { dy: 190, tex: T`216 - 50 = 166`, at: 110, color: RED },
      ])}
      <TrapCard x={X2} y={Y2} start={L(3, 0.03)} letter="A" value="125" />
      {inner(X2, Y2, L(3), [
        { dy: 90, text: 'too small: three pairs already give', at: 40, size: 40 },
        { dy: 150, tex: T`45 + 49 + 50 = 144 > 125`, at: 100, color: RED, size: 48 },
      ])}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; s: number; a: number; b: number }> = ({ x, y, w, s, a, b }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: s, fontWeight: 600, textAlign: 'center', lineHeight: 1.5 }}>
      <div style={fadeUp(f, a)}>
        <Tex tex={T`a^2 + b^2 = 13(a + b)`} size={s + 36} />
      </div>
      <div style={{ ...fadeUp(f, b), whiteSpace: 'nowrap' }}>
        Positive integers <Tex tex={T`a \le b`} size={s + 6} />.
      </div>
      <div style={{ ...fadeUp(f, b + 8), whiteSpace: 'nowrap' }}>
        Sum of <Tex tex={T`a + b`} size={s + 6} /> over all pairs?
      </div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => <VCard x={160} y={150} w={1150} s={50} a={at(scene, 0, 0.3)} b={at(scene, 1, 0.1)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={160} y={150} w={1150} s={50} a={-20} b={-20} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const fin = L(3, 0);
  const lo = 1 - ease(f, fin, 10);
  const vals = [1, 2, 3, 4, 5, 6].map((k) => ({ k, v: k * (13 - k), tex: T`${k} \times ${13 - k} = ${k * (13 - k)}` }));
  const reveal = L(3, 0.86);
  return (
    <>
      <div style={{ opacity: lo }}>
        <Boxed x={120} y={150} start={L(0, 0.55)} tex={T`b(b - 13) = a(13 - a)`} size={60} color={GREEN} />
        <PairCard x={1150} y={140} start={L(0, 0.2)} tex={T`(13,\ 13)`} w={380} label="the tie" />
        <Eq x={120} y={330} tex={T`\text{a side max: } 6 \times 7 = 42`} size={52} start={L(1, 0.15)} />
        <Eq x={1000} y={330} tex={T`14 \times 1 = 14`} size={52} start={L(1, 0.5)} />
        <Eq x={1000} y={410} tex={T`15 \times 2 = 30`} size={52} start={L(1, 0.7)} />
        <Eq x={1000} y={490} tex={T`16 \times 3 = 48 > 42`} size={46} start={L(1, 0.86)} color={GREY} />
        {vals.map((r, i) => {
          const hit = r.k === 3;
          return (
            <Fade key={r.k} start={L(2, 0.08 + 0.08 * i)} style={{ left: 120, top: 430 + i * 66 }}>
              <div style={{ padding: '0 14px', borderRadius: 14, height: 56, display: 'flex', alignItems: 'center', background: hit && f >= L(2, 0.5) ? GREEN_SOFT : 'transparent', border: hit && f >= L(2, 0.5) ? `4px solid ${OK}` : '4px solid transparent' }}>
                <Tex tex={r.tex} size={48} color={hit && f >= L(2, 0.5) ? C.ink : C.ink} />
              </div>
            </Fade>
          );
        })}
        <Fade start={L(2, 0.5)} style={{ left: 1000, top: 410, width: 400, height: 80, border: `4px solid ${OK}`, borderRadius: 16, background: GREEN_SOFT }}>{null}</Fade>
        <PairCard x={1000} y={640} start={L(2, 0.7)} tex={T`(3,\ 15)`} w={300} />
        <PairCard x={1360} y={640} start={L(2, 0.85)} tex={T`(10,\ 15)`} w={300} />
      </div>
      <Eq x={160} y={220} tex={T`3 + 10 + 15 + 15 = 43`} size={80} start={L(3, 0.2)} />
      <Eq x={160} y={380} tex={T`43 + 26`} size={80} start={L(3, 0.5)} />
      <Fade start={reveal} style={{ left: 640, top: 380 }}><Tex tex="= 69" size={80} color={OK} /></Fade>
      <Note x={160} y={520} start={L(3, 0.55)} size={46}>26 = the tie (13, 13)</Note>
      <PairCard x={160} y={640} start={fin} tex={T`(3,\ 15)`} w={280} size={56} />
      <PairCard x={470} y={640} start={fin} tex={T`(10,\ 15)`} w={280} size={56} />
      <PairCard x={780} y={640} start={fin} tex={T`(13,\ 13)`} w={280} size={56} />
      <Answer x={1480} y={450} value="69" start={L(3, 0.97)} chime={CHIME} />
      <Confetti x={1480} y={450} start={reveal} seed={7} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.3)} style={{ left: 260, top: 200, width: 1400, whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 34, padding: '34px 56px', fontSize: 72, fontWeight: 900, textAlign: 'center', lineHeight: 1.3, boxShadow: '0 10px 32px rgba(30,40,80,0.10)' }}>
          two sides that must balance,
          <br />
          <span style={{ color: GREEN }}>or complete the square</span>
        </div>
      </Fade>
      <Fade start={L(1, 0.15)} style={{ left: 200, top: 560 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 900 }}>
          mirror twins <Tex tex={T`a \leftrightarrow 25 - a`} size={52} />
        </div>
      </Fade>
      <Fade start={L(1, 0.5)} style={{ left: 1130, top: 560 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 900 }}>
          the tie <Tex tex={T`(25,\ 25)`} size={52} />
        </div>
      </Fade>
      <SignOff start={L(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-sides': Sides,
  'sol1-stick': Stick,
  'sol1-table': Table,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the level balance scale with a "?" over the pivot. No answer, no pairs.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: RED }}>Pairs?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 360 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.55)', transformOrigin: 'top left' }}>
        <Scale texSize={76} qMark />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
